/**
 * serve-entry：磁盘产物（bun cli serve）或 compile 嵌入产物两种形态的统一启动入口。
 * - 磁盘形态：读 dist/manifest.json + 动态 import dist/server/server.js
 * - compile 形态：cli 生成的临时入口传入 { embed, createServer }（字节嵌入 $bunfs）
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ServeFile, ServerHandler } from "./runtime/app-server";
import type { Manifest } from "./types";

export interface Embed {
  manifest: Manifest;
  files?: Record<string, string>;
}

export type CreateServerFn = (env: { dev: boolean; serveFile: ServeFile }) => ServerHandler;

export async function main(opts: { embed?: Embed; createServer?: CreateServerFn } = {}): Promise<void> {
  const appRoot = process.cwd();
  const distDir = path.join(appRoot, "dist");
  const clientDir = path.join(distDir, "client");

  let { embed, createServer } = opts;
  if (!embed) {
    const manifestPath = path.join(distDir, "manifest.json");
    if (!existsSync(manifestPath)) {
      console.error("svelte-bun: 未找到 dist/manifest.json，请先执行 svelte-bun build");
      process.exit(1);
    }
    embed = { manifest: JSON.parse(await Bun.file(manifestPath).text()) as Manifest };
  }
  if (!createServer) {
    const mod = await import(pathToFileURL(path.join(distDir, "server", "server.js")).href);
    createServer = mod.createServer as CreateServerFn;
  }

  // compile 单文件为生产形态（恒非 dev）；磁盘 serve 保留 NODE_ENV 分流
  const dev = !opts.embed && process.env.NODE_ENV !== "production";
  const serveFile: ServeFile = (rel) => {
    if (embed!.files) {
      const p = embed!.files[rel];
      return p ? new Response(Bun.file(p)) : undefined;
    }
    const abs = path.resolve(clientDir, rel);
    if (abs !== clientDir && !abs.startsWith(clientDir + path.sep)) return undefined;
    if (!existsSync(abs)) return undefined;
    return new Response(Bun.file(abs));
  };

  const handler = createServer!({ dev, serveFile });
  const port = process.env.PORT ? Number(process.env.PORT) : 3000;
  const hostname = process.env.HOST || "127.0.0.1";
  Bun.serve({ port, hostname, fetch: handler });
  const base = (process.env.MINIPAGES_BASE_PATH ?? "").replace(/\/+$/, "");
  console.log(`svelte-bun: serving on http://${hostname}:${port}${base}（buildId=${embed!.manifest.buildId}）`);
}
