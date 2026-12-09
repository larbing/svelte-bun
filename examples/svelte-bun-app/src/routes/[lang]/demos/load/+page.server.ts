import { resolveLang } from "../../../../lib/i18n";
import type { ServerLoadEvent } from "@sveltebun/types";

/** universal load 演示页 server load：语言白名单校验 */
export function load(event: ServerLoadEvent) {
  const lang = resolveLang(event.params);
  return { lang };
}
