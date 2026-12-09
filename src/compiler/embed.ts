/**
 * embed-assets.ts 生成器：compile 单文件可执行时，产物字节经 Bun 的
 * `import x from "./file" with { type: "file" }` 静态嵌入 $bunfs。
 * 生成两段：manifest.json 的 import + dist/client 下全部产物的 file import，
 * 汇总导出 `embed = { manifest, files }` 供 serve-entry 消费。
 */
import { readdirSync } from "node:fs";
import path from "node:path";
import type { Manifest } from "../types";

function toPosix(p: string): string {
  return p.split(path.sep).join("/");
}

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const child = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(child));
    else out.push(child);
  }
  return out;
}

/**
 * 在 outDir 根生成 embed-assets.ts。
 * files 键为相对 dist/client 的 posix 路径（与运行时 serveFile(rel) 的 rel 一致）。
 */
export async function generateEmbed(outDir: string, manifest: Manifest): Promise<string> {
  const clientDir = path.join(outDir, "client");
  const files = walkFiles(clientDir).map((abs) => toPosix(path.relative(clientDir, abs)));
  files.sort();

  const lines: string[] = [
    "// 由 svelte-bun build 自动生成：compile 单文件时静态嵌入全部产物字节，勿手改。",
    `import manifest from ${JSON.stringify("./manifest.json")};`,
  ];
  files.forEach((rel, i) => {
    lines.push(`import _f${i} from ${JSON.stringify(`./client/${rel}`)} with { type: "file" };`);
  });
  lines.push("", "export const embed = {", "  manifest,", "  files: {");
  files.forEach((rel, i) => {
    lines.push(`    ${JSON.stringify(rel)}: _f${i},`);
  });
  lines.push("  },", "};", "");

  const embedPath = path.join(outDir, "embed-assets.ts");
  await Bun.write(embedPath, lines.join("\n"));
  void manifest;
  return embedPath;
}
