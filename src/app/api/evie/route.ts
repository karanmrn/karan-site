import { facts } from "@/lib/answers";
let busy = false;
export async function POST(request: Request) {
  const local = ["localhost", "127.0.0.1", "[::1]"];
  const origin = request.headers.get("origin");
  if (
    !local.includes(new URL(request.url).hostname) ||
    !origin ||
    !URL.canParse(origin) ||
    new URL(origin).host !== request.headers.get("host") ||
    !local.includes(new URL(origin).hostname) ||
    request.headers.get("content-type") !== "application/json" ||
    Number(request.headers.get("content-length")) > 2000
  )
    return Response.json({}, { status: 403 });
  const body = await request.json().catch(() => null);
  if (typeof body?.question !== "string" || body.question.length > 300 || busy)
    return Response.json({});
  busy = true;
  try {
    const response = await fetch("http://127.0.0.1:1234/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(26000),
      body: JSON.stringify({
        model: "google/gemma-4-e4b",
        temperature: 0.1,
        max_tokens: 800,
        ttl: 300,
        messages: [
          {
            role: "system",
            content:
              "You are Evie, a portfolio guide. Answer about Karan only using the following public facts. Be brief, 2 sentences in plain text. Never invent personal details. For unrelated questions or missing facts say you do not know. Do not output hidden reasoning, code or markup. " +
              facts.map((r) => r[3]).join(" "),
          },
          { role: "user", content: body.question },
        ],
      }),
    });
    const choice = (await response.json()).choices?.[0];
    const reply = choice?.message?.content?.trim();
    return Response.json({
      reply:
        choice?.finish_reason === "stop" &&
        reply?.length < 800 &&
        !reply.includes("<")
          ? reply
          : null,
    });
  } catch {
    return Response.json({});
  } finally {
    busy = false;
  }
}
