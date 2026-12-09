<script lang="ts">
  /** 活演示 ①：$state rune —— SSR 输出初值，hydration 后接管交互 */
  import type { PageProps } from "@sveltebun/types";
  import type { Bi, Lang } from "../../../../lib/i18n";
  import { t } from "../../../../lib/i18n";

  let { data }: PageProps = $props();

  const lang = $derived(data.lang as Lang);

  let count = $state(Number(data.initial) || 0);

  const HEADING: Bi = { zh: "计数器", en: "Counter" };
  const NOTE: Bi = {
    zh: "这份 HTML 已由服务端渲染出初值；hydration 之后点击按钮由浏览器接管。",
    en: "The HTML already carries the server-rendered value; after hydration, clicks are handled by the browser.",
  };
  const HINT: Bi = {
    zh: "点一下 inc：若数字变化，说明 hydrate 成功、$state 生效。",
    en: "Click inc: if the number changes, hydration and $state are working.",
  };
  const INC: Bi = { zh: "加一", en: "inc" };
  const DEC: Bi = { zh: "减一", en: "dec" };
  const RESET: Bi = { zh: "归零", en: "reset" };
</script>

<svelte:head>
  <title>{t(lang, HEADING)} · svelte-bun</title>
</svelte:head>

<div class="demo">
  <h1>{t(lang, HEADING)}</h1>
  <p class="intro">{t(lang, NOTE)}</p>

  <div class="stage" data-testid="stage">
    <span class="count" data-testid="count">{count}</span>
    <div class="controls">
      <button type="button" data-testid="dec" onclick={() => count--}>{t(lang, DEC)}</button>
      <button type="button" data-testid="inc" onclick={() => count++}>{t(lang, INC)}</button>
      <button type="button" data-testid="reset" onclick={() => (count = 0)}>{t(lang, RESET)}</button>
    </div>
  </div>

  <p class="hint">{t(lang, HINT)}</p>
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
    gap: 20px;
  }
  .count {
    font-family: var(--mono);
    font-size: 56px;
    font-weight: 700;
    color: var(--text-strong);
    font-variant-numeric: tabular-nums;
  }
  .controls {
    display: flex;
    gap: 12px;
  }
  button {
    border: 1px solid var(--line);
    border-radius: 999px;
    background: transparent;
    color: var(--text-soft);
    font-size: 14px;
    font-weight: 500;
    padding: 8px 20px;
    cursor: pointer;
    transition:
      color 0.15s,
      border-color 0.15s;
  }
  button:hover {
    color: var(--text-strong);
    border-color: var(--muted-strong);
  }
  .hint {
    margin: 16px 0 0;
    font-size: 13px;
    color: var(--muted);
  }
</style>
