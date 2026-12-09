<!--
  布局链递归组合组件（client/server 双 bundle 共用源码，由 svelte-plugin 按模式分别编译）。
  chain = [布局..., 页面]，外层布局向内层透传 children snippet；页面位于链尾，无 children。
  自导入实现递归（svelte 5 官方模式，替代废弃的 <svelte:self>）。
-->
<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import Self from "./Root.svelte";

  type NodeProps = {
    data: Record<string, unknown>;
    form: unknown;
    params: Record<string, string>;
    children?: Snippet;
  };

  let { chain, data, form, params }: {
    chain: Component<NodeProps>[];
    data: Record<string, unknown>;
    form: unknown;
    params: Record<string, string>;
  } = $props();

  // 注意：组件变量必须大写首字母，小写 <head> 会被编译器当作 HTML head 元素
  const Head = $derived(chain[0]);
  const rest = $derived(chain.slice(1));
</script>

{#if Head}
  <Head {data} {form} {params}>
    {#if rest.length > 0}
      <Self chain={rest} {data} {form} {params} />
    {/if}
  </Head>
{/if}
