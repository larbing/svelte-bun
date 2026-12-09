/**
 * 双语基础设施：语言段（[lang] 路由）与双语字段取值。
 * 语言由 URL 首段承载（/:lang/...），SSR 首屏即目标语言，无客户端闪烁。
 * resolveLang 在 +page.server.ts 的 load 里调用：非法语言段 notFound() → 404。
 */
import { notFound } from "@sveltebun/runtime/shared";

export type Lang = "zh" | "en";

/** 双语字段 */
export interface Bi {
  zh: string;
  en: string;
}

export const LANGS: Lang[] = ["zh", "en"];

export function isLang(value: string): value is Lang {
  return value === "zh" || value === "en";
}

/**
 * 白名单校验 + 取语言：[lang] 动态段会吞掉任意一级路径，
 * 非法值（如 /foo/docs）在此 notFound() → 404。
 * 在 +page.server.ts 的 load 里使用。
 */
export function resolveLang(params: { lang?: string }): Lang {
  const raw = params.lang ?? "";
  if (!isLang(raw)) notFound();
  return raw;
}

/** 双语字段取值 */
export function t(lang: Lang, bi: Bi): string {
  return bi[lang];
}

/**
 * 站内页面路径加语言段（相对形态）：langPath("zh", "/docs", "../../") → "../../zh/docs"。
 * rel 为「当前页面到站点根」的相对前缀（框架注入 data.rel，尾带斜杠；根路径为 ""），
 * 浏览器按当前文档 URL 解析，任意部署前缀/页面深度/客户端换树后均天然正确。
 */
export function langPath(lang: Lang, path: string, rel = ""): string {
  return `${rel}${lang}${path === "/" ? "" : path}`;
}
