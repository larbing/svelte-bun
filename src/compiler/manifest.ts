/**
 * 构建期路径助手：公共祖先目录、模块 id → client 产物路径（确定性命名规则）。
 * client bundle 的 naming 固定为 entry '[dir]/[name].[ext]'（root=应用与框架的公共祖先），
 * 因此模块 id ↔ 产物路径可双向确定性推导，无需解析 outputs。
 */
import path from "node:path";

export function toPosix(p: string): string {
  return p.split(path.sep).join("/");
}

export function commonRoot(a: string, b: string): string {
  const as = a.split(path.sep);
  const bs = b.split(path.sep);
  let i = 0;
  while (i < as.length && i < bs.length && as[i]!.toLowerCase() === bs[i]!.toLowerCase()) i++;
  return as.slice(0, i).join(path.sep) || path.parse(a).root;
}

/** 模块 id（相对 fromRoot，带 .ts/.svelte 扩展名）→ 相对 dist/client 的产物 posix 路径 */
export function moduleToClientPath(id: string, fromRoot: string, clientRoot: string): string {
  const abs = path.join(fromRoot, id);
  const rel = toPosix(path.relative(clientRoot, abs));
  return rel.replace(/\.(ts|svelte)$/, ".js");
}

/** 生成 import 说明符（相对 fromDir 的 posix 相对路径，保证以 ./ 或 ../ 开头） */
export function relImport(fromDir: string, toAbs: string): string {
  const rel = toPosix(path.relative(fromDir, toAbs));
  return rel.startsWith(".") ? rel : `./${rel}`;
}
