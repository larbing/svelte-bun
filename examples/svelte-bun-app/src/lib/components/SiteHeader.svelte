<script lang="ts">
  /**
   * 站点骨架头：sticky + 毛玻璃，logo / 导航 / GitHub / 语言切换。
   * 语言切换在客户端用原生 location 替换首段（SSR 渲染时 onclick 不执行）。
   */
  import { langPath, t, type Lang } from "../i18n";
  import { GITHUB_URL, NAV_ITEMS } from "../site-data";

  let { lang, rel = "" }: { lang: Lang; rel?: string } = $props();

  const other = lang === "zh" ? "en" : "zh";

  function switchLang() {
    const target = "/" + other;
    // 段匹配替换：兼容裸路径 /zh 与托管前缀 /apps/xxx/zh 两种形态
    location.assign(location.pathname.replace(/\/(zh|en)(?=\/|$)/, target));
  }
</script>

<header>
  <div class="inner">
    <a class="brand" href={langPath(lang, "/", rel)}>
      <svg viewBox="0 0 24 24" class="mark" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="url(#sb-g)" stroke-width="3.4" />
        <defs>
          <linearGradient id="sb-g" x1="3" y1="4" x2="21" y2="20" gradientUnits="userSpaceOnUse">
            <stop stop-color="#fff" />
            <stop offset="1" stop-color="#8a8a94" />
          </linearGradient>
        </defs>
      </svg>
      <span class="brand-name">svelte-bun</span>
    </a>
    <nav>
      {#each NAV_ITEMS as item}
        <a href={langPath(lang, item.href, rel)}>{t(lang, item.label)}</a>
      {/each}
      <a href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="GitHub" class="gh">
        <svg viewBox="0 0 24 24" class="gh-icon" aria-hidden="true">
          <path
            d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.66.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.67.8.56A10.52 10.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"
          />
        </svg>
      </a>
      <button type="button" class="lang" onclick={switchLang} aria-label="Switch language">
        {other.toUpperCase()}
      </button>
    </nav>
  </div>
</header>

<style>
  header {
    position: sticky;
    top: 0;
    z-index: 50;
    border-bottom: 1px solid var(--line-soft);
    background: rgb(0 0 0 / 0.7);
    backdrop-filter: blur(10px);
  }
  .inner {
    max-width: var(--max-wide);
    margin: 0 auto;
    height: 56px;
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--text-strong);
    text-decoration: none;
  }
  .mark {
    height: 24px;
    width: 24px;
  }
  .brand-name {
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }
  nav {
    display: flex;
    align-items: center;
    gap: 24px;
    font-size: 14px;
    color: var(--muted-strong);
  }
  nav a:not(.gh) {
    color: inherit;
    text-decoration: none;
    transition: color 0.15s;
  }
  nav a:not(.gh):hover {
    color: var(--text-strong);
  }
  .gh {
    color: inherit;
    display: flex;
  }
  .gh:hover {
    color: var(--text-strong);
  }
  .gh-icon {
    height: 20px;
    width: 20px;
    fill: currentColor;
  }
  .lang {
    border: 1px solid var(--line);
    border-radius: 999px;
    background: transparent;
    color: var(--muted-strong);
    font-size: 11px;
    font-weight: 600;
    padding: 4px 10px;
    cursor: pointer;
    transition:
      color 0.15s,
      border-color 0.15s;
  }
  .lang:hover {
    color: var(--text-strong);
    border-color: var(--muted-strong);
  }
  @media (max-width: 640px) {
    nav {
      gap: 16px;
    }
  }
</style>
