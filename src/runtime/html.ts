/**
 * HTML 文档拼装：head 里的全局 CSS 链接、favicon、SSR 渲染出的 svelte:head 内容、
 * hydration 数据 script（JSON，转义防 </script> 逃逸）与 client 入口 module script。
 */
import type { Manifest } from "../types";

export interface HtmlPayload {
  /** 部署基路径（"" 或 "/apps/xxx"），资源 URL 与导航共用 */
  base: string;
  buildId: string;
  route: string;
  /** 布局链 + 页面的 client 产物路径（顺序 = 组件链顺序） */
  chain: string[];
  /** 页面 +page.ts universal load 的 client 产物路径（可缺省） */
  universal?: string;
  data: Record<string, unknown>;
  form: unknown;
  params: Record<string, string>;
}

export interface BuildDocumentOptions {
  body: string;
  /** svelte:head 渲染输出（title / meta 等） */
  head: string;
  payload: HtmlPayload;
  manifest: Manifest;
  dev: boolean;
  /** 传入则作为页面主标题兜底（页面未写 svelte:head 时） */
  title?: string;
}

export function buildDocument(opts: BuildDocumentOptions): string {
  const { body, head, payload, manifest, dev } = opts;
  const base = payload.base || "";
  const v = payload.buildId;

  const links = manifest.css
    .map((p) => `<link rel="stylesheet" href="${base}/_sb/client/${p}?v=${v}">`)
    .join("\n");
  const favicon = manifest.favicon ? `<link rel="icon" href="${base}/${manifest.favicon}" type="image/svg+xml">` : "";
  const title = opts.title ? `<title>${escapeHtml(opts.title)}</title>` : "";
  const dataScript = `<script id="__SB_DATA__" type="application/json">${escapeJsonScript(
    JSON.stringify(payload),
  )}</script>`;
  const devFlag = dev ? "<script>window.__SB_DEV__=true</script>" : "";
  const entry = `<script type="module" src="${base}/_sb/client/${manifest.entry}?v=${v}"></script>`;

  // 站内绝对链接补 base：组件同构运行拿不到部署基路径（无 env），由文档组装层
  // 统一为 href/src/action 前缀化；协议相对（//）与带 scheme 的外链不匹配，
  // 相对 action（如 ?/sign）保持相对语义；资源链接已在上方拼过 base 不经过此处
  const prefixLinks = (s: string) =>
    base ? s.replace(/(href|src|action)="\/(?!\/)/g, `$1="${base}/`) : s;

  return [
    "<!doctype html>",
    '<html lang="zh-CN">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    favicon,
    title,
    links,
    prefixLinks(head),
    dataScript,
    devFlag,
    entry,
    "</head>",
    "<body>",
    `<div id="app">${prefixLinks(body)}</div>`,
    "</body>",
    "</html>",
  ]
    .filter(Boolean)
    .join("\n");
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** JSON 注入 <script> 的防逃逸：转义所有 "<"（含 </script> 序列） */
function escapeJsonScript(json: string): string {
  return json.replace(/</g, "\\u003c");
}
