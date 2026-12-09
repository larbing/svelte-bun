<script lang="ts">
  /** 演示索引：三个活演示卡片（counter / guestbook / load） */
  import type { PageProps } from "@sveltebun/types";
  import type { Bi, Lang } from "../../../lib/i18n";
  import { t } from "../../../lib/i18n";
  import { DEMOS } from "../../../lib/site-data";

  let { data }: PageProps = $props();

  const lang = $derived(data.lang as Lang);
  const rel = $derived((data.rel as string) ?? "");

  const HEADING: Bi = { zh: "Live Demos", en: "Live Demos" };
  const INTRO: Bi = {
    zh: "每个交互都跑在框架的真实链路上：hydration、form actions、universal load。",
    en: "Every interaction runs the framework's real pipelines: hydration, form actions, universal load.",
  };
</script>

<svelte:head>
  <title>{t(lang, HEADING)} · svelte-bun</title>
</svelte:head>

<div class="demos">
  <h1>{t(lang, HEADING)}</h1>
  <p class="intro">{t(lang, INTRO)}</p>

  <div class="cards">
    {#each DEMOS as demo}
      <a class="demo-card" href={`${rel}${lang}/demos/${demo.name}`}>
        <div class="demo-title">{t(lang, demo.title)}</div>
        <div class="demo-desc">{t(lang, demo.desc)}</div>
        <div class="demo-meta">/demos/{demo.name}</div>
      </a>
    {/each}
  </div>
</div>

<style>
  .demos {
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
  .cards {
    margin-top: 40px;
    display: grid;
    gap: 16px;
    grid-template-columns: 1fr;
  }
  @media (min-width: 640px) {
    .cards {
      grid-template-columns: repeat(3, 1fr);
    }
  }
  .demo-card {
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 20px;
    text-decoration: none;
    transition: border-color 0.15s;
  }
  .demo-card:hover {
    border-color: var(--muted);
  }
  .demo-title {
    font-weight: 600;
    color: var(--text-strong);
  }
  .demo-desc {
    margin-top: 8px;
    font-size: 14px;
    line-height: 1.65;
    color: var(--muted);
  }
  .demo-meta {
    margin-top: 12px;
    font-family: var(--mono);
    font-size: 12px;
    color: var(--muted-dim);
  }
</style>
