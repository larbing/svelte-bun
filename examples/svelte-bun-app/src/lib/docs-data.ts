/**
 * 文档数据：主题目录 + 每主题的 sections（段落 / bullets / 代码窗）。
 * 全部双语字段，[lang]/docs/[topic]/ 页面按 topic 查找渲染。
 */
import type { Bi } from "./i18n";

export interface DocSection {
  heading: Bi;
  paragraphs?: Bi[];
  bullets?: Bi[];
  code?: { title: string; content: string };
}

export interface DocTopic {
  topic: string;
  title: Bi;
  description: Bi;
  sections: DocSection[];
}

const INSTALL = `git clone https://github.com/larbing/svelte-bun
cd svelte-bun/examples/svelte-bun-app
bun install
bun run dev`;

const CONVENTIONS = `src/routes/
├── +page.svelte            # 页面组件（/:lang 由 [lang] 目录映射）
├── +layout.svelte          # 嵌套布局链（children snippet 递归包裹）
├── +page.ts                # universal load：SSR 服务端跑、客户端导航浏览器跑
├── +page.server.ts         # server load + actions（POST ?/name）
├── +server.ts              # API route：导出 GET/POST/...，未导出方法 405
├── [param]/                # 动态段 → params
└── public/                 # 静态资源，根路径直出`;

const LOAD_EXAMPLE = `// src/routes/[lang]/blog/+page.server.ts — 仅服务端执行
import { getPosts } from "../../../lib/blog-data";
import type { ServerLoadEvent } from "@sveltebun/types";

export async function load(_event: ServerLoadEvent) {
  return { posts: getPosts() }; // 返回值 JSON-safe，浅合并进 data
}`;

const ACTIONS_EXAMPLE = `// src/routes/[lang]/demos/guestbook/+page.server.ts
import { redirect } from "@sveltebun/runtime/shared";
import type { ActionEvent } from "@sveltebun/types";

const messages: { text: string; at: string }[] = [];

export const actions = {
  async default({ request }: ActionEvent) {
    const form = await request.formData();
    const text = String(form.get("text") ?? "").trim();
    if (text) messages.push({ text, at: new Date().toISOString() });
    return { ok: true as const };           // → 页面的 form prop
  },
  async goHome() {
    redirect(303, "/demos/guestbook");      // 303 响应（JSON/HTML 双形态）
  },
};

export async function load() {
  return { messages };                       // GET 时提供列表
}`;

const CLI_EXAMPLE = `bun run dev        # dev server + fs.watch 热重建 + SSE 整页刷新
bun run build      # 生产构建 → dist/（client 产物、server bundle、manifest）
bun run start      # 磁盘形态 serve（静态资源 + SSR 同端口）
bun run compile    # 单文件 bin/app.exe（产物字节嵌进 $bunfs）
bun run compile:linux   # 交叉编译（--target=bun-linux-x64）`;

const DEPLOY_EXAMPLE = `# mini-pages 动态应用约定：平台注入 PORT 与 MINIPAGES_BASE_PATH
MINIPAGES_BASE_PATH=/apps/my-app bun run start
# 入站 /apps/my-app/* 剥前缀进路由；HTML 资源 URL 与 redirect 自动加前缀`;

