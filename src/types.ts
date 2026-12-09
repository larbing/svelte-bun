/**
 * svelte-bun 共享类型：路由清单、构建产物清单、load/action 事件与页面 props 契约。
 */

export interface PageRoute {
  /** URL 模式，如 "/"、"/blog"、"/blog/:slug" */
  pattern: string;
  /** 动态段名（按出现顺序），如 ["slug"] */
  keys: string[];
  /** +page.svelte 的模块 id（相对应用根，如 "src/routes/blog/[slug]/+page.svelte"） */
  pageModule: string;
  /** 布局链（父→子，模块 id 数组，含根布局） */
  layouts: string[];
  /** +page.server.ts 模块 id（server load + actions），可缺省 */
  pageServer?: string;
  /** +page.ts 模块 id（universal load），可缺省 */
  pageUniversal?: string;
}

export interface HandlerRoute {
  pattern: string;
  keys: string[];
  /** +server.ts 模块 id */
  module: string;
}

export interface RouteManifest {
  pages: PageRoute[];
  handlers: HandlerRoute[];
}

export interface ScanResult {
  routes: RouteManifest;
  /** 需要 server bundle 虚拟入口 import 的模块 id（页面/布局 .svelte + 各 server/universal 模块 + +server.ts） */
  serverModules: string[];
  /** 需要 client bundle 作为 entrypoint 的模块 id（页面/布局 .svelte + +page.ts universal load） */
  clientEntryModules: string[];
}

/** 构建产物清单（manifest.json，同时被 server bundle 内嵌与 HTML 拼装引用） */
export interface Manifest {
  /** 构建标识，用于资源 URL 缓存击穿（?v=） */
  buildId: string;
  /** client 入口 chunk 相对 dist/client 的路径 */
  entry: string;
  /** 模块 id → client 产物路径（含 +page.ts universal load 模块） */
  modules: Record<string, string>;
  /** 需在 <head> 引入的 css 相对路径（含 svelte.css 与 .css 资产物） */
  css: string[];
  /** public/favicon.svg 存在时为 "favicon.svg" */
  favicon?: string;
  routes: RouteManifest;
}

/** universal load（+page.ts）：SSR 服务端执行、客户端导航浏览器执行 */
export interface LoadEvent {
  params: Record<string, string>;
  url: URL;
  fetch: typeof fetch;
}

/** server load（+page.server.ts）：仅在服务端执行 */
export interface ServerLoadEvent {
  request: Request;
  params: Record<string, string>;
  url: URL;
}

/** form action（+page.server.ts actions）：POST ?/name */
export interface ActionEvent {
  request: Request;
  params: Record<string, string>;
  url: URL;
}

export type ActionHandler = (event: ActionEvent) => Promise<unknown>;

/** 布局/页面组件统一 props 契约 */
export interface PageProps {
  data: Record<string, unknown>;
  /** form action 返回值（无 action 时为 null） */
  form: unknown;
  params: Record<string, string>;
}
