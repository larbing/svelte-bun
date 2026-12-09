/**
 * server bundle 虚拟入口生成器：静态 import 全部路由模块构建 registry，
 * 连同 manifest.json（json import 内嵌）与 createServerCore 一起组装出
 * 供 serve-entry / compile 临时入口消费的 createServer(env)。
 */
import path from "node:path";
import type { ScanResult } from "../types";
import { relImport, toPosix } from "./manifest";

export function generateServerEntrySource(opts: {
  /** 生成文件所在目录（outDir/server） */
  genDir: string;
  appRoot: string;
  libRoot: string;
  scan: ScanResult;
}): string {
  const { genDir, appRoot, libRoot, scan } = opts;
  const appServerAbs = path.join(libRoot, "src", "runtime", "app-server.ts");

  const lines: string[] = [
    "// 由 svelte-bun build 自动生成：server bundle 虚拟入口，勿手改。",
    `import { createServerCore } from ${JSON.stringify(relImport(genDir, appServerAbs))};`,
    `import manifest from ${JSON.stringify("../manifest.json")};`,
  ];
  scan.serverModules.forEach((id, i) => {
    lines.push(`import * as m${i} from ${JSON.stringify(relImport(genDir, path.join(appRoot, id)))};`);
  });
  lines.push("", "export const registry = {");
  scan.serverModules.forEach((id, i) => {
    lines.push(`  ${JSON.stringify(id)}: m${i},`);
  });
  lines.push("};", "", "export function createServer(opts) {", "  return createServerCore({", "    ...opts,", "    routes: manifest.routes,", "    manifest,", "    registry,", "  });", "}", "");

  return lines.join("\n");
}

export { toPosix };
