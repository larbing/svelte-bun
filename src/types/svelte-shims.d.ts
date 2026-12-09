/**
 * *.svelte 模块类型声明：tsc --noEmit 通过的关键（编译期类型仅做宽松声明，
 * 精确 props 类型由各应用的 PageProps 契约约束）。
 */
declare module "*.svelte" {
  import type { Component } from "svelte";
  const component: Component<any>;
  export default component;
}
