import { redirect } from "@sveltebun/runtime/shared";
import type { ServerLoadEvent } from "@sveltebun/types";

/**
 * 根路径：内容路由全部挂在 [lang] 双语段下，这里 307 到中文站。
 * redirect() 哨兵在初始请求上由宿主转成 HTTP 307（组件不渲染）。
 */
export function load(_event: ServerLoadEvent) {
  redirect(307, "/zh");
}
