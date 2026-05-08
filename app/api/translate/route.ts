/**
 * API route — POST /api/translate
 *
 * Riceve { text, sourceLang, targetLang } e restituisce la traduzione.
 * Usa Claude (Anthropic) per qualità superiore rispetto a Google
 * Translate, soprattutto per espressioni colloquiali e contesto.
 *
 * Se la ANTHROPIC_API_KEY non è impostata, restituisce una traduzione
 * placeholder così l'app funziona in "modalità demo" anche senza setup.
 */

import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { findLanguage, SOURCE_LANGUAGES, TARGET_LANGUAGES } from "@/lib/languages";

interface TranslateRequest {
  text: string;
  sourceLang: string;
  targetLang: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as TranslateRequest;
    const { text, sourceLang, targetLang } = body;

    if (!text || !text.trim()) {
      return NextResponse.json({ error: "Testo vuoto" }, { status: 400 });
    }

    const source = findLanguage(sourceLang, SOURCE_LANGUAGES);
    const target = findLanguage(targetLang, TARGET_LANGUAGES);

    if (!source || !target) {
      return NextResponse.json({ error: "Lingua non supportata" }, { status: 400 });
    }

    // ───── Modalità demo (no API key) ─────
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({
        translation: `[demo] Traduzione di "${text}" da ${source.name} a ${target.name}. ` +
          `Configura ANTHROPIC_API_KEY in .env.local per attivare la traduzione reale.`,
        demo: true,
      });
    }

    // ───── Modalità reale ─────
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const systemPrompt = `Sei un traduttore professionale. Traduci il testo dato dalla lingua ${source.name} alla lingua ${target.name}.

Regole:
- Restituisci SOLO la traduzione, senza prefissi, suffissi o spiegazioni.
- Mantieni il registro e il tono originali (formale/informale).
- Se il testo originale contiene un errore o è incompleto, traduci comunque al meglio quello che hai capito.
- Per espressioni idiomatiche, usa l'equivalente naturale nella lingua di destinazione.`;

    const response = await client.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: "user", content: text }],
    });

    const translation = response.content
      .filter((b) => b.type === "text")
      .map((b) => (b as { type: "text"; text: string }).text)
      .join("\n")
      .trim();

    return NextResponse.json({ translation, demo: false });
  } catch (err) {
    console.error("[/api/translate]", err);
    const message = err instanceof Error ? err.message : "Errore interno";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
