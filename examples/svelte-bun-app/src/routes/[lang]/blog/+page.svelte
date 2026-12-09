<script lang="ts">
  /** 博客列表：双语标题/摘要，slug 进 [slug] 动态段详情页 */
  import type { PageProps } from "@sveltebun/types";
  import type { Bi, Lang } from "../../../lib/i18n";
  import { t } from "../../../lib/i18n";
  import type { Post } from "../../../lib/blog-data";

  let { data }: PageProps = $props();

  const lang = $derived(data.lang as Lang);
  const rel = $derived((data.rel as string) ?? "");
  const posts = $derived(data.posts as Post[]);

  const HEADING: Bi = { zh: "博客", en: "Blog" };
  const INTRO: Bi = {
    zh: "框架核心概念的短文：纯 Bun 构建链、同构渲染与 Form Actions。",
    en: "Short pieces on the framework's core ideas: the pure-Bun build chain, isomorphic rendering and form actions.",
  };
</script>

<svelte:head>
  <title>{t(lang, HEADING)} · svelte-bun</title>
</svelte:head>

<div class="blog">
  <h1>{t(lang, HEADING)}</h1>
  <p class="intro">{t(lang, INTRO)}</p>

  <ul>
    {#each posts as post}
      <li>
        <a class="post-card" href={`${rel}${lang}/blog/${post.slug}`}>
          <div class="post-title">{t(lang, post.title)}</div>
          <div class="post-excerpt">{t(lang, post.excerpt)}</div>
          <div class="post-meta">/blog/{post.slug} · {post.date}</div>
        </a>
      </li>
    {/each}
  </ul>
</div>

<style>
  .blog {
    max-width: var(--max-doc);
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
  ul {
    margin: 40px 0 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .post-card {
    display: block;
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 20px;
    text-decoration: none;
    transition: border-color 0.15s;
  }
  .post-card:hover {
    border-color: var(--muted);
  }
  .post-title {
    font-weight: 500;
    color: var(--text-strong);
  }
  .post-excerpt {
    margin-top: 6px;
    font-size: 14px;
    line-height: 1.65;
    color: var(--muted);
  }
  .post-meta {
    margin-top: 12px;
    font-family: var(--mono);
    font-size: 12px;
    color: var(--muted-dim);
  }
</style>
