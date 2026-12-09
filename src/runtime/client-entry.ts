/**
 * 浏览器入口：读取 SSR 注入的 __SB_DATA__ → 动态 import 布局链/页面 chunk → hydrate；
 * 接管同源 <a> 点击与 <form method=POST> 提交（fetch 导航 JSON → unmount → 重新 hydrate）；
 * dev 模式（window.__SB_DEV__）监听 SSE /__sb/live 整页刷新。
 */
import { hydrate, unmount } from "svelte";
import Root from "./Root.svelte";

interface Payload {
  base: string;
  buildId: string;
  route: string;
  chain: string[];
  universal?: string;
  data: Record<string, unknown>;
  form: unknown;
  params: Record<string, string>;
}

let current: Record<string, any> | null = null;
/** 当前 payload.base（BASE_PATH 部署下 dev SSE 端点等需要前缀的 URL 共用） */
let currentBase = "";
const targetEl = () => document.getElementById("app")!;

function modUrl(payload: Payload, path: string): string {
  return `${payload.base}/_sb/client/${path}?v=${payload.buildId}`;
}

async function importChain(payload: Payload): Promise<any[]> {
  const mods = await Promise.all(payload.chain.map((p) => import(/* @vite-ignore */ modUrl(payload, p))));
  return mods.map((m) => m.default);
}

/**
 * 用一份导航 payload 重挂载应用树。runUniversal=true 时在浏览器执行 +page.ts
 * （universal load），其结果浅合并进服务端 load 数据。
 */
async function renderPayload(payload: Payload, runUniversal: boolean, push: boolean): Promise<void> {
  try {
    currentBase = payload.base;
    const chain = await importChain(payload);
    if (payload.universal && runUniversal) {
      const um = await import(/* @vite-ignore */ modUrl(payload, payload.universal));
      if (typeof um.load === "function") {
        Object.assign(
          payload.data,
          await um.load({ params: payload.params, url: new URL(location.href), fetch: globalThis.fetch }),
        );
      }
    }
    if (current) unmount(current);
    current = hydrate(Root as any, {
      target: targetEl(),
      props: { chain, data: payload.data, form: payload.form, params: payload.params },
    });
    if (push) history.pushState({}, "", location.href);
  } catch (e: any) {
    // universal load 里的控制流信号 → 整页跳转兜底（redirect / notFound / 其它错误）
    console.warn("[svelte-bun] 客户端渲染中断，回退整页导航：", e?.message ?? e);
    location.assign(location.href);
  }
}

async function navigate(url: URL, push: boolean): Promise<void> {
  const res = await fetch(url.pathname + url.search + url.hash, {
    headers: { "x-sveltebun-nav": "1" },
  });
  let body: any = null;
  try {
    body = await res.json();
  } catch {
    /* 非 JSON 响应（如代理错误页）→ 走兜底 */
  }
  if (body?.status === 303 || body?.status === 307 || body?.status === 301) {
    location.assign(body.location);
    return;
  }
  if (!res.ok || body?.status !== 200 || !Array.isArray(body?.chain)) {
    // 404/500 等交给整页加载渲染框架默认状态页
    location.assign(url.pathname + url.search + url.hash);
    return;
  }
  const payload: Payload = body;
  if (push) history.pushState({}, "", url.pathname + url.search + url.hash);
  await renderPayload(payload, true, false);
  scrollTo(0, 0);
}

function shouldBypassLink(a: HTMLAnchorElement, e: MouseEvent): boolean {
  return (
    a.target === "_blank" ||
    a.hasAttribute("download") ||
    e.defaultPrevented ||
    e.button !== 0 ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey
  );
}

function setupListeners(): void {
  document.addEventListener("click", (e) => {
    const a = (e.target as HTMLElement)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a || shouldBypassLink(a, e)) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    e.preventDefault();
    navigate(url, true).catch(() => location.assign(url.href));
  });

  document.addEventListener("submit", (e) => {
    const formEl = e.target as HTMLFormElement;
    if (!(formEl instanceof HTMLFormElement)) return;
    const method = (formEl.method || "get").toUpperCase();
    if (method !== "POST") return;
    const actionAttr = formEl.getAttribute("action") || location.pathname + location.search;
    const url = new URL(actionAttr, location.href);
    if (url.origin !== location.origin) return;
    e.preventDefault();
    const payload = new FormData(formEl);
    // 浏览器导航标志：服务端回导航 JSON，走同一换树通道
    payload.append("__sb_nav", "1");
    fetch(url.pathname + url.search, { method: "POST", body: payload, headers: { "x-sveltebun-nav": "1" } })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (body?.status === 303 || body?.status === 307 || body?.status === 301) {
          location.assign(body.location);
          return;
        }
        if (!res.ok || body?.status !== 200 || !Array.isArray(body?.chain)) {
          // 非 JS 提交语义兜底：整页加载（服务端渲染 action 结果）
          formEl.submit();
          return;
        }
        history.pushState({}, "", url.pathname + url.search);
        await renderPayload(body as Payload, true, false);
        scrollTo(0, 0);
      })
      .catch(() => formEl.submit());
  });

  window.addEventListener("popstate", () => {
    navigate(new URL(location.href), false).catch(() => location.reload());
  });

  if ((window as any).__SB_DEV__) {
    const es = new EventSource(`${currentBase}/__sb/live`);
    es.onmessage = (e) => {
      if (e.data === "reload") location.reload();
    };
  }
}

async function boot(): Promise<void> {
  const el = document.getElementById("__SB_DATA__");
  if (!el) return;
  const payload: Payload = JSON.parse(el.textContent ?? "{}");
  await renderPayload(payload, false, false);
  setupListeners();
}

boot().catch((e) => console.error("[svelte-bun] 启动失败：", e));
