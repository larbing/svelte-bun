<script lang="ts">
  /** 活演示 ③：universal load —— +page.ts 双端执行（SSR 服务端跑 / 客户端导航浏览器跑） */
  import type { PageProps } from "@sveltebun/types";
  import type { Bi, Lang } from "../../../../lib/i18n";
  import { t } from "../../../../lib/i18n";

  let { data }: PageProps = $props();

  const lang = $derived(data.lang as Lang);
  const rel = $derived((data.rel as string) ?? "");

  const HEADING: Bi = { zh: "Universal Load", en: "Universal Load" };
  const NOTE: Bi = {
    zh: "+page.ts 在 SSR 请求时由服务端执行（输出下面的时间戳）；从站内导航过来时由浏览器执行（时间戳来自本机时钟）。两次导航对比即可看出执行端切换。",
    en: "+page.ts runs on the server for SSR requests (the timestamp below); when you arrive via client navigation it runs in the browser (timestamp from your machine). Navigate in and out to watch the execution side switch.",
  };
  const STAMP: Bi = { zh: "load 生成时间", en: "Generated at" };
  const COUNTER_LINK: Bi = { zh: "去 counter 再回来（客户端导航）", en: "Go to counter and back (client navigation)" };
</script>

<svelte:head>
  <title>{t(lang, HEADING)} · svelte-bun</title>
</svelte:head>

<div class="demo">
  <h1>{t(lang, HEADING)}</h1>
  <p class="intro">{t(lang, NOTE)}</p>

  <div class="stage">
    <div class="label">{t(lang, STAMP)}</div>
    <div class="stamp" data-testid="now">{data.now}</div>
    <a class="hop" href={`${rel}${lang}/demos/counter`}>{t(lang, COUNTER_LINK)} →</a>
  </div>
</div>

<style>
  .demo {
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
  .stage {
    margin-top: 40px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--panel-soft);
    padding: 32px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }
  .label {
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--muted-dim);
  }
  .stamp {
    font-family: var(--mono);
    font-size: 18px;
    color: var(--text-strong);
  }
  .hop {
    margin-top: 8px;
    font-size: 14px;
    color: var(--muted-strong);
    text-decoration: none;
    transition: color 0.15s;
  }
  .hop:hover {
    color: var(--text-strong);
  }
</style>
