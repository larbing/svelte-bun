import { getDocTopic } from "../../../../lib/docs-data";
import { resolveLang } from "../../../../lib/i18n";
import { notFound } from "@sveltebun/runtime/shared";
import type { ServerLoadEvent } from "@sveltebun/types";

/**
 * 文档内容页 server load：语言白名单 + topic 查找，
 * 找不到的 topic 在 load 里 notFound() → 404（渲染期不抛哨兵）。
 */
export function load(event: ServerLoadEvent) {
  const lang = resolveLang(event.params);
  const doc = getDocTopic(event.params.topic ?? "");
  if (!doc) notFound();
  return { lang, doc };
}
