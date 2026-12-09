/**
 * svelte-bun 服务端请求分发核心（server bundle 内运行）：
 * 基路径剥离 → 静态资源 → +server.ts API → 页面路由（form action → load 链 → SSR render）
 * → HTML（完整文档）或导航 JSON payload（x-sveltebun-nav）。
 */
import { render } from "svelte/server";
import type { Manifest, PageRoute, RouteManifest } from "../types";
import { buildDocument, type HtmlPayload } from "./html";
import { isNotFound, isRedirect } from "./shared";
import Root from "./Root.svelte";

/** serve-entry 注入的静态文件解析：rel 相对 dist/client，返回 undefined 表示未命中 */
export type ServeFile = (rel: string) => Response | undefined;

export interface CoreEnv {
  dev: boolean;
  serveFile: ServeFile;
}

export interface ServerDeps {
  routes: RouteManifest;
  manifest: Manifest;
  /** 模块 id → 模块命名空间（虚拟入口在构建期绑定） */
  registry: Record<string, any>;
}

export type ServerHandler = (req: Request) => Response | Promise<Response>;

type CreateServerCore = (env: CoreEnv & ServerDeps) => ServerHandler;

export const createServerCore: CreateServerCore = (env) => {
  const { routes, manifest, registry, serveFile, dev } = env;
  // 基路径：MINIPAGES_BASE_PATH（如 /apps/xxx），不带尾斜杠
  const base = normalizeBase(process.env.MINIPAGES_BASE_PATH);

  const payloadOf = (page: PageRoute, data: Record<string, unknown>, form: unknown, params: Record<string, string>): HtmlPayload => ({
    base,
    buildId: manifest.buildId,
    route: page.pattern,
    chain: [...page.layouts, page.pageModule].map((id) => manifest.modules[id]).filter((p): p is string => Boolean(p)),
    universal: page.pageUniversal ? manifest.modules[page.pageUniversal] : undefined,
    data,
    form,
    params,
  });

  const htmlResponse = (html: string, head: string, status: number, payload: HtmlPayload, title?: string) =>
    new Response(buildDocument({ body: html, head, payload, manifest, dev, title }), {
      status,
      headers: { "content-type": "text/html; charset=utf-8" },
    });

  const jsonResponse = (payload: object, status = 200) =>
    new Response(JSON.stringify(payload), {
      status,
      headers: { "content-type": "application/json; charset=utf-8" },
    });

  const errorDocument = (status: number, message: string, err?: unknown) => {
    const stack = dev && err instanceof Error ? `<pre>${escapeHtml(err.stack ?? String(err))}</pre>` : "";
    const html = `<div class="sb-status"><h1>${status}</h1><p>${escapeHtml(message)}</p>${stack}</div>`;
    const payload: HtmlPayload = {
      base,
      buildId: manifest.buildId,
      route: `/${status}`,
      chain: [],
      data: {},
      form: null,
      params: {},
    };
    return htmlResponse(html, "", status, payload, `${status} · svelte-bun`);
  };

  return async function handle(req) {
    const rawUrl = new URL(req.url);
    let pathname = rawUrl.pathname;
    if (base) {
      if (pathname === base) {
        return new Response(null, { status: 302, headers: { location: `${base}/` } });
      }
      if (pathname.startsWith(`${base}/`)) {
        // 自托管/透传形态：请求带托管前缀，剥掉后按自身根路径路由
        pathname = pathname.slice(base.length) || "/";
      }
      // else：mini-pages 反代默认剥离前缀转发（X-Forwarded-Prefix 形态），
      // 应用收到的是自身根路径，直接进入路由匹配；未匹配由路由兜底 notFound
    }
    // 事件层 URL：展示剥离基路径后的路径（load/action 语义与裸跑一致）
    const evUrl = new URL(pathname + rawUrl.search + rawUrl.hash, rawUrl.origin);
    // 站内链接相对前缀：从当前页面目录上跳（depth-1 级）回应用根（经 data.rel 流向组件，
    // 输出相对 href，浏览器按完整部署 URL 解析——任意前缀/深度/客户端换树后均正确）
    const rel = "../".repeat(Math.max(0, pathname.split("/").filter(Boolean).length - 1));
    const isNav = req.headers.has("x-sveltebun-nav");

    try {
      // ---- 静态资源：client 产物与 public/（public 命中优先于路由，便于覆盖 favicon 等）----
      if (pathname.startsWith("/_sb/client/")) {
        const res = serveFile(decodeURIComponent(pathname.slice("/_sb/client/".length)));
        return res ?? errorDocument(404, "Asset Not Found");
      }
      if (pathname !== "/") {
        const res = serveFile(`public${decodeURIComponent(pathname)}`);
        if (res) return res;
      }

      // ---- API routes（+server.ts）----
      for (const h of routes.handlers) {
        const params = matchPattern(h.pattern, pathname);
        if (!params) continue;
        const mod = registry[h.module];
        const fn = mod?.[req.method];
        if (typeof fn !== "function") {
          return new Response(`Method ${req.method} Not Allowed`, {
            status: 405,
            headers: { allow: Object.keys(mod ?? {}).filter((k) => k === k.toUpperCase()).join(", ") },
          });
        }
        return (await fn({ request: req, params, url: evUrl })) as Response;
      }

      // ---- 页面路由 ----
      const page = bestMatchPage(routes.pages, pathname);
      if (!page) {
        return isNav ? jsonResponse({ status: 404 }, 404) : errorDocument(404, "Not Found");
      }
      const params = matchPattern(page.pattern, pathname) ?? {};

      // form action：POST ?/name（仅 +page.server.ts 声明 actions 的页面）
      let form: unknown = null;
      if (req.method === "POST") {
        const actionKey = [...evUrl.searchParams.keys()].find((k) => k.startsWith("/"));
        const actionName = actionKey ? actionKey.slice(1) : "default";
        const actions = page.pageServer ? registry[page.pageServer]?.actions : undefined;
        const fn = actions?.[actionName];
        if (typeof fn !== "function") {
          const msg = `Action Not Found：POST ${pathname}?/${actionName}`;
          return isNav ? jsonResponse({ status: 405, message: msg }, 405) : errorDocument(405, msg);
        }
        form = await fn({ request: req, params, url: evUrl });
      } else if (req.method !== "GET" && req.method !== "HEAD") {
        return errorDocument(405, `Method ${req.method} Not Allowed`);
      }

      // load 链：父→子逐层浅合并（universal load 仅在 SSR HTML 分支由服务端执行；
      // 导航 JSON 分支跳过——浏览器侧会重新执行 +page.ts）。rel 预置在首，应用 load
      // 不应返回同名键
      const data: Record<string, unknown> = { rel };
      const runUniversal = !isNav;
      if (page.pageServer) {
        const load = registry[page.pageServer]?.load;
        if (typeof load === "function") {
          Object.assign(data, await load({ request: req, params, url: evUrl }));
        }
      }
      if (runUniversal && page.pageUniversal) {
        const load = registry[page.pageUniversal]?.load;
        if (typeof load === "function") {
          Object.assign(data, await load({ params, url: evUrl, fetch: globalThis.fetch }));
        }
      }

      const payload = payloadOf(page, data, form, params);
      if (isNav) {
        return jsonResponse(payload satisfies HtmlPayload & { status?: undefined });
      }

      // SSR：组合布局链 + 页面（client/server 两份编译产物同构渲染）
      const chainIds = [...page.layouts, page.pageModule];
      const chain = chainIds.map((id) => registry[id]?.default);
      if (chain.some((c) => typeof c !== "function")) {
        throw new Error(`svelte-bun: 页面链组件缺失（${chainIds.join(" → ")}）`);
      }
      const rendered = render(Root as any, { props: { chain, data, form, params } });
      return htmlResponse(rendered.html, rendered.head ?? "", 200, payload);
    } catch (e) {
      if (isRedirect(e)) {
        const location = e.location.startsWith("/") ? base + e.location : e.location;
        if (isNav) return jsonResponse({ status: e.status, location }, e.status);
        return new Response(null, { status: e.status, headers: { location } });
      }
      if (isNotFound(e)) {
        return isNav ? jsonResponse({ status: 404 }, 404) : errorDocument(404, "Not Found");
      }
      console.error("[svelte-bun] 请求处理失败：", pathname, e);
      return isNav
        ? jsonResponse({ status: 500 }, 500)
        : errorDocument(500, "Internal Server Error", e);
    }
  };
};

