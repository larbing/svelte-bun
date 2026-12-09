<script lang="ts">
  /** 终端窗口风格代码块（圆点标题栏 + mono 内容；纯展示组件） */
  let { title = "", content, cls = "" }: { title?: string; content: string; cls?: string } =
    $props();
</script>

<div class="code-window {cls}">
  <div class="code-window-bar">
    <span class="dot"></span>
    <span class="dot"></span>
    <span class="dot"></span>
    {#if title}
      <span class="code-window-title">{title}</span>
    {/if}
  </div>
  <pre><code>{content}</code></pre>
</div>

<style>
  .code-window {
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--panel);
  }
  .code-window-bar {
    display: flex;
    align-items: center;
    gap: 6px;
    border-bottom: 1px solid var(--line-soft);
    padding: 10px 16px;
  }
  .dot {
    height: 10px;
    width: 10px;
    border-radius: 999px;
    background: var(--muted-strong);
  }
  .code-window-title {
    margin-left: 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--mono);
    font-size: 12px;
    color: var(--muted);
  }
  pre {
    overflow: auto;
    margin: 0;
    padding: 16px;
    font-family: var(--mono);
    font-size: 13px;
    line-height: 1.65;
    color: var(--text-soft);
  }
</style>
