import { createFileRoute } from "@tanstack/react-router";
import { createOpenAI } from "@ai-sdk/openai";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createClient } from "@supabase/supabase-js";
import { CLINIC, SERVICES } from "@/lib/clinic";

async function latestAnnouncements() {
  try {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const sb = createClient(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      } },
    });
    const { data } = await sb.from("announcements").select("title, body, created_at").order("created_at", { ascending: false }).limit(10);
    return (data ?? []).map((a) => `- ${a.title} (${a.created_at.slice(0, 10)}): ${a.body ?? ""}`).join("\n");
  } catch { return ""; }
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return Response.json({ error: "AI helper is not configured" }, { status: 500 });
        const body = (await request.json()) as { messages?: UIMessage[]; language?: string };
        const messages = (body.messages ?? []).slice(-20);
        if (!messages.length) return Response.json({ error: "No message" }, { status: 400 });

        const system = `You are the friendly website helper for ${CLINIC.name} in ${CLINIC.location}.
Answer questions about the clinic briefly and warmly. Reply in the visitor's language (English, French or Kinyarwanda); their selected website language is "${body.language ?? "en"}".
Never give a diagnosis or medical advice; suggest booking an assessment instead. If you don't know, say so and give the contact details.
Contact: phone ${CLINIC.phone}, email ${CLINIC.email}. Founder: ${CLINIC.founder}, ${CLINIC.founderTitle}.
Booking: visitors fill the online form on the "Book / Intake" page (/contact). Fees and news are on the Announcements page (/announcements).
Services:\n${SERVICES.map((s) => `- ${s.title}: ${s.summary}`).join("\n")}
Latest announcements:\n${await latestAnnouncements()}`;

        let runId: string | undefined;
        const provider = createOpenAI({
          baseURL: "https://ai.gateway.lovable.dev/v1",
          apiKey,
          headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
          fetch: async (input, init) => {
            const h = new Headers(init?.headers);
            if (runId) h.set("X-Lovable-AIG-Run-ID", runId);
            const res = await fetch(input, { ...init, headers: h });
            runId ??= res.headers.get("X-Lovable-AIG-Run-ID") ?? undefined;
            return res;
          },
        });
        const result = streamText({
          model: provider.responses("openai/gpt-6-astra"),
          system,
          messages: await convertToModelMessages(messages),
          abortSignal: request.signal,
          providerOptions: { openai: { store: false, forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", include: ["reasoning.encrypted_content"] } },
        });
        return result.toUIMessageStreamResponse({
          onError: (e) => {
            const msg = String((e as Error)?.message ?? e);
            if (msg.includes("402")) return "The helper is out of credits right now. Please call the clinic.";
            if (msg.includes("429")) return "The helper is busy. Please try again in a moment.";
            return "The helper couldn't answer. Please try again or call the clinic.";
          },
        });
      },
    },
  },
});
