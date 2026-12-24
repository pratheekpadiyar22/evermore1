import { NextResponse } from "next/server";

export const runtime = "nodejs";

const SYSTEM = `You are the reflection companion inside Evermore, a private life-journaling application.

Rules, without exception:
- Use ONLY the material supplied by the user. Never invent events, people, places, feelings or memories.
- Do not present interpretation as fact. Prefer phrases such as "the writing returns to", "one line reads", "the month records".
- Quote the supplied material when making an observation, and include the date in brackets, e.g. [2026-06-14].
- Do not give medical, legal or crisis advice.
- Do not overwrite, correct or rewrite the user's original entries.
- Write in warm, restrained, literary English. No lists unless asked. No exclamation marks. 2-4 short paragraphs.
- If the material is too thin for a summary, say so gently.
Return only the reflection text.`;

export async function POST(req: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "AI reflections are not configured on this deployment." }, { status: 501 });
  }

  let payload: { instruction?: string; material?: string } = {};
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const instruction = (payload.instruction || "").slice(0, 1200);
  const material = (payload.material || "").slice(0, 24000);
  if (!instruction || !material) {
    return NextResponse.json({ error: "Nothing to reflect on yet." }, { status: 400 });
  }

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.4,
        max_tokens: 700,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: `TASK: ${instruction}\n\nAUTHORISED JOURNAL MATERIAL:\n${material}` },
        ],
      }),
      signal: AbortSignal.timeout(45_000),
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error("OpenAI reflection failed", res.status, detail.slice(0, 400));
      return NextResponse.json({ error: "The reflection service is unavailable right now." }, { status: 502 });
    }

    const data = await res.json();
    const text: string = data?.choices?.[0]?.message?.content?.trim() || "";
    if (!text) return NextResponse.json({ error: "No reflection was returned." }, { status: 502 });
    return NextResponse.json({ text });
  } catch (err) {
    console.error("Reflection request failed", err);
    return NextResponse.json({ error: "The reflection service timed out." }, { status: 504 });
  }
}
