/**
 * Bun.build 的 .svelte 编译插件：client/server 双模式。
 * - client：generate:'client'，dev 时带运行时诊断；组件 CSS 收集进 css 集合（构建期聚合为 svelte.css）
 * - server：generate:'server'，产出可被 svelte/server render() 的组件
 * lang="ts" 由 Svelte 5 编译器原生剥类型，无需额外预处理。
 */
import { readFileSync } from "node:fs";
import { compile } from "svelte/compiler";
import type { BunPlugin } from "bun";

export interface SveltePluginOptions {
  mode: "client" | "server";
  /** development 编译（保留运行时诊断信息） */
  dev: boolean;
  /** client 模式下收集组件 CSS（svelte 5 compile 返回的 css.code） */
  css?: Set<string>;
}

export function sveltePlugin(opts: SveltePluginOptions): BunPlugin {
  return {
    name: `svelte-bun-compile-${opts.mode}`,
    setup(build) {
      build.onLoad({ filter: /\.svelte$/ }, (args) => {
        const source = readFileSync(args.path, "utf8");
        const result = compile(source, {
          filename: args.path,
          generate: opts.mode,
          dev: opts.dev,
          css: "external",
        });
        for (const warning of result.warnings) {
          console.warn(`[svelte] ${args.path}: ${warning.message}`);
        }
        if (opts.mode === "client" && opts.css && result.css?.code) {
          opts.css.add(result.css.code);
        }
        return { contents: result.js.code, loader: "js" };
      });
    },
  };
}
