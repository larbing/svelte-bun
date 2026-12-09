<!--
  根页面：+page.server.ts 的 load 已 redirect(307, "/zh")，正常流量不会渲染到这里。
  保留两个语言入口作为兜底展示（如 load 哨兵未生效的极端情形）。
-->
<a href="/zh">中文</a>
<span> / </span>
<a href="/en">English</a>
