<script lang="ts">
  /** 首页 Hero：公告药丸 + 渐变大标题 + 双 CTA + 安装代码窗（网格背景与光晕） */
  import CodeWindow from "./CodeWindow.svelte";
  import { langPath, t, type Lang } from "../i18n";

  let { lang, rel = "" }: { lang: Lang; rel?: string } = $props();

  const COPY = {
    pill: {
      zh: "svelte-bun v0.1 — 纯 Bun 实现的 SvelteKit 子集",
      en: "svelte-bun v0.1 — a SvelteKit subset, on pure Bun",
    },
    headline: {
      zh: "Web 应用的\nBun 全栈框架",
      en: "The Bun Framework\nfor the Web",
    },
    sub: {
      zh: "文件路由、SSR hydration、Load 函数、Form Actions 与客户端导航 —— Svelte 5 runes 全部构建在 Bun.serve 与 Bun.build 之上，零框架依赖。",
      en: "File routing, SSR hydration, load functions, form actions and client navigation — Svelte 5 runes, all built on Bun.serve and Bun.build with zero framework dependency.",
    },
    primary: { zh: "开始使用", en: "Get Started" },
    secondary: { zh: "Live Demos", en: "Live Demos" },
    installTitle: { zh: "从官方示例模板启动", en: "Start from the official example template" },
  } as const;

  const INSTALL = `git clone https://github.com/larbing/svelte-bun
cd svelte-bun/examples/svelte-bun-app
bun install
bun run dev`;
</script>

<section class="hero">
  <div class="bg-grid mask-fade"></div>
  <div class="bg-glow"></div>

  <div class="inner">
    <a class="pill" href={langPath(lang, "/docs", rel)}>
      {t(lang, COPY.pill)}
      <span aria-hidden="true">→</span>
    </a>

    <h1 class="headline">{t(lang, COPY.headline)}</h1>

    <p class="sub">{t(lang, COPY.sub)}</p>

    <div class="ctas">
      <a class="cta-primary" href={langPath(lang, "/docs", rel)}>{t(lang, COPY.primary)}</a>
      <a class="cta-secondary" href={langPath(lang, "/demos", rel)}>{t(lang, COPY.secondary)}</a>
    </div>

    <div class="install">
      <div class="install-label">{t(lang, COPY.installTitle)}</div>
      <CodeWindow title="Terminal" content={INSTALL} />
    </div>
  </div>
</section>

<style>
  .hero {
    position: relative;
    overflow: hidden;
    border-bottom: 1px solid var(--line-soft);
  }
  .inner {
    position: relative;
    max-width: var(--max-narrow);
    margin: 0 auto;
    padding: 96px 24px 80px;
    text-align: center;
  }
  @media (min-width: 640px) {
    .inner {
      padding-top: 112px;
    }
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: rgb(24 24 27 / 0.6);
    padding: 6px 16px;
    font-size: 12px;
    color: var(--text-soft);
    text-decoration: none;
    transition:
      color 0.15s,
      border-color 0.15s;
  }
  .pill:hover {
    color: var(--text-strong);
    border-color: var(--muted-strong);
  }
  .headline {
    margin: 32px 0 0;
    white-space: pre-line;
    font-size: 44px;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.03em;
  }
  @media (min-width: 640px) {
    .headline {
      font-size: 60px;
    }
  }
  .sub {
    max-width: 640px;
    margin: 24px auto 0;
    text-wrap: balance;
    font-size: 16px;
    line-height: 1.7;
    color: var(--muted-strong);
  }
  @media (min-width: 640px) {
    .sub {
      font-size: 18px;
    }
  }
  .ctas {
    margin-top: 40px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }
  .cta-primary,
  .cta-secondary {
    display: inline-block;
    border-radius: 999px;
    padding: 10px 24px;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
    transition: background 0.15s, border-color 0.15s;
  }
  .cta-primary {
    background: #fff;
    color: #000;
  }
  .cta-primary:hover {
    background: var(--hover-light);
  }
  .cta-secondary {
    border: 1px solid var(--line);
    color: var(--text-soft);
    font-weight: 500;
  }
  .cta-secondary:hover {
    border-color: var(--muted-strong);
  }
  .install {
    margin-top: 56px;
    text-align: left;
  }
  .install-label {
    margin-bottom: 8px;
    text-align: center;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--muted-dim);
  }
  .install :global(.code-window) {
    max-width: 576px;
    margin: 0 auto;
  }
</style>
