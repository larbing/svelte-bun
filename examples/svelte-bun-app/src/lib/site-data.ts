/**
 * 站点静态数据：导航、首页特性卡片、Live Demo 元信息、页脚链接。
 * 全部双语字段（Bi），渲染时经 t(lang, …) 取值。
 */
import type { Bi } from "./i18n";

export const GITHUB_URL = "https://github.com/larbing/svelte-bun";

/** 顶部导航（语言前缀由 header 按 langPath 补齐） */
export const NAV_ITEMS: { href: string; label: Bi }[] = [
  { href: "/docs", label: { zh: "文档", en: "Docs" } },
  { href: "/blog", label: { zh: "博客", en: "Blog" } },
  { href: "/demos", label: { zh: "演示", en: "Demos" } },
];

/** 首页特性网格（8 卡） */
export const FEATURES: { title: Bi; desc: Bi }[] = [
  {
    title: { zh: "文件路由约定", en: "File-based Routing" },
    desc: {
      zh: "src/routes/ 目录即路由：+page.svelte / +layout.svelte / +page.ts / +page.server.ts / +server.ts，[param] 动态段。",
      en: "src/routes/ is the route tree: +page.svelte, +layout.svelte, +page.ts, +page.server.ts, +server.ts, and [param] segments.",
    },
  },
  {
    title: { zh: "SSR + Hydration", en: "SSR + Hydration" },
    desc: {
      zh: "svelte/server render() 出首屏 HTML，浏览器 hydrate() 接管交互——同一份组件，两端同构。",
      en: "svelte/server render() paints the first screen; hydrate() takes over in the browser — one component tree, isomorphic.",
    },
  },
  {
    title: { zh: "Load 函数", en: "Load Functions" },
    desc: {
      zh: "+page.server.ts 服务端执行（密钥安全），+page.ts universal load 双端运行；数据 JSON 注入 HTML。",
      en: "+page.server.ts runs server-only (secrets safe), +page.ts runs both sides; data ships as JSON in the HTML.",
    },
  },
  {
    title: { zh: "Form Actions", en: "Form Actions" },
    desc: {
      zh: "<form method=POST action=\"?/name\"> 直指服务端函数；无 JS 时原生提交也能工作（渐进增强）。",
      en: "<form method=POST action=\"?/name\"> targets a server function; works without JS via native submission.",
    },
  },
  {
    title: { zh: "客户端导航", en: "Client-side Navigation" },
    desc: {
      zh: "拦截同源 <a> 与表单：fetch 导航 JSON → unmount → hydrate 新链；失败自动回退整页。",
      en: "Intercepts same-origin <a> and forms: fetch the nav JSON, unmount, hydrate the new chain; falls back to full loads.",
    },
  },
  {
    title: { zh: "API Routes", en: "API Routes" },
    desc: {
      zh: "+server.ts 导出 GET/POST/...，就是普通 Web Handler（Request → Response），未导出方法自动 405。",
      en: "+server.ts exports GET/POST/... — plain web handlers (Request → Response); unexported methods get 405.",
    },
  },
  {
    title: { zh: "零依赖构建链", en: "Zero-dep Build Chain" },
    desc: {
      zh: "Bun.build 打包双端 bundle、编译期聚合组件 CSS、确定性产物命名——无 vite、无 node 框架依赖。",
      en: "Bun.build packs both bundles, aggregates component CSS at compile time, names outputs deterministically — no vite, no node deps.",
    },
  },
  {
    title: { zh: "单文件编译", en: "Single-file Compile" },
    desc: {
      zh: "bun build --compile 把产物字节嵌进 $bunfs：bin/app.exe 一个文件 = 静态资源 + SSR 服务器。",
      en: "bun build --compile embeds all bytes into $bunfs: one bin/app.exe = static assets + the SSR server.",
    },
  },
];

/** Live Demo 元信息（与 [lang]/demos/ 下的目录名一致） */
export const DEMOS: { name: string; title: Bi; desc: Bi }[] = [
  {
    name: "counter",
    title: { zh: "计数器", en: "Counter" },
    desc: {
      zh: "$state rune：SSR 输出初始 HTML，hydration 后接管交互。",
      en: "The $state rune: SSR paints the initial HTML, hydration takes over.",
    },
  },
  {
    name: "guestbook",
    title: { zh: "留言板", en: "Guestbook" },
    desc: {
      zh: "Form Actions：POST ?/name 服务端执行，form 结果回传页面；无 JS 也能提交。",
      en: "Form Actions: POST ?/name runs on the server and the result returns as `form`; works without JS.",
    },
  },
  {
    name: "load",
    title: { zh: "Universal Load", en: "Universal Load" },
    desc: {
      zh: "+page.ts 双端执行：SSR 时服务端跑，客户端导航时浏览器跑。",
      en: "+page.ts runs on both sides: on the server for SSR, in the browser for client navigation.",
    },
  },
];

/** 页脚多列链接 */
export const FOOTER_COLUMNS: { title: Bi; links: { label: Bi; href: string }[] }[] = [
  {
    title: { zh: "框架", en: "Framework" },
    links: [
      { href: "/docs", label: { zh: "文档", en: "Documentation" } },
      { href: "/docs/getting-started", label: { zh: "快速开始", en: "Getting Started" } },
      { href: "/docs/conventions", label: { zh: "文件约定", en: "File Conventions" } },
      { href: "/blog", label: { zh: "博客", en: "Blog" } },
    ],
  },
  {
    title: { zh: "能力演示", en: "Capabilities" },
    links: [
      { href: "/demos/counter", label: { zh: "计数器（hydration）", en: "Counter (hydration)" } },
      { href: "/demos/guestbook", label: { zh: "留言板（Actions）", en: "Guestbook (Actions)" } },
      { href: "/demos/load", label: { zh: "Universal Load", en: "Universal Load" } },
      { href: "/api/hello", label: { zh: "API Route（/api/hello）", en: "API Route (/api/hello)" } },
    ],
  },
  {
    title: { zh: "关于", en: "About" },
    links: [
      { href: GITHUB_URL, label: { zh: "GitHub 仓库", en: "GitHub Repository" } },
      { href: "/docs/limits", label: { zh: "v0.1 边界", en: "v0.1 Limits" } },
      { href: "/docs/about", label: { zh: "关于 svelte-bun", en: "About svelte-bun" } },
    ],
  },
];