function normalizeBase(raw: string | undefined): string {
  const b = (raw ?? "").trim();
  if (!b) return "";
  return `/${b.replace(/^\/+|\/+$/g, "")}`;
}

/** 模式匹配："/blog/:slug" × "/blog/hello" → { slug: "hello" }；段数不符或静态段不等等于不命中 */
function matchPattern(pattern: string, pathname: string): Record<string, string> | null {
  const ps = pattern.split("/").filter(Boolean);
  const xs = pathname.split("/").filter(Boolean);
  if (ps.length !== xs.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i]!;
    const seg = xs[i]!;
    if (p.startsWith(":")) params[p.slice(1)] = decodeURIComponent(seg);
    else if (p !== seg) return null;
  }
  return params;
}

/** 页面最佳匹配：全部命中里取静态段最多者（/blog 优先于 /:a 形态的误配） */
function bestMatchPage(pages: PageRoute[], pathname: string): PageRoute | undefined {
  let best: PageRoute | undefined;
  let bestScore = -1;
  for (const page of pages) {
    const params = matchPattern(page.pattern, pathname);
    if (!params) continue;
    const score = page.pattern.split("/").filter((s) => s && !s.startsWith(":")).length;
    if (score > bestScore) {
      best = page;
      bestScore = score;
    }
  }
  return best;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
