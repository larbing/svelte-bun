/**
 * svelte 双实例去重插件（对齐 next-bun 的 react 去重思路）：
 * 框架与应用各自安装 svelte 会产生两个 internal 实例（SSR 渲染上下文不共享 → 渲染错乱），
 * 用 onResolve 把所有 svelte 系导入统一重定向到应用 node_modules 的单一副本。
 * svelte 包的导入不依赖 export conditions：client/server 两种 bundle 模式下显式映射到
 * src/index-client.js / src/index-server.js，其余 "svelte/<path>" 直映射 src/<path>(/index.js|.js)。
 */
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import type { BunPlugin } from "bun";

export function dedupeSvelte(appRoot: string, mode: "client" | "server"): BunPlugin {
  // 优先应用 node_modules，其次框架自身的（应用未装 svelte 时的兜底）
  const candidates = [
    path.join(appRoot, "node_modules", "svelte"),
    path.join(import.meta.dir, "..", "..", "node_modules", "svelte"),
  ].filter((p) => existsSync(p));
  const svelteDir = candidates[0];
  if (!svelteDir) {
    throw new Error("svelte-bun: 未找到 svelte 包（应用与框架 node_modules 均无）");
  }

  const resolve = (spec: string): string => {
    if (spec === "svelte") {
      return path.join(svelteDir, mode === "client" ? "src/index-client.js" : "src/index-server.js");
    }
    const rest = spec.slice("svelte/".length);
    const direct = path.join(svelteDir, "src", ...rest.split("/"));
    if (existsSync(direct) && statSync(direct).isFile()) return direct;
    if (existsSync(`${direct}.js`)) return `${direct}.js`;
    const index = path.join(direct, "index.js");
    if (existsSync(index)) return index;
    throw new Error(`svelte-bun: 无法解析 svelte 导入 "${spec}"（${direct}）`);
  };

  return {
    name: `svelte-bun-dedupe-${mode}`,
    setup(build) {
      build.onResolve({ filter: /^svelte(\/.*)?$/ }, (args) => ({
        path: resolve(args.path),
        namespace: "file",
      }));
    },
  };
}

