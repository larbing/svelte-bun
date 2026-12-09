<script lang="ts">
  /** 站点骨架脚：三列链接（框架 / 能力演示 / 关于），外链与站内链接混排 */
  import { langPath, t, type Lang } from "../i18n";
  import { FOOTER_COLUMNS, GITHUB_URL } from "../site-data";

  let { lang, rel = "" }: { lang: Lang; rel?: string } = $props();
</script>

<footer>
  <div class="cols">
    {#each FOOTER_COLUMNS as col}
      <div>
        <div class="col-title">{t(lang, col.title)}</div>
        <ul>
          {#each col.links as link}
            <li>
              {#if link.href.startsWith("http")}
                <a href={link.href} target="_blank" rel="noreferrer">{t(lang, link.label)}</a>
              {:else if link.href.startsWith("/api")}
                <!-- API 路由不在 [lang] 段下：仅相对回根，不加语言段 -->
                <a href={`${rel}${link.href.slice(1)}`}>{t(lang, link.label)}</a>
              {:else}
                <a href={langPath(lang, link.href, rel)}>{t(lang, link.label)}</a>
              {/if}
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </div>
  <div class="baseline">
    <div class="baseline-inner">
      <span>svelte-bun — {t(lang, { zh: "纯 Bun 实现的 SvelteKit 子集", en: "a SvelteKit subset built on pure Bun" })}</span>
      <a href={GITHUB_URL} target="_blank" rel="noreferrer">github.com/larbing/svelte-bun</a>
    </div>
  </div>
</footer>

<style>
  footer {
    border-top: 1px solid var(--line-soft);
  }
  .cols {
    max-width: var(--max-wide);
    margin: 0 auto;
    padding: 56px 24px;
    display: grid;
    gap: 40px;
    grid-template-columns: 1fr;
  }
  @media (min-width: 640px) {
    .cols {
      grid-template-columns: repeat(3, 1fr);
    }
  }
  .col-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-strong);
  }
  ul {
    list-style: none;
    margin: 16px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-size: 14px;
    color: var(--muted);
  }
  ul a {
    color: inherit;
    text-decoration: none;
    transition: color 0.15s;
  }
  ul a:hover {
    color: var(--text-strong);
  }
  .baseline {
    border-top: 1px solid var(--line-soft);
  }
  .baseline-inner {
    max-width: var(--max-wide);
    margin: 0 auto;
    padding: 20px 24px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 12px;
    color: var(--muted-dim);
  }
  .baseline a {
    color: inherit;
    text-decoration: none;
    transition: color 0.15s;
  }
  .baseline a:hover {
    color: var(--muted-strong);
  }
</style>
