<script lang="ts">
  /** 博客详情：双语正文 + meta 行（notFound 哨兵在 server load 演示 404 边界） */
  import type { PageProps } from "@sveltebun/types";
  import type { Bi, Lang } from "../../../../lib/i18n";
  import { t } from "../../../../lib/i18n";
  import type { Post } from "../../../../lib/blog-data";

  let { data }: PageProps = $props();

  const lang = $derived(data.lang as Lang);
  const rel = $derived((data.rel as string) ?? "");
  const post = $derived(data.post as Post);

  const BACK: Bi = { zh: "← 全部文章", en: "← All Posts" };
  const RENDER_NOTE: Bi = { zh: "服务端渲染", en: "server-rendered" };
</script>

<svelte:head>
  <title>{t(lang, post.title)} · {t(lang, { zh: "博客", en: "Blog" })} · svelte-bun</title>
</svelte:head>

<article class="post">
  <a class="back" href={`${rel}${lang}/blog`}>{t(lang, BACK)}</a>
  <h1>{t(lang, post.title)}</h1>
  <p class="meta">/blog/{post.slug} · {post.date} · {t(lang, RENDER_NOTE)}</p>

  <div class="body">
    {#each post.content as paragraph, i}
      <p>{t(lang, paragraph)}</p>
    {/each}
  </div>
</article>

<style>
  .post {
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
  .meta {
    margin: 8px 0 0;
    font-family: var(--mono);
    font-size: 12px;
    color: var(--muted-dim);
  }
  .body {
    margin-top: 32px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .body p {
    margin: 0;
    line-height: 1.75;
    color: var(--text-soft);
  }
</style>
