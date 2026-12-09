<script lang="ts">
  /** 首页特性网格：8 卡（数据来自 site-data，双语取值） */
  import { t, type Bi, type Lang } from "../i18n";
  import { FEATURES } from "../site-data";

  let { lang }: { lang: Lang } = $props();

  const HEADING: Bi = {
    zh: "一个目录约定，全家桶能力",
    en: "One directory convention, a full toolkit",
  };
  const SUB: Bi = {
    zh: "不需要配置文件 —— 文件名就是 API，能力随目录展开。",
    en: "No config file needed — file names are the API, capabilities unfold with directories.",
  };
</script>

<section class="grid-section">
  <h2>{t(lang, HEADING)}</h2>
  <p class="sub">{t(lang, SUB)}</p>
  <div class="grid">
    {#each FEATURES as f}
      <div class="card">
        <div class="card-title">{t(lang, f.title)}</div>
        <div class="card-desc">{t(lang, f.desc)}</div>
      </div>
    {/each}
  </div>
</section>

<style>
  .grid-section {
    max-width: var(--max-wide);
    margin: 0 auto;
    padding: 96px 24px;
  }
  h2 {
    margin: 0;
    text-align: center;
    font-size: 30px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--text-strong);
  }
  .sub {
    margin: 12px 0 0;
    text-align: center;
    color: var(--muted-strong);
  }
  .grid {
    margin-top: 48px;
    display: grid;
    gap: 16px;
    grid-template-columns: 1fr;
  }
  @media (min-width: 640px) {
    .grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  @media (min-width: 1024px) {
    .grid {
      grid-template-columns: repeat(4, 1fr);
    }
  }
  .card {
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--panel-soft);
    padding: 20px;
    transition: border-color 0.15s;
  }
  .card:hover {
    border-color: var(--muted);
  }
  .card-title {
    font-weight: 600;
    color: var(--text-strong);
  }
  .card-desc {
    margin-top: 8px;
    font-size: 14px;
    line-height: 1.65;
    color: var(--muted);
  }
</style>
