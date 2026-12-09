<script lang="ts">
  /**
   * [lang] 嵌套布局：站点骨架（Header/Footer + 全局样式）。
   * 语言白名单校验在链上每个 +page.server.ts 的 load 里完成（渲染期不抛哨兵），
   * data.lang 由 load 注入，布局与页面直接取用。
   */
  import "../../app.css";
  import type { Snippet } from "svelte";
  import type { PageProps } from "@sveltebun/types";
  import type { Lang } from "../../lib/i18n";
  import SiteHeader from "../../lib/components/SiteHeader.svelte";
  import SiteFooter from "../../lib/components/SiteFooter.svelte";

  let { children, data }: { children?: Snippet } & PageProps = $props();

  const lang = $derived(data.lang as Lang);
  // 到站点根的相对前缀（layout load 注入），向下传递给骨架组件
  const rel = $derived((data.rel as string) ?? "");
</script>

<div class="site-shell">
  <SiteHeader {lang} {rel} />
  <main>
    {@render children?.()}
  </main>
  <SiteFooter {lang} {rel} />
</div>

<style>
  .site-shell {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }
  main {
    flex: 1;
  }
</style>