export const DOC_TOPICS: DocTopic[] = [
  {
    topic: "getting-started",
    title: { zh: "快速开始", en: "Getting Started" },
    description: {
      zh: "克隆官方示例应用，四条命令跑起来。",
      en: "Clone the official example app and get it running in four commands.",
    },
    sections: [
      {
        heading: { zh: "三步启动", en: "Three Commands" },
        paragraphs: [
          {
            zh: "示例应用 examples/svelte-bun-app 的 scripts 直连框架 CLI（bun ../../bin/cli.ts），不需要全局安装任何东西。框架依赖只有 svelte 一个。",
            en: "The example app's scripts call the framework CLI directly (bun ../../bin/cli.ts) — nothing to install globally. The only dependency is svelte itself.",
          },
        ],
        code: { title: "Terminal", content: INSTALL },
      },
      {
        heading: { zh: "目录形态", en: "Layout" },
        bullets: [
          { zh: "框架库在仓库根：src/（运行时与编译链）+ bin/cli.ts（四命令入口）。", en: "The framework lives at the repo root: src/ (runtime + build chain) and bin/cli.ts (the four commands)." },
          { zh: "示例应用在 examples/svelte-bun-app：src/routes/ 是路由，tsconfig paths 把 @sveltebun/* 指回框架源码。", en: "The example app is at examples/svelte-bun-app: src/routes/ holds the routes, and tsconfig paths points @sveltebun/* back at the framework sources." },
        ],
      },
    ],
  },
  {
    topic: "conventions",
    title: { zh: "文件约定", en: "File Conventions" },
    description: {
      zh: "文件名就是 API：目录树扫描出路由清单，无配置文件。",
      en: "File names are the API: the directory tree is scanned into a route manifest, no config file.",
    },
    sections: [
      {
        heading: { zh: "约定文件", en: "Conventional Files" },
        paragraphs: [
          {
            zh: "路由目录固定为 src/routes/，以下划线或点开头的目录不参与路由。同目录的 +page.svelte 与 +page.ts 组成同一页面的双面：组件与 universal load。",
            en: "The route dir is src/routes/; directories starting with _ or . are ignored. A +page.svelte and +page.ts in the same folder are two faces of one page: the component and its universal load.",
          },
        ],
        code: { title: "src/routes/ — 文件即路由", content: CONVENTIONS },
      },
      {
        heading: { zh: "页面组件契约", en: "Page Component Contract" },
        paragraphs: [
          {
            zh: "布局与页面统一收 props { data, form, params }：data 是 load 链浅合并结果，form 是 action 返回值，params 是动态段。布局通过 children snippet 包裹下一层。",
            en: "Layouts and pages take the same props { data, form, params }: data is the load chain shallow-merged, form is the action result, params are the dynamic segments. Layouts wrap the next level via the children snippet.",
          },
        ],
      },
    ],
  },
  {
    topic: "data",
    title: { zh: "Load 函数", en: "Load Functions" },
    description: {
      zh: "+page.server.ts 服务端执行、+page.ts 双端执行，load 链父→子浅合并。",
      en: "+page.server.ts runs server-only, +page.ts runs on both ends; the load chain merges parent → child.",
    },
    sections: [
      {
        heading: { zh: "Server Load", en: "Server Load" },
        paragraphs: [
          {
            zh: "+page.server.ts 只在服务端执行，可以安全使用密钥与内网资源。返回值必须 JSON-safe——它会被序列化进 HTML 的数据 script 与导航 JSON。",
            en: "+page.server.ts runs only on the server and may safely use secrets and internal resources. Return values must be JSON-safe — they are serialized into the HTML data script and the navigation JSON.",
          },
        ],
        code: { title: "+page.server.ts — server load", content: LOAD_EXAMPLE },
      },
      {
        heading: { zh: "Universal Load", en: "Universal Load" },
        paragraphs: [
          {
            zh: "+page.ts 在 SSR 时由服务端执行、客户端导航时由浏览器执行（payload 里带 universal 模块路径）。适合不涉密、希望客户端导航零往返的数据。load 链自父向子逐层执行并浅合并；parent() helper 不做（v0.1）。",
            en: "+page.ts runs on the server during SSR and in the browser during client navigation (the payload carries the universal module path). Great for non-secret data you want without a round trip. The chain runs parent → child and shallow-merges; no parent() helper (v0.1).",
          },
        ],
      },
    ],
  },
  {
    topic: "actions",
    title: { zh: "Form Actions", en: "Form Actions" },
    description: {
      zh: "POST ?/name 直指服务端函数，无 JS 也能工作的渐进增强。",
      en: "POST ?/name targets a server function — progressive enhancement that works without JS.",
    },
    sections: [
      {
        heading: { zh: "声明与提交", en: "Declare and Submit" },
        paragraphs: [
          {
            zh: "actions 导出在 +page.server.ts；表单用 method=\"POST\" + action=\"?/name\" 提交（缺省名 default）。action 收到 request 可读 formData，返回值作为页面的 form prop。redirect(status, location) 抛 303 哨兵，HTML 形态回 Location 头、导航 JSON 形态回 { status, location }。",
            en: "actions are exported from +page.server.ts; forms submit with method=\"POST\" and action=\"?/name\" (the default action is named default). The action reads formData off the request; its return value becomes the page's form prop. redirect(status, location) throws a 303 sentinel: Location header for HTML, { status, location } for nav JSON.",
          },
        ],
        code: { title: "+page.server.ts — actions", content: ACTIONS_EXAMPLE },
      },
      {
        heading: { zh: "渐进增强", en: "Progressive Enhancement" },
        paragraphs: [
          {
            zh: "客户端入口拦截 submit：FormData 编码 + 导航头 fetch → 服务端回 JSON → 换树。fetch 失败或非 200 时 formEl.submit() 回退原生整页提交——基线永远是可用的。",
            en: "The client entry intercepts submit: FormData encoded and fetched with the nav header → JSON back → tree swap. On fetch failure or non-200 it calls formEl.submit() and falls back to the native full-page post — the baseline always works.",
          },
        ],
      },
    ],
  },
  {
    topic: "cli",
    title: { zh: "CLI 与构建链", en: "CLI and Build Chain" },
    description: {
      zh: "dev / build / serve / compile 四条命令覆盖全部生命周期。",
      en: "dev / build / serve / compile cover the entire lifecycle.",
    },
    sections: [
      {
        heading: { zh: "四条命令", en: "The Four Commands" },
        bullets: [
          { zh: "dev：NODE_ENV=development，产物落 .sb-build/，fs.watch 递归监视防抖全量重建，SSE /__sb/live 广播刷新。", en: "dev: NODE_ENV=development, artifacts in .sb-build/, fs.watch recursive with debounced full rebuilds, SSE on /__sb/live." },
          { zh: "build：生产构建 → dist/（client 产物 + server bundle + manifest.json + embed-assets.ts）。", en: "build: production artifacts to dist/ (client bundle + server bundle + manifest.json + embed-assets.ts)." },
          { zh: "serve：NODE_ENV=production 磁盘读 dist 运行，静态资源与 SSR 同端口。", en: "serve: NODE_ENV=production reads dist/ from disk; static assets and SSR share one port." },
          { zh: "compile：临时入口静态 import 产物清单，bun build --compile 出单文件 bin/app（Windows 自动补 .exe），支持 --target 交叉编译。", en: "compile: a temp entry statically imports the asset manifest, bun build --compile emits a single bin/app (auto .exe on Windows), cross-compiles with --target." },
        ],
        code: { title: "Terminal", content: CLI_EXAMPLE },
      },
      {
        heading: { zh: "确定性产物", en: "Deterministic Outputs" },
        paragraphs: [
          {
            zh: "client 产物路径不含 hash（naming [dir]/[name].[ext]），manifest.json 记录模块 id → 产物路径映射，客户端导航的动态 import URL 因此可静态推导。同目录 +page.svelte 与 +page.ts 撞名由 wrapper 入口方案化解。",
            en: "Client output paths carry no hash (naming [dir]/[name].[ext]); manifest.json maps module ids to output paths, so client-navigation import URLs are statically derivable. Same-folder +page.svelte/+page.ts name clashes are resolved by a wrapper-entry scheme.",
          },
        ],
      },
    ],
  },
  {
    topic: "deploy",
    title: { zh: "部署", en: "Deploy" },
    description: {
      zh: "PORT 与 MINIPAGES_BASE_PATH 约定，单文件产物开箱即跑。",
      en: "PORT and MINIPAGES_BASE_PATH conventions; the single-file artifact runs anywhere.",
    },
    sections: [
      {
        heading: { zh: "平台约定", en: "Platform Conventions" },
        paragraphs: [
          {
            zh: "监听 PORT（默认 3000），HOST 默认 127.0.0.1。MINIPAGES_BASE_PATH（如 /apps/xxx）开启子路径部署：入站剥离前缀进路由，HTML 里的资源 URL 与 redirect 的 Location 自动加前缀，部署在反向代理后面的动态应用无需改代码。",
            en: "Listen on PORT (default 3000), HOST defaults to 127.0.0.1. MINIPAGES_BASE_PATH (e.g. /apps/xxx) enables sub-path deploys: the prefix is stripped inbound, asset URLs in HTML and redirect Locations are prefixed automatically — apps behind a reverse proxy need no code changes.",
          },
        ],
        code: { title: "Terminal", content: DEPLOY_EXAMPLE },
      },
      {
        heading: { zh: "单文件产物", en: "Single-file Artifact" },
        paragraphs: [
          {
            zh: "bun run compile 的产物把全部静态资源字节嵌进 $bunfs：bin/app.exe 不依赖 dist/ 与 node_modules，拷到任何装了目标平台操作系统的机器上直接跑。SSR 与静态服务同端口。",
            en: "The bun run compile artifact embeds every static asset's bytes into $bunfs: bin/app.exe needs neither dist/ nor node_modules — copy it to any machine with the target OS and run. SSR and static serving share one port.",
          },
        ],
      },
    ],
  },
  {
    topic: "limits",
    title: { zh: "v0.1 边界", en: "v0.1 Limits" },
    description: {
      zh: "明确不做什么，与后续路线图。",
      en: "What v0.1 deliberately does not do, and what's next.",
    },
    sections: [
      {
        heading: { zh: "当前边界", en: "Current Boundaries" },
        bullets: [
          { zh: "共享 layout 不保状态：客户端导航整树重建（v0.1 语义）。", en: "Shared layouts don't preserve state: client navigation rebuilds the whole tree (v0.1 semantics)." },
          { zh: "+error.svelte / +layout.ts 边界未实现：错误统一走框架默认 404/500 页。", en: "+error.svelte / +layout.ts boundaries are not implemented: errors use the framework's default 404/500 pages." },
          { zh: "fail() / cookies / streaming / client load 重放未做。", en: "No fail(), cookies, streaming, or client load replay." },
          { zh: "布局/页面链的 load 无 parent() helper；modulepreload 优化未做。", en: "No parent() helper in load chains; no modulepreload optimization." },
        ],
      },
      {
        heading: { zh: "路线图", en: "Roadmap" },
        paragraphs: [
          {
            zh: "按依赖顺序推进：+error 边界 → cookies/fail() → streaming → layout 状态保持 → modulepreload。框架骨架（双 bundle、导航 JSON、渐进增强通道）已为这些留好位置。",
            en: "In dependency order: +error boundaries → cookies/fail() → streaming → layout state → modulepreload. The skeleton (dual bundles, nav JSON, the progressive-enhancement channel) already has slots for all of them.",
          },
        ],
      },
    ],
  },
  {
    topic: "about",
    title: { zh: "关于 svelte-bun", en: "About svelte-bun" },
    description: {
      zh: "一个用 Bun 从零手写的 SvelteKit 子集。",
      en: "A SvelteKit subset hand-rolled on Bun.",
    },
    sections: [
      {
        heading: { zh: "它是什么", en: "What It Is" },
        paragraphs: [
          {
            zh: "svelte-bun 是一个教学取向的全栈框架：用 Svelte 5（runes）+ 纯 Bun 运行时实现 SvelteKit 的核心子集——文件路由、SSR hydration、load 函数、form actions、API routes、客户端导航。框架本体十几 个源文件，全部可读。",
            en: "svelte-bun is a teaching-oriented full-stack framework: SvelteKit's core subset (file routing, SSR hydration, load functions, form actions, API routes, client navigation) implemented with Svelte 5 runes on the pure Bun runtime. The framework is a dozen-odd readable source files.",
          },
          {
            zh: "它与本仓库的 next-bun（React 版）是兄弟项目：同一套双契约形态——框架库 + 官网示例应用，scripts 直连 CLI、tsconfig paths 指回源码。",
            en: "It's a sibling of next-bun (the React variant) in this repo: the same dual-contract shape — a framework library plus a website example app whose scripts call the CLI directly and whose tsconfig paths point back at the sources.",
          },
        ],
      },
      {
        heading: { zh: "这个官网本身", en: "This Very Website" },
        paragraphs: [
          {
            zh: "你正在看的网站就是 svelte-bun-app：双语 [lang] 动态段、数据驱动的文档页、counter/guestbook/load 三个活演示、blog 的 notFound() 演示——全部跑在 svelte-bun 上，也是框架的验收测试。",
            en: "The site you're reading is svelte-bun-app: bilingual [lang] segments, data-driven docs, three live demos (counter/guestbook/load), and the blog's notFound() demo — all on svelte-bun, doubling as the framework's acceptance test.",
          },
        ],
      },
    ],
  },
];

export function getDocTopic(topic: string): DocTopic | undefined {
  return DOC_TOPICS.find((d) => d.topic === topic);
}
