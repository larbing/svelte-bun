/**
 * 应用源码目录路由扫描器（SvelteKit 文件约定的子集）。
 * 路由目录固定为应用根下的 src/routes/，约定文件：
 *   <dir>/+page.svelte        页面路由
 *   <dir>/+layout.svelte      嵌套布局（父→子链式包裹，children snippet）
 *   <dir>/+page.ts            universal load（SSR 服务端执行，客户端导航浏览器执行）
 *   <dir>/+page.server.ts     server load + actions（POST ?/name）
 *   <dir>/+server.ts          API route（导出 GET/POST/...）
 *   <dir>/[param]/            动态段目录 → params
 * 目录名以 _ 或 . 开头不参与路由；(group) 分组目录不支持（v0.1）。
 */
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import type { HandlerRoute, PageRoute, RouteManifest, ScanResult } from "./types";

const RESERVED = new Set([
  "+page.svelte",
  "+layout.svelte",
  "+page.ts",
  "+page.server.ts",
  "+server.ts",
]);

/** Windows 反斜杠 → posix，模块 id 全仓库统一为 posix 相对路径 */
function toPosix(p: string): string {
  return p.split(path.sep).join("/");
}

interface SegmentDir {
  /** 相对 routesDir 的 posix 路径，"" 表示 routes 根 */
  rel: string;
  /** URL 段（"[slug]" → ":slug"） */
  urlSegments: string[];
  /** 该目录的动态段名（按顺序） */
  keys: string[];
}

function listDirs(routesDir: string): SegmentDir[] {
  const out: SegmentDir[] = [{ rel: "", urlSegments: [], keys: [] }];
  const walk = (rel: string, segs: string[], keys: string[]) => {
    let entries: { name: string; isDirectory: boolean }[];
    try {
      entries = readdirSync(path.join(routesDir, rel), { withFileTypes: true }).map((e) => ({
        name: e.name,
        isDirectory: e.isDirectory(),
      }));
    } catch {
      return;
    }
    for (const entry of entries) {
      if (!entry.isDirectory) continue;
      const name = entry.name;
      if (name.startsWith("_") || name.startsWith(".")) continue;
      const childRel = rel ? `${rel}/${name}` : name;
      const childSegs = [...segs];
      const childKeys = [...keys];
      const param = name.match(/^\[(\w+)\]$/);
      if (param) {
        childSegs.push(`:${param[1]!}`);
        childKeys.push(param[1]!);
      } else {
        childSegs.push(name);
      }
      out.push({ rel: childRel, urlSegments: childSegs, keys: childKeys });
      walk(childRel, childSegs, childKeys);
    }
  };
  walk("", [], []);
  return out;
}

export function scanApp(appRoot: string): ScanResult {
  const routesDir = path.join(appRoot, "src", "routes");
  if (!existsSync(routesDir) || !statSync(routesDir).isDirectory()) {
    throw new Error(`svelte-bun: 未找到应用路由目录（${appRoot}/src/routes）`);
  }

  const pages: PageRoute[] = [];
  const handlers: HandlerRoute[] = [];
  const serverModules: string[] = [];
  const clientEntryModules: string[] = [];

  // 自根向下的目录列表已按 walk 顺序（父先于子），layout 链天然有序
  const dirs = listDirs(routesDir);
  const layoutsByDir = new Map<string, string[]>();

  for (const dir of dirs) {
    const { rel, urlSegments, keys } = dir;
    // 模块 id 以 "src/routes" 为前缀，贯穿 manifest / client 产物 URL
    const modulePrefix = rel ? `src/routes/${rel}` : "src/routes";
    const has = (file: string) => existsSync(path.join(routesDir, rel, file));

    // layout 链：父目录链 + 本目录（若存在）
    const parentRel = rel.includes("/") ? rel.slice(0, rel.lastIndexOf("/")) : "";
    const parentChain = layoutsByDir.get(parentRel) ?? [];
    const chain = has("+layout.svelte") ? [...parentChain, `${modulePrefix}/+layout.svelte`] : parentChain;
    layoutsByDir.set(rel, chain);

    if (has("+page.svelte")) {
      const pageModule = `${modulePrefix}/+page.svelte`;
      const pageServer = has("+page.server.ts") ? `${modulePrefix}/+page.server.ts` : undefined;
      const pageUniversal = has("+page.ts") ? `${modulePrefix}/+page.ts` : undefined;
      pages.push({
        pattern: "/" + urlSegments.join("/"),
        keys,
        pageModule,
        layouts: chain,
        pageServer,
        pageUniversal,
      });
      serverModules.push(pageModule);
      clientEntryModules.push(pageModule);
      if (pageServer) serverModules.push(pageServer);
      if (pageUniversal) {
        serverModules.push(pageUniversal);
        clientEntryModules.push(pageUniversal);
      }
    }
    if (has("+server.ts")) {
      const mod = `${modulePrefix}/+server.ts`;
      handlers.push({ pattern: "/" + urlSegments.join("/"), keys, module: mod });
      serverModules.push(mod);
    }
    if (has("+layout.svelte")) {
      serverModules.push(`${modulePrefix}/+layout.svelte`);
      clientEntryModules.push(`${modulePrefix}/+layout.svelte`);
    }
  }

  const uniq = (arr: string[]) => [...new Set(arr)];

  const routes: RouteManifest = { pages, handlers };
  return {
    routes,
    serverModules: uniq(serverModules),
    clientEntryModules: uniq(clientEntryModules),
  };
}

/** 保留文件名判断（供扫描外场景复用） */
export function isReservedFile(name: string): boolean {
  return RESERVED.has(name);
}
