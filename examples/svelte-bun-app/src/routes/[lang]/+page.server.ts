import { resolveLang } from "../../lib/i18n";
import type { ServerLoadEvent } from "@sveltebun/types";

/** 首页 server load：语言白名单校验（非法 [lang] → 404），lang 注入 data */
export function load(event: ServerLoadEvent) {
  const lang = resolveLang(event.params);
  return { lang };
}
