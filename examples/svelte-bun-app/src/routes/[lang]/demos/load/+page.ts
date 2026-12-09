import type { LoadEvent } from "@sveltebun/types";

/**
 * universal load（+page.ts）：SSR 时服务端执行，客户端导航时浏览器执行。
 * 返回值必须 JSON-safe（会被序列化进数据 script 与导航 JSON）。
 */
export function load(_event: LoadEvent) {
  return { now: new Date().toISOString() };
}
