/**
 * 博客数据：框架核心概念短文，双语标题/摘要/正文段落。
 * getPosts/getPost 供 server load 使用；slug 进 [slug] 动态段。
 */
import type { Bi } from "./i18n";

export interface Post {
  slug: string;
  date: string;
  title: Bi;
  excerpt: Bi;
  content: Bi[];
}

const POSTS: Post[] = [
  {
    slug: "why-pure-bun",
    date: "2026-12-01",
    title: { zh: "为什么用纯 Bun 手写框架", en: "Why hand-roll a framework on pure Bun" },
    excerpt: {
      zh: "Bun.serve 承载请求、Bun.build 打包双端、fs.watch 驱动热重建——一个运行时就是全部依赖。",
      en: "Bun.serve for requests, Bun.build for both bundles, fs.watch for hot rebuilds — one runtime is the entire dependency list.",
    },
    content: [
      {
        zh: "svelte-bun 没有引入任何服务端框架：HTTP 层就是 Bun.serve，构建层就是 Bun.build，dev 监视就是 fs.watch 的 recursive 模式。框架代码本身只有十几个源文件。",
        en: "svelte-bun ships no server framework: the HTTP layer is Bun.serve, the build layer is Bun.build, and dev watching is fs.watch in recursive mode. The framework itself is a dozen-odd source files.",
      },
      {
        zh: "这样做最大的收益是「可读」：从 bin/cli.ts 进去，一个下午就能把 dev → build → serve → compile 四条命令的全部链路读完。框架没有黑盒，因为根本没有装盒子。",
        en: "The biggest win is legibility: start at bin/cli.ts and you can read the entire dev → build → serve → compile pipeline in an afternoon. There are no black boxes, because no boxes were installed.",
      },
      {
        zh: "代价当然也有：流式渲染、错误边界、缓存这些能力都要自己排期。v0.1 的选择是把骨架立正——路由、同构渲染、数据注入、渐进增强——其余进路线图。",
        en: "There are trade-offs: streaming, error boundaries and caching all need scheduling. v0.1 puts up the skeleton — routing, isomorphic rendering, data injection, progressive enhancement — and pushes the rest to the roadmap.",
      },
    ],
  },
  {
    slug: "render-and-hydrate",
    date: "2026-12-05",
    title: { zh: "render() + hydrate() + JSON 注入的三件套", en: "The render(), hydrate() and JSON-injection trio" },
    excerpt: {
      zh: "服务端编译一份组件、浏览器编译另一份，数据经 <script type=\"application/json\"> 交接。",
      en: "Compile components once for the server and once for the browser; hand data over via a <script type=\"application/json\"> tag.",
    },
    content: [
      {
        zh: "Svelte 5 原生支持双端编译：generate:'server' 的产物交给 svelte/server 的 render()，generate:'client' 的产物在浏览器 hydrate()。框架要做的只是用 Bun.build 各打一份 bundle，并把布局链按顺序组合起来。",
        en: "Svelte 5 compiles natively for both targets: generate:'server' output goes to render() from svelte/server, generate:'client' output hydrates in the browser. The framework just packs two bundles with Bun.build and composes the layout chain in order.",
      },
      {
        zh: "数据交接用 <script id=\"__SB_DATA__\" type=\"application/json\">：load 链的返回值 JSON-safe 序列化注入，转义所有 \"<\" 防止 </script> 逃逸。hydrate 时读回这份 payload，props 与服务端完全一致。",
        en: "Data crosses the gap inside <script id=\"__SB_DATA__\" type=\"application/json\">: the load chain's return value is JSON-serialized with every \"<\" escaped so </script> can't break out. On hydrate, the same payload comes back and props match the server exactly.",
      },
      {
        zh: "客户端导航走同一条通道：fetch 带 x-sveltebun-nav 头，服务端回 JSON payload 而不是 HTML，浏览器 unmount 旧树、hydrate 新链。404 或失败就回退整页跳转——渐进增强的兜底永远存在。",
        en: "Client navigation rides the same channel: fetch with an x-sveltebun-nav header, the server answers JSON instead of HTML, the browser unmounts and re-hydrates. On 404 or failure it falls back to a full page load — the progressive-enhancement escape hatch is always there.",
      },
    ],
  },
  {
    slug: "form-actions-progressively",
    date: "2026-12-08",
    title: { zh: "Form Actions 的渐进增强", en: "Form Actions, progressively enhanced" },
    excerpt: {
      zh: "先让 <form> 无 JS 也能工作，再用 fetch 接管提交——顺序不能反。",
      en: "Make <form> work without JS first, then take over with fetch — in that order.",
    },
    content: [
      {
        zh: "svelte-bun 的 form action 就是普通 POST：action=\"?/name\" 的查询段选择服务端 actions 里的具名函数，返回值作为 form prop 回传给页面。没有 JS 的浏览器提交后拿到完整 HTML——留言板照常工作。",
        en: "A form action is a plain POST: the ?/name query segment picks a named function from the server's actions, and the return value comes back as the page's form prop. A browser without JS gets a full HTML page — the guestbook just works.",
      },
      {
        zh: "在此之上，客户端入口拦截 submit 事件：FormData 编码后带导航头 fetch，服务端识别后回 JSON，浏览器换树而不是换页。redirect(303) 两种形态都成立：HTML 形态回 303 + Location，JSON 形态回 { status, location } 由浏览器 assign。",
        en: "On top of that, the client entry intercepts submit: FormData encoded, fetched with the nav header, the server answers JSON, the browser swaps the tree instead of the page. redirect(303) works in both shapes: 303 + Location for HTML, { status, location } for JSON which the browser then assigns.",
      },
      {
        zh: "顺序很重要：先保证基线可用，再谈增强。这也是验证矩阵里 POST /form 用 curl 裸测的原因——curl 没有 JS，它就是那个基线。",
        en: "The order matters: make the baseline work, then enhance. That's why the verification matrix POSTs /form with curl — curl has no JS; it is the baseline.",
      },
    ],
  },
];

export function getPosts(): Post[] {
  return POSTS;
}

export function getPost(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}
