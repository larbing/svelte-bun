/**
 * load/action 共用控制流 helper。抛出带 __sb 标记的普通对象而非类实例：
 * 该模块可能被分别打包进 client-entry chunk 与页面 chunk（导航时 +page.ts 在浏览器执行），
 * 跨 chunk 的 instanceof 会因双实例而失效，标记属性判断则天然安全。
 */

export interface SBRedirectSignal {
  __sb: "redirect";
  status: number;
  location: string;
}

export interface SBNotFoundSignal {
  __sb: "notFound";
}

/** 在 load/action 中中断执行并发起重定向（服务端 303/307，浏览器导航整页跳转） */
export function redirect(status: 303 | 307 | 301, location: string): never {
  throw { __sb: "redirect", status, location } satisfies SBRedirectSignal;
}

/** 在 load 中中断执行并渲染 404 */
export function notFound(): never {
  throw { __sb: "notFound" } satisfies SBNotFoundSignal;
}

export function isRedirect(e: unknown): e is SBRedirectSignal {
  return typeof e === "object" && e !== null && (e as SBRedirectSignal).__sb === "redirect";
}

export function isNotFound(e: unknown): e is SBNotFoundSignal {
  return typeof e === "object" && e !== null && (e as SBNotFoundSignal).__sb === "notFound";
}
