/**
 * Lingue supportate per la trascrizione (input) e la traduzione (output).
 *
 * I codici BCP-47 sono quelli accettati dalla Web Speech API per il
 * riconoscimento vocale. La label è quella mostrata all'utente.
 */

export interface Language {
  code: string; // BCP-47 — es. "it-IT"
  name: string; // localizzato in italiano per l'utente
  flag: string; // emoji bandiera per UX
}

export const SOURCE_LANGUAGES: Language[] = [
  { code: "it-IT", name: "Italiano", flag: "🇮🇹" },
  { code: "en-US", name: "Inglese", flag: "🇬🇧" },
  { code: "es-ES", name: "Spagnolo", flag: "🇪🇸" },
  { code: "fr-FR", name: "Francese", flag: "🇫🇷" },
  { code: "de-DE", name: "Tedesco", flag: "🇩🇪" },
  { code: "pt-BR", name: "Portoghese", flag: "🇧🇷" },
];

/**
 * Per la traduzione l'AI accetta qualsiasi lingua naturale, ma per
 * coerenza UX limitiamo le scelte a un set comune.
 */
export const TARGET_LANGUAGES: Language[] = [
  { code: "en-US", name: "Inglese", flag: "🇬🇧" },
  { code: "it-IT", name: "Italiano", flag: "🇮🇹" },
  { code: "es-ES", name: "Spagnolo", flag: "🇪🇸" },
  { code: "fr-FR", name: "Francese", flag: "🇫🇷" },
  { code: "de-DE", name: "Tedesco", flag: "🇩🇪" },
  { code: "pt-BR", name: "Portoghese", flag: "🇧🇷" },
  { code: "ja-JP", name: "Giapponese", flag: "🇯🇵" },
  { code: "zh-CN", name: "Cinese", flag: "🇨🇳" },
];

export function findLanguage(code: string, list: Language[]): Language | undefined {
  return list.find((l) => l.code === code);
}
