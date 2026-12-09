<script lang="ts">
  /** 文档内容页（数据驱动）：load 已注入 doc；尾部给出下一篇入口 */
  import type { PageProps } from "@sveltebun/types";
  import type { Bi, Lang } from "../../../../lib/i18n";
  import { t } from "../../../../lib/i18n";
  import { DOC_TOPICS, type DocTopic } from "../../../../lib/docs-data";
  import CodeWindow from "../../../../lib/components/CodeWindow.svelte";

  let { data, params }: PageProps = $props();

  const lang = $derived(data.lang as Lang);
  const rel = $derived((data.rel as string) ?? "");
  const doc = $derived(data.doc as DocTopic);

  const NEXT = $derived.by(() => {
    const index = DOC_TOPICS.findIndex((d) => d.topic === doc.topic);
    return DOC_TOPICS[(index + 1) % DOC_TOPICS.length] ?? DOC_TOPICS[0];
  });

  const BACK: Bi = { zh: "← 全部文档", en: "← All Docs" };
  const NEXT_LABEL: Bi = { zh: "下一篇", en: "Next" };
</script>

<svelte:head>
  <title>{t(lang, doc.title)} · {t(lang, { zh: "文档", en: "Docs" })} · svelte-bun</title>
</svelte:head>

<div class="doc">
  <a class="back" href={`${rel}${lang}/docs`}>{t(lang, BACK)}</a>
  <h1>{t(lang, doc.title)}</h1>
  <p class="intro">{t(lang, doc.description)}</p>

  <div class="sections">
    {#each doc.sections as section}
      <section>
        <h2>{t(lang, section.heading)}</h2>
        {#if section.paragraphs}
          {#each section.paragraphs as p}
            <p>{t(lang, p)}</p>
          {/each}
        {/if}
        {#if section.bullets}
          <ul>
            {#each section.bullets as b}
              <li>{t(lang, b)}</li>
            {/each}
          </ul>
        {/if}
        {#if section.code}
          <CodeWindow title={section.code.title} content={section.code.content} />
        {/if}
      </section>
    {/each}
  </div>

  <div class="next">
    {#if NEXT}
      <a href={`${rel}${lang}/docs/${NEXT.topic}`}>{t(lang, NEXT_LABEL)} → {t(lang, NEXT.title)}</a>
    {/if}
  </div>
</div>

<style>
  .doc {
    max-width: var(--max-doc);
    margin: 0 auto;
    padding: 56px 24px;
  }
  .back {
    font-size: 14px;
    color: var(--muted);
    text-decoration: none;
    transition: color 0.15s;
  }
  .back:hover {
    color: var(--text-strong);
  }
  h1 {
    margin: 16px 0 0;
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
  .sections {
    margin-top: 48px;
    display: flex;
    flex-direction: column;
    gap: 48px;
  }
  section {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: var(--text-strong);
  }
  p {
    margin: 0;
    line-height: 1.7;
    color: var(--muted-strong);
  }
  ul {
    margin: 0;
    padding-left: 24px;
    list-style: disc;
    display: flex;
    flex-direction: column;
    gap: 6px;
    color: var(--muted-strong);
  }
  li {
    line-height: 1.7;
  }
  .next {
    margin-top: 64px;
    border-top: 1px solid var(--line);
    padding-top: 32px;
  }
  .next a {
    font-size: 14px;
    color: var(--muted);
    text-decoration: none;
    transition: color 0.15s;
  }
  .next a:hover {
    color: var(--text-strong);
  }
</style>
