/**
 * svelte-bun 生产构建：双 bundle（client browser / server bun）+ manifest + svelte.css
 * + public 拷贝 + embed-assets.ts。产物统一落应用根 dist/：
 *   dist/client/**          浏览器产物（页面/布局 chunk、svelte.css、app.css 产物、public/）
 *   dist/server/server.js   SSR 服务端 bundle（内嵌 routes/manifest/registry）
 *   dist/manifest.json      产物清单
 *   dist/embed-assets.ts    compile 单文件嵌入清单
 */
import { existsSync } from "node:fs";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { dedupeSvelte } from "./compiler/dedupe-svelte";
import { generateEmbed } from "./compiler/embed";
import { commonRoot, moduleToClientPath, relImport, toPosix } from "./compiler/manifest";
import { generateServerEntrySource } from "./compiler/virtual";
import { scanApp } from "./scan";
import { sveltePlugin } from "./svelte-plugin";
import type { Manifest } from "./types";

export interface BuildAllOptions {
  /** 相对应用根，默认 "dist"；dev 用 ".sb-build" */
  outDir?: string;
}

export async function buildAll(opts: BuildAllOptions = {}): Promise<Manifest> {
  const appRoot = process.cwd();
  const libRoot = path.resolve(import.meta.dir, "..");
  const prod = process.env.NODE_ENV === "production";
  const outDirRel = opts.outDir ?? "dist";
  const outDir = path.join(appRoot, outDirRel);
  const clientDir = path.join(outDir, "client");
  const serverDir = path.join(outDir, "server");

  await rm(outDir, { recursive: true, force: true });
  await mkdir(serverDir, { recursive: true });
  const entriesDir = path.join(outDir, "entries");
  await mkdir(entriesDir, { recursive: true });

  const scan = scanApp(appRoot);
  const clientRoot = commonRoot(appRoot, libRoot);
  const buildId = Date.now().toString(36);

  // ---- client 入口 wrapper 方案 ----
  // 同目录下 +page.svelte 与 +page.ts basename 相同，直接作为 entrypoint 会撞输出路径；
  // 在 outDir/entries 下生成唯一名的 re-export 入口（.svelte 重导出 default，.ts 只导 named），
  // 产物路径保持确定性（不含 hash，client 侧 URL 可静态推导）。
  const encodeEntryName = (id: string) => id.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9._-]/g, "_");
  const modules: Record<string, string> = {};
  const wrapperRelDir = toPosix(path.relative(appRoot, entriesDir));
  for (const id of scan.clientEntryModules) {
    const encoded = encodeEntryName(id);
    const target = relImport(entriesDir, path.join(appRoot, id));
    const source = id.endsWith(".svelte")
      ? [`export { default } from ${JSON.stringify(target)};`, `export * from ${JSON.stringify(target)};`]
      : [`export * from ${JSON.stringify(target)};`];
    await writeFile(path.join(entriesDir, encoded + ".ts"), source.join("\n") + "\n");
    modules[id] = moduleToClientPath(wrapperRelDir + "/" + encoded + ".ts", appRoot, clientRoot);
  }

  // ---- manifest 骨架（css 在 client 构建后回填）----
  const entry = moduleToClientPath("src/runtime/client-entry.ts", libRoot, clientRoot);
  const favicon = existsSync(path.join(appRoot, "public", "favicon.svg")) ? "favicon.svg" : undefined;
  const manifest: Manifest = {
    buildId,
    entry,
    modules,
    css: [],
    ...(favicon ? { favicon } : {}),
    routes: scan.routes,
  };

  // ---- client bundle ----
  const cssCollector = new Set<string>();
  const entrypoints = [
    path.join(libRoot, "src", "runtime", "client-entry.ts"),
    ...scan.clientEntryModules.map((id) => path.join(entriesDir, encodeEntryName(id) + ".ts")),
  ];
  const client = await Bun.build({
    entrypoints,
    outdir: clientDir,
    root: clientRoot,
    target: "browser",
    format: "esm",
    splitting: true,
    naming: {
      entry: "[dir]/[name].[ext]",
      chunk: "[dir]/[name]-[hash].[ext]",
      asset: "[dir]/[name].[ext]",
    },
    minify: prod,
    plugins: [
      dedupeSvelte(appRoot, "client"),
      sveltePlugin({ mode: "client", dev: !prod, css: cssCollector }),
    ],
  });
  if (!client.success) {
    for (const log of client.logs) console.error(log);
    throw new Error("svelte-bun: client bundle 构建失败");
  }

  // css 产物收集（app.css 等 .css import 的 asset 产物）
  manifest.css = client.outputs
    .map((o) =>
      path.isAbsolute(o.path)
        ? toPosix(path.relative(clientDir, o.path))
        : toPosix(o.path.replace(/^\.\//, "")),
    )
    .filter((p) => p.endsWith(".css"));

  // svelte 组件样式聚合单文件（head 直连，无 FOUC）
  const svelteCss = [...cssCollector].join("\n");
  if (svelteCss) {
    await writeFile(path.join(clientDir, "svelte.css"), svelteCss);
    manifest.css.push("svelte.css");
  }

  // public/ 静态拷贝（运行时按 public<pathname> 规则命中）
  const publicDir = path.join(appRoot, "public");
  if (existsSync(publicDir)) {
    await cp(publicDir, path.join(clientDir, "public"), { recursive: true });
  }

  // ---- manifest.json 落盘（server bundle 内嵌引用）----
  const manifestPath = path.join(outDir, "manifest.json");
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2));

  // ---- server bundle（虚拟入口）----
  await writeFile(path.join(serverDir, "server.ts"), generateServerEntrySource({ genDir: serverDir, appRoot, libRoot, scan }));
  const server = await Bun.build({
    entrypoints: [path.join(serverDir, "server.ts")],
    outdir: serverDir,
    root: serverDir,
    target: "bun",
    format: "esm",
    naming: { entry: "[name].[ext]" },
    minify: prod,
    plugins: [dedupeSvelte(appRoot, "server"), sveltePlugin({ mode: "server", dev: false })],
  });
  if (!server.success) {
    for (const log of server.logs) console.error(log);
    throw new Error("svelte-bun: server bundle 构建失败");
  }

  // ---- embed 清单（compile 单文件用）----
  await generateEmbed(outDir, manifest);

  const pages = scan.routes.pages.length;
  const handlers = scan.routes.handlers.length;
  const clientFiles = client.outputs.length;
  console.log(
    "svelte-bun: build 完成 -> " +
      outDirRel +
      "/（" +
      pages +
      " 页面 / " +
      handlers +
      " API，client " +
      clientFiles +
      " 产物，buildId=" +
      buildId +
      "）",
  );
  return manifest;
}
