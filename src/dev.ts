/**
 * dev：.sb-build 产物 + fs.watch 递归监视（防抖全量重建）+ SSE /__sb/live 热刷新。
 * 重建（cli __build 子进程）成功后以 ?v=<buildId> 缓存击穿重新加载 server bundle
 * 并替换请求处理器；构建失败保留旧处理器继续服务；SSE 收到 reload 消息的浏览器整页刷新。
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ServeFile, ServerHandler } from "./runtime/app-server";
import type { Manifest } from "./types";

export async function dev(): Promise<void> {
  const appRoot = process.cwd();
  const libRoot = path.resolve(import.meta.dir, "..");
  const outDirRel = ".sb-build";
  const outDir = path.join(appRoot, outDirRel);
  const clientDir = path.join(outDir, "client");

  let rebuilding = false;
  let rerunQueued = false;
  const clients = new Set<ReadableStreamDefaultController<Uint8Array>>();
  const encoder = new TextEncoder();

  let appHandler: ServerHandler | null = null;
  let buildId = "";

  const serveFile: ServeFile = (rel) => {
    const abs = path.resolve(clientDir, rel);
    if (abs !== clientDir && !abs.startsWith(clientDir + path.sep)) return undefined;
    if (!fs.existsSync(abs)) return undefined;
    return new Response(Bun.file(abs));
  };

  const broadcast = () => {
    for (const c of clients) {
      try {
        c.enqueue(encoder.encode("data: reload\n\n"));
      } catch {
        clients.delete(c);
      }
    }
  };

  const rebuild = async (): Promise<void> => {
    if (rebuilding) {
      rerunQueued = true;
      return;
    }
    rebuilding = true;
    try {
      // 构建放子进程（cli __build）：隔离 Bun.build 对同进程运行时 import() 的
      // 模块形态污染（svelte 组件 default 退化为字符串），构建崩溃也不连坐 dev 服。
      const res = spawnSync(process.execPath, [path.join(libRoot, "bin", "cli.ts"), "__build", "--outDir", outDirRel], {
        cwd: appRoot,
        stdio: "inherit",
      });
      if ((res.status ?? 1) !== 0) {
        console.error("[svelte-bun dev] 重建失败（保留旧产物继续服务）");
        return;
      }
      const manifest = JSON.parse(await Bun.file(path.join(outDir, "manifest.json")).text()) as Manifest;
      buildId = manifest.buildId;
      // Bun 运行时对 file URL 的 ESM 缓存忽略查询参数（?v= 击穿无效），
      // 改用唯一文件名加载：buildId 每次构建必新，URL 必然缓存 miss
      const versioned = path.join(outDir, "server", `server-${buildId}.js`);
      await fs.promises.copyFile(path.join(outDir, "server", "server.js"), versioned);
      const mod = await import(pathToFileURL(versioned).href);
      appHandler = (mod.createServer as any)({ dev: true, serveFile }) as ServerHandler;
      broadcast();
      console.log(`[svelte-bun dev] 重建完成（buildId=${buildId}），已通知 ${clients.size} 个客户端刷新`);
    } catch (e) {
      console.error("[svelte-bun dev] 重建失败（保留旧产物继续服务）：", e);
    } finally {
      rebuilding = false;
      if (rerunQueued) {
        rerunQueued = false;
        void rebuild();
      }
    }
  };

  await rebuild();

  const sseResponse = () =>
    new Response(
      new ReadableStream<Uint8Array>({
        start(controller) {
          clients.add(controller);
          controller.enqueue(encoder.encode("retry: 3000\n\n"));
          controller.enqueue(encoder.encode(`data: hello\n\n`));
        },
        cancel(controller) {
          clients.delete(controller);
        },
      }),
      {
        headers: {
          "content-type": "text/event-stream",
          "cache-control": "no-cache",
          connection: "keep-alive",
        },
      },
    );

  const port = process.env.PORT ? Number(process.env.PORT) : 3000;
  const hostname = process.env.HOST || "127.0.0.1";

  Bun.serve({
    port,
    hostname,
    fetch: (req, server) => {
      const url = new URL(req.url);
      if (url.pathname === "/__sb/live" || url.pathname.endsWith("/__sb/live")) {
        // SSE 长连接：禁用该请求的 idle 超时（默认 10s 会掐断安静的流）
        server.timeout(req, 0);
        return sseResponse();
      }
      if (!appHandler) {
        return new Response("svelte-bun dev: 首次构建中，请稍候刷新", { status: 503 });
      }
      return appHandler(req);
    },
  });
  console.log(`[svelte-bun dev] listening on http://${hostname}:${port}（监视 ${appRoot}）`);

  // 文件监视：忽略产物目录与依赖目录，防抖全量重建
  let timer: ReturnType<typeof setTimeout> | null = null;
  const schedule = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => void rebuild(), 80);
  };
  fs.watch(appRoot, { recursive: true }, (_event, filename) => {
    if (!filename) return;
    const f = filename.split(path.sep).join("/");
    if (/node_modules|\.sb-build|(^|\/)dist(\/|$)|(^|\/)bin(\/|$)|\.git(\/|$)/.test(f)) return;
    schedule();
  });
}
