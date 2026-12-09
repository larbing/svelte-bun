<script lang="ts">
  /** 活演示 ②：Form Actions —— POST ?/name 服务端执行，form 结果回传；无 JS 也能工作 */
  import type { PageProps } from "@sveltebun/types";
  import type { Bi, Lang } from "../../../../lib/i18n";
  import { t } from "../../../../lib/i18n";

  let { data, form }: PageProps = $props();

  const lang = $derived(data.lang as Lang);
  const messages = $derived((data.messages ?? []) as { text: string; at: string }[]);

  const HEADING: Bi = { zh: "留言板", en: "Guestbook" };
  const NOTE: Bi = {
    zh: "提交走 POST ?/sign：action 在服务端读 formData 并返回结果，页面的 form prop 接收。客户端导航/提交由框架拦截换成 JSON 通道；curl 或无 JS 浏览器也能完整工作。",
    en: "Submitting runs POST ?/sign: the action reads formData on the server and returns a value into the page's form prop. The client entry swaps the page over a JSON channel; curl or JS-less browsers work identically.",
  };
  const LABEL: Bi = { zh: "留言内容", en: "Message" };
  const SUBMIT: Bi = { zh: "签个名", en: "Sign" };
  const REDIRECT: Bi = { zh: "303 redirect 演示", en: "303 redirect demo" };
  const EMPTY: Bi = { zh: "还没有留言 —— 成为第一个。", en: "No messages yet — be the first." };
  const OK_NOTE: Bi = { zh: "已收到", en: "received" };
  const FRESH: Bi = { zh: "条留言（进程内存，重启清空）", en: "messages (in process memory, wiped on restart)" };
</script>

<svelte:head>
  <title>{t(lang, HEADING)} · svelte-bun</title>
</svelte:head>

<div class="demo">
  <h1>{t(lang, HEADING)}</h1>
  <p class="intro">{t(lang, NOTE)}</p>

  {#if form}
    <p class="flash" data-testid="form-ok">
      {t(lang, OK_NOTE)}：{form.count} {t(lang, FRESH)}
    </p>
  {/if}

  <form class="sign" method="POST" action="?/sign">
    <label for="text">{t(lang, LABEL)}</label>
    <div class="row">
      <input id="text" name="text" type="text" required maxlength="200" placeholder="svelte-bun" />
      <button type="submit" data-testid="sign">{t(lang, SUBMIT)}</button>
    </div>
  </form>

  <form class="redirect-demo" method="POST" action="?/goHome">
    <button type="submit" data-testid="go-home">{t(lang, REDIRECT)} →</button>
  </form>

  <ul class="list" data-testid="messages">
    {#each messages as message}
      <li>
        <span class="text">{message.text}</span>
        <span class="at">{message.at}</span>
      </li>
    {:else}
      <li class="empty">{t(lang, EMPTY)}</li>
    {/each}
  </ul>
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
  .flash {
    margin: 20px 0 0;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: var(--panel-soft);
    padding: 10px 14px;
    font-size: 13px;
    color: var(--text-soft);
  }
  .sign {
    margin-top: 24px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  label {
    font-size: 13px;
    color: var(--muted-strong);
  }
  .row {
    display: flex;
    gap: 12px;
  }
  input {
    flex: 1;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--panel);
    color: var(--text-strong);
    font-size: 14px;
    padding: 10px 18px;
    outline: none;
    transition: border-color 0.15s;
  }
  input:focus {
    border-color: var(--muted-strong);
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
  .redirect-demo {
    margin-top: 16px;
  }
  .redirect-demo button {
    font-size: 13px;
    color: var(--muted);
  }
  .list {
    margin: 32px 0 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .list li {
    border: 1px solid var(--line);
    border-radius: 10px;
    padding: 12px 16px;
    display: flex;
    justify-content: space-between;
    gap: 16px;
    font-size: 14px;
  }
  .text {
    color: var(--text-soft);
    overflow-wrap: anywhere;
  }
  .at {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--muted-dim);
    white-space: nowrap;
  }
  .empty {
    justify-content: center;
    color: var(--muted);
  }
</style>
