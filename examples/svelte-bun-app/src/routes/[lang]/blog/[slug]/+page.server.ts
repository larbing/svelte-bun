import { getPost } from "../../../../lib/blog-data";
import { resolveLang } from "../../../../lib/i18n";
import { notFound } from "@sveltebun/runtime/shared";
import type { ServerLoadEvent } from "@sveltebun/types";

/**
 * 博客详情 server load：语言白名单 + slug 查找，
 * 找不到的 slug 在 load 里 notFound() → 404（notFound 演示位）。
 */
export function load(event: ServerLoadEvent) {
  const lang = resolveLang(event.params);
  const post = getPost(event.params.slug ?? "");
  if (!post) notFound();
  return { lang, post };
}
