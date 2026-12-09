import { resolveLang } from "../../../../lib/i18n";
import type { ServerLoadEvent } from "@sveltebun/types";

/** 计数器 server load：语言白名单 + SSR 初值 */
export function load(event: ServerLoadEvent) {
  const lang = resolveLang(event.params);
  return { lang, initial: 0 };
}
