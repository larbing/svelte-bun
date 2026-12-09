<script lang="ts">
  /** 文档落地页：快速开始代码窗 + 主题目录卡片 */
  import type { PageProps } from "@sveltebun/types";
  import type { Bi, Lang } from "../../../lib/i18n";
  import { t } from "../../../lib/i18n";
  import { DOC_TOPICS } from "../../../lib/docs-data";
  import CodeWindow from "../../../lib/components/CodeWindow.svelte";

  let { data }: PageProps = $props();

  const lang = $derived(data.lang as Lang);
  const rel = $derived((data.rel as string) ?? "");

  const HEADING: Bi = { zh: "文档", en: "Documentation" };
  const INTRO: Bi = {
    zh: "svelte-bun 的全部约定都能在一屏内读完 —— 从快速开始到 v0.1 边界。",
    en: "Every svelte-bun convention fits in one screen — from getting started to v0.1 limits.",
  };
  const QUICKSTART_TITLE: Bi = { zh: "三步启动", en: "Three Commands" };

  const QUICKSTART = `git clone https://github.com/larbing/svelte-bun
cd svelte-bun/examples/svelte-bun-app
bun install
bun run dev`;
</script>

<svelte:head>
  <title>{t(lang, HEADING)} · svelte-bun</title>
</svelte:head>

<div class="docs">
  <h1>{t(lang, HEADING)}</h1>
  <p class="intro">{t(lang, INTRO)}</p>

  <div class="quickstart">
    <div class="label">{t(lang, QUICKSTART_TITLE)}</div>
    <CodeWindow title="Terminal" content={QUICKSTART} />
  </div>

  <div class="topics">
    {#each DOC_TOPICS as doc}
      <a class="topic-card" href={`${rel}${lang}/docs/${doc.topic}`}>
        <div class="topic-title">{t(lang, doc.title)}</div>
        <div class="topic-desc">{t(lang, doc.description)}</div>
      </a>
    {/each}
  </div>
</div>

<style>
  .docs {
    max-width: var(--max-narrow);
    margin: 0 auto;
    padding: 56px 24px;
  }
  h1 {
    margin: 0;
    font-size: 30px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--text-strong);
  }
  .intro {
    margin: 12px 0 0;
    line-height: 1.7;
    color: var(--muted-strong);
  }
  .quickstart {
    margin-top: 40px;
  }
  .label {
    margin-bottom: 8px;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--muted-dim);
  }
  .topics {
    margin-top: 48px;
    display: grid;
    gap: 16px;
    grid-template-columns: 1fr;
  }
  @media (min-width: 640px) {
    .topics {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  .topic-card {
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 20px;
    text-decoration: none;
    transition: border-color 0.15s;
  }
  .topic-card:hover {
    border-color: var(--muted);
  }
  .topic-title {
    font-weight: 600;
    color: var(--text-strong);
  }
  .topic-desc {
    margin-top: 8px;
    font-size: 14px;
    line-height: 1.65;
    color: var(--muted);
  }
</style>
