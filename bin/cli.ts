/**
 * svelte-bun CLI：dev / build / serve / compile。
 * 在应用根（含 src/routes 路由目录）运行；框架库位置由本文件位置推导
 * （bin/ 的上级即库根），应用产物统一落在 cwd 的 bin/ 下。
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const libRoot = path.resolve(import.meta.dir, "..");
const cmd = process.argv[2];

function toPosix(p: string): string {
  return p.split(path.sep).join("/");
}

/**
 * 解析 compile 的 --target：缺省返回 undefined（编译当前平台）。
 * 接受简名（linux|windows|darwin，arch 缺省 x64，支持 -arm64/-musl 后缀）
 * 或 Bun 原生名（bun-linux-x64 等）直接透传。
 */
function resolveCompileTarget(argv: string[]): string | undefined {
  const flagIdx = argv.indexOf("--target");
  const raw =
    argv.find((a) => a.startsWith("--target="))?.slice(9) ?? (flagIdx !== -1 ? argv[flagIdx + 1] : undefined);
  if (!raw) return undefined;
  const t = raw.toLowerCase();
  if (t.startsWith("bun-")) return t;
  const [os = "", ...rest] = t.split("-");
  const arch = rest.join("-") || "x64";
  if (!["linux", "windows", "darwin"].includes(os)) {
    console.error(
      `svelte-bun: 不支持的目标 "${raw}"（可用：linux|windows|darwin[-x64|arm64[-musl]] 或 bun-<os>-<arch>）`,
    );
    process.exit(1);
  }
  return `bun-${os}-${arch}`;
}

async function load(entry: string): Promise<any> {
  return await import(pathToFileURL(path.join(libRoot, entry)).href);
}

switch (cmd) {
  case "dev":
    // 强制 development：svelte dev 编译与 minify 分流都依赖 NODE_ENV，外部残留值
    // （如会话环境里的 production）会让 dev 产物静默退化为压缩生产变体
    process.env.NODE_ENV = "development";
    await load("src/dev.ts").then((m) => m.dev());
    break;

  case "build":
    process.env.NODE_ENV = "production";
    await load("src/build.ts").then((m) => m.buildAll());
    break;

  case "__build": {
    // 内部命令：dev.ts 以子进程方式调用（构建与运行时隔离）。
    // 原因：同进程先跑 Bun.build 会污染运行时 import() 对产物的模块形态
    // （svelte 组件 default 退化为字符串），子进程构建可彻底规避。
    const outIdx = process.argv.indexOf("--outDir");
    const outDir = outIdx !== -1 && process.argv[outIdx + 1] ? process.argv[outIdx + 1] : "dist";
    process.env.NODE_ENV = "development";
    await load("src/build.ts").then((m) => m.buildAll({ outDir }));
    break;
  }

  case "serve":
    await load("src/serve-entry.ts").then((m) => m.main());
    break;

  case "compile": {
    // 单文件编译：临时入口静态 import 应用 dist 装载清单（产物字节随之嵌入）
    // 并注入 serve-entry.main 与 server bundle 的 createServer；bundler 无法静态
    // 分析变量式动态 import，故注入。--target 支持交叉编译（Bun 1.2+ 内建），
    // 产物字节为纯 JS 嵌入，跨平台无关。
    const compileTarget = resolveCompileTarget(process.argv.slice(3));
    const appRoot = process.cwd();
    const entryFile = path.join(appRoot, ".sb-compile-entry.mts");
    const embedPath = path.join(appRoot, "dist", "embed-assets.ts");
    if (!existsSync(embedPath)) {
      console.error("svelte-bun: 未找到 dist/embed-assets.ts，请先执行 svelte-bun build");
      process.exit(1);
    }
    const rel = (p: string) => {
      const r = toPosix(path.relative(appRoot, p));
      return r.startsWith(".") ? r : `./${r}`;
    };
    await writeFile(
      entryFile,
      [
        `import { embed } from ${JSON.stringify("./dist/embed-assets.ts")};`,
        `import { createServer } from ${JSON.stringify(rel(path.join(appRoot, "dist/server/server.js")))};`,
        `import { main } from ${JSON.stringify(rel(path.join(libRoot, "src/serve-entry.ts")))};`,
        `await main({ embed, createServer });`,
        "",
      ].join("\n"),
    );
    // bun 的 spawnSync 退出码在 status 字段（exitCode 恒 undefined）
    // 产物统一命名 app（windows target 由 Bun 自动补 .exe → app.exe），落 bin/
    // 子目录：裸名产物落应用根会与 src/ 源码目录撞名（move 产物时 EPERM）
    const isWindowsTarget = compileTarget
      ? compileTarget.startsWith("bun-windows")
      : process.platform === "win32";
    const outfile = "bin/app";
    const buildArgs = ["build", "--compile", entryFile, "--outfile", outfile];
    if (compileTarget) buildArgs.push("--target", compileTarget);
    let code = 0;
    try {
      const res = spawnSync(process.execPath, buildArgs, {
        stdio: "inherit",
        cwd: appRoot,
      });
      code = res.status ?? 1;
    } finally {
      await rm(entryFile, { force: true });
    }
    if (code !== 0) process.exit(code);
    console.log(
      `svelte-bun: 编译完成 → ${compileTarget ?? "当前平台"} 产物 ./bin/${isWindowsTarget ? "app.exe" : "app"}`,
    );
    break;
  }

  default:
    console.error(
      "用法：svelte-bun <dev|build|serve|compile>（在应用根目录运行）\n" +
        "  compile [--target=linux|windows|darwin[-x64|arm64[-musl]] | bun-<os>-<arch>]",
    );
    process.exit(cmd ? 1 : 0);
}
