# svelte-bun

**纯 Bun + Svelte 5 手写的全栈框架**——SvelteKit 核心子集：文件路由、SSR hydration、Load 函数、Form Actions、API Routes 与客户端导航。HTTP 层就是 `Bun.serve`，构建层就是 `Bun.build`，dev 热重建就是 `fs.watch`，运行时零框架依赖（唯一依赖是 svelte 本身）。

与 next-bun（React 版）是兄弟项目，同构形态：框架库在仓库根，官网示例应用在 `examples/svelte-bun-app/`。

## 特性

- **文件路由**：`src/routes/` 目录即路由树，`+page.svelte` / `+layout.svelte` / `+page.ts` / `+page.server.ts` / `+server.ts` 约定文件，`[param]` 动态段，扫描期生成路由清单，无配置文件
- **SSR + Hydration**：`svelte/server render()` 出首屏 HTML，浏览器 `hydrate()` 接管；双 bundle 由 Bun.build 分别按 `generate: 'server' | 'client'` 编译
- **Load 函数**：`+page.server.ts` 仅服务端执行（密钥安全）；`+page.ts` universal load 双端执行；load 链父→子浅合并，结果 JSON 注入 `<script type="application/json">`
- **Form Actions**：`<form method="POST" action="?/name">` 直指服务端函数，返回值作为页面的 `form` prop；无 JS 时原生提交照常工作（渐进增强），`redirect()` 支持 HTML/JSON 双形态
- **客户端导航**：拦截同源 `<a>` 与表单提交，带 `x-sveltebun-nav` 头 fetch 导航 JSON → unmount → hydrate 新链；失败自动回退整页跳转
- **API Routes**：`+server.ts` 导出 `GET/POST/...`，就是普通 Web Handler；未导出的方法自动 405
- **构建链**：编译期聚合组件 CSS（svelte.css）、确定性产物命名、manifest.json 记录模块 → 产物映射
- **单文件编译**：`bun build --compile` 把全部产物字节嵌进 `$bunfs`，产出 `bin/app.exe` 一个文件即整个应用

## 快速开始

```bash
git clone https://github.com/larbing/svelte-bun
cd svelte-bun/examples/svelte-bun-app
bun install
bun run dev
```

官网示例应用同时是框架的验收测试：双语 `[lang]` 动态段、数据驱动文档页、counter/guestbook/load 三个活演示、blog 的 `notFound()` 演示。

## CLI

```bash
bun run dev        # dev server + fs.watch 热重建 + SSE /__sb/live 整页刷新
bun run build      # 生产构建 → dist/（client 产物、server bundle、manifest.json）
bun run start      # 磁盘形态 serve（静态资源与 SSR 同端口，需 NODE_ENV=production）
bun run compile    # 单文件 bin/app(.exe)，--target 支持交叉编译
```

## 部署约定

| 环境变量 | 语义 |
| --- | --- |
| `PORT` | 监听端口（默认 3000） |
| `HOST` | 监听地址（默认 127.0.0.1） |
| `MINIPAGES_BASE_PATH` | 子路径部署前缀（如 `/apps/xxx`）：入站剥离前缀进路由，HTML 资源 URL 与 redirect Location 自动加前缀 |

## 已知边界（v0.1）

- 共享 layout 不保状态：客户端导航整树重建
- `+error.svelte` / `+layout.ts` 边界未实现（错误走框架默认 404/500 页）
- `fail()` / cookies / streaming / client load 重放未做
- load 链无 `parent()` helper；无 modulepreload 优化
- 应用内硬编码的绝对 `<a href>` 不带 base 前缀（与 SvelteKit 同语义），BASE_PATH 部署下需要自行携带前缀

## 目录结构

```
svelte-bun/
├── bin/cli.ts            # dev / build / serve / compile / __build（内部）
├── src/
│   ├── scan.ts           # 路由目录扫描 → 路由清单
│   ├── build.ts          # Bun.build 双 bundle + manifest + embed 资产生成
│   ├── dev.ts            # dev 服：子进程构建 + fs.watch 热重建 + SSE 广播
│   ├── serve-entry.ts    # serve 运行时装配（磁盘 / $bunfs 双形态）
│   ├── compiler/         # svelte 编译插件 / 虚拟入口 / manifest / embed
│   ├── runtime/          # app-server / html / Root.svelte / client-entry / shared
│   └── types.ts          # 路由清单 / load-action 事件 / 页面 props 契约
└── examples/svelte-bun-app/   # 官网示例（双契约：scripts 直连 CLI，paths 指回源码）
```
