import { redirect } from "@sveltebun/runtime/shared";
import { resolveLang } from "../../../../lib/i18n";
import type { ActionEvent, ServerLoadEvent } from "@sveltebun/types";

/** 演示数据：内存留言（进程生命周期内有效；重启即清空） */
const messages: { text: string; at: string }[] = [];

/** GET：语言白名单 + 留言列表 */
export function load(event: ServerLoadEvent) {
  const lang = resolveLang(event.params);
  return { lang, messages };
}

export const actions = {
  /** 具名 action：表单 action="?/sign" 提交到这里 */
  async sign({ request }: ActionEvent) {
    const form = await request.formData();
    const text = String(form.get("text") ?? "").trim();
    if (text.length > 0) {
      messages.push({ text, at: new Date().toISOString() });
    }
    return { ok: true as const, count: messages.length };
  },

  /** redirect 演示：303 回留言板首页（HTML 形态 Location 头 / JSON 形态 {status,location}） */
  async goHome() {
    redirect(303, "/demos/guestbook");
  },
};
