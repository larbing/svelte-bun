<script lang="ts">
  /** 官网首页：Hero → 特性网格 → 双代码对比 → 演示入口 → 底部 CTA */
  import type { PageProps } from "@sveltebun/types";
  import type { Bi, Lang } from "../../lib/i18n";
  import { t } from "../../lib/i18n";
  import { DEMOS } from "../../lib/site-data";
  import CodeWindow from "../../lib/components/CodeWindow.svelte";
  import FeatureGrid from "../../lib/components/FeatureGrid.svelte";
  import Hero from "../../lib/components/Hero.svelte";

  let { data }: PageProps = $props();

  const lang = $derived(data.lang as Lang);
  const rel = $derived((data.rel as string) ?? "");

  const COMPARE_HEADING: Bi = {
    zh: "服务端与客户端，同一套约定",
    en: "Server and Client, one convention",
  };
  const COMPARE_SERVER: Bi = {
    zh: "load 链在服务器执行：直接读数据源，结果 JSON 注入 HTML，组件在同构链上渲染首屏。",
    en: "The load chain runs on the server: read data sources directly, ship the result as JSON, render the first paint from the same components.",
  };
  const COMPARE_CLIENT: Bi = {
    zh: "同一份组件在浏览器 hydrate：$state 接管交互，后续导航走 JSON 通道换树。",
    en: "The same components hydrate in the browser: $state takes over interaction, later navigations swap the tree over the JSON channel.",
  };

  const SERVER_SNIPPET = `// src/routes/[lang]/blog/+page.server.ts — server load
import { getPosts } from "../../../lib/blog-data";

export async function load() {
  const posts = getPosts(); // 服务端直接读数据源
  return { posts };         // JSON 注入，props 下发
}`;

  // 注：片段里不写字面 script 闭合标签（会提前终止 Svelte 的 script 块）
  const CLIENT_SNIPPET = `// +page.svelte（节选）
let { data, form, params }: PageProps = $props();
let count = $state(data.initial ?? 0);

<button onclick={() => count++}>{count}</button>`;

  const DEMO_HEADING: Bi = { zh: "别只读文档，上手戳", en: "Don't just read — poke it" };
  const DEMO_SUB: Bi = {
    zh: "三个真实运行的演示：交互全部走框架的真实链路，不是截图。",
    en: "Three live demos — every interaction runs the framework's real pipelines, not screenshots.",
  };
  const CTA_HEADING: Bi = {
    zh: "准备好用 Bun 写全栈 Svelte 了吗？",
    en: "Ready to write full-stack Svelte on Bun?",
  };
  const CTA_BUTTON: Bi = { zh: "阅读文档", en: "Read the Docs" };
</script>

<svelte:head>
  <title>svelte-bun — {t(lang, { zh: "Bun 全栈框架", en: "The Bun framework" })}</title>
  <meta
    name="description"
    content={t(lang, {
      zh: "纯 Bun 实现的 SvelteKit 子集：文件路由、SSR hydration、Load 函数、Form Actions。",
      en: "A SvelteKit subset on pure Bun: file routing, SSR hydration, load functions, form actions.",
    })}
  />
</svelte:head>

<Hero {lang} />

<FeatureGrid {lang} />

<section class="section-line">
  <div class="compare">
    <h2>{t(lang, COMPARE_HEADING)}</h2>
    <div class="compare-grid">
      <div>
        <CodeWindow title="+page.server.ts — server load" content={SERVER_SNIPPET} />
        <p class="note">{t(lang, COMPARE_SERVER)}</p>
      </div>
      <div>
        <CodeWindow title="+page.svelte — $state" content={CLIENT_SNIPPET} />
        <p class="note">{t(lang, COMPARE_CLIENT)}</p>
      </div>
    </div>
  </div>
</section>

<section class="section-line">
  <div class="demo-entry">
    <h2>{t(lang, DEMO_HEADING)}</h2>
    <p>{t(lang, DEMO_SUB)}</p>
    <div class="demo-links">
      {#each DEMOS as demo}
        <a href={`${rel}${lang}/demos/${demo.name}`}>{t(lang, demo.title)}</a>
      {/each}
    </div>
  </div>
</section>

<section class="section-line">
  <div class="cta">
    <h2 class="text-hero-gradient">{t(lang, CTA_HEADING)}</h2>
    <a class="cta-button" href={`${rel}${lang}/docs`}>{t(lang, CTA_BUTTON)}</a>
  </div>
</section>

<style>
  .section-line {
    border-top: 1px solid var(--line-soft);
  }
  .compare {
    max-width: var(--max-wide);
    margin: 0 auto;
    padding: 96px 24px;
  }
  .compare h2,
  .demo-entry h2,
  .cta h2 {
    margin: 0;
    text-align: center;
    font-size: 30px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--text-strong);
  }
  .compare-grid {
    margin-top: 48px;
    display: grid;
    gap: 24px;
    grid-template-columns: 1fr;
  }
  @media (min-width: 1024px) {
    .compare-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  .note {
    margin: 12px 0 0;
    font-size: 14px;
    line-height: 1.7;
    color: var(--muted);
  }
  .demo-entry {
    max-width: var(--max-narrow);
    margin: 0 auto;
    padding: 96px 24px;
    text-align: center;
  }
  .demo-entry p {
    margin: 12px 0 0;
    color: var(--muted-strong);
  }
  .demo-links {
    margin-top: 32px;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
  }
  .demo-links a {
    border: 1px solid var(--line);
    border-radius: 999px;
    padding: 8px 20px;
    font-size: 14px;
    color: var(--text-soft);
    text-decoration: none;
    transition:
      color 0.15s,
      border-color 0.15s;
  }
  .demo-links a:hover {
    color: var(--text-strong);
    border-color: var(--muted-strong);
  }
  .cta {
    max-width: var(--max-narrow);
    margin: 0 auto;
    padding: 80px 24px;
    text-align: center;
  }
  .cta-button {
    display: inline-block;
    margin-top: 32px;
    border-radius: 999px;
    background: #fff;
    color: #000;
    padding: 10px 24px;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
    transition: background 0.15s;
  }
  .cta-button:hover {
    background: var(--hover-light);
  }
</style>
