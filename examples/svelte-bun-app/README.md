# svelte-bun-app

**svelte-bun 开发框架官网**，同时是框架的验收测试应用。参考 next-bun-app 的官网形态：双语 `[lang]` 动态段、数据驱动的文档、三个真实链路的 Live Demos、博客 `notFound()` 演示。

## 跑法

```bash
bun install

bun run dev        # 开发：热重建 + SSE 整页刷新
bun run build      # 生产构建 → dist/
bun run start      # 磁盘形态 serve（NODE_ENV=production 由脚本设置）
bun run compile    # 单文件 bin/app.exe（裸跑，无 dist/node_modules 依赖）
bun run compile:linux    # 交叉编译 bun-linux-x64
bun run compile:windows  # 交叉编译 bun-windows-x64
bun run typecheck  # tsc --noEmit
```

根路径 `/` 307 跳转 `/zh`；`/en` 为英文站。

## 路由

| 路由 | 说明 |
| --- | --- |
| `/[lang]` | 官网首页（Hero / 特性网格 / 双代码对比 / 演示入口 / CTA） |
| `/[lang]/docs` | 文档总览（快速开始 + 7 个主题卡片） |
| `/[lang]/docs/[topic]` | 文档主题页（getting-started / conventions / data / actions / cli / deploy / limits / about） |
| `/[lang]/blog` | 博客列表（server load） |
| `/[lang]/blog/[slug]` | 博客详情（`notFound()` → 404 演示） |
| `/[lang]/demos` | Live Demos 索引 |
| `/[lang]/demos/counter` | `$state` hydration 演示 |
| `/[lang]/demos/guestbook` | Form Actions 演示（`?/sign` 提交 + `?/goHome` 303 redirect，无 JS 可用） |
| `/[lang]/demos/load` | universal load（`+page.ts`）双端执行演示 |
| `/api/hello` | API Route（GET / POST / 未导出方法 405） |

## 结构

```
src/
├── app.css               # 全局主题变量与工具类（深色官网系统）
├── lib/
│   ├── i18n.ts           # Lang / Bi / t / langPath / resolveLang（load 期白名单校验）
│   ├── site-data.ts      # 导航 / 特性 / Demos / 页脚（双语数据）
│   ├── docs-data.ts      # 文档主题数据（数据驱动页面）
│   ├── blog-data.ts      # 博客文章（双语）
│   └── components/       # SiteHeader / SiteFooter / Hero / FeatureGrid / CodeWindow
└── routes/               # 文件路由（见上表）
```

## 语言机制

- 语言由 URL 首段 `[lang]` 承载，SSR 首屏即目标语言，无客户端闪烁
- 每个页面的 `+page.server.ts` 在 load 里 `resolveLang(params)` 做白名单校验，非法语言段 `notFound()` → 404（哨兵只能在 load/action 阶段抛，渲染期不捕获）
- Header 的语言切换按钮用原生 `location.assign` 整页切换

## BASE_PATH 部署

```bash
MINIPAGES_BASE_PATH=/apps/my-app bun run start
```

入站 `/apps/my-app/*` 自动剥前缀进路由，HTML 资源 URL 与 redirect 自动加前缀。注意：应用内模板硬编码的绝对 `<a href="/zh/...">` 不带前缀（与 SvelteKit 同语义），BASE_PATH 部署下从页内链接走会被外层网关处理或需自行携带前缀。
