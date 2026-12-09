import { getPosts } from "../../../lib/blog-data";
import { resolveLang } from "../../../lib/i18n";
import type { ServerLoadEvent } from "@sveltebun/types";

/** 博客列表 server load：语言白名单 + 文章数据 */
export function load(event: ServerLoadEvent) {
  const lang = resolveLang(event.params);
  return { lang, posts: getPosts() };
}
