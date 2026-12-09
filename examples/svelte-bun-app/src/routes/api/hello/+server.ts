// API route：导出方法名即 HTTP method；未导出的方法由框架回 405
import type { ActionEvent } from "@sveltebun/types";

export async function GET({ url }: { url: URL }): Promise<Response> {
  const name = url.searchParams.get("name") ?? "world";
  return Response.json({
    hello: `hello from svelte-bun, ${name}!`,
    at: new Date().toISOString(),
  });
}

export async function POST({ request }: ActionEvent): Promise<Response> {
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  return Response.json({ echo: body });
}
