"use client";

import { useEffect, useRef, useState } from "react";
import { MicButton } from "@/components/MicButton";
import { SOURCE_LANGUAGES, TARGET_LANGUAGES } from "@/lib/languages";
import { createSpeechRecognizer, speak, type SpeechRecognizer } from "@/lib/speech";

export default function HomePage() {
  const [sourceLang, setSourceLang] = useState("it-IT");
  const [targetLang, setTargetLang] = useState("en-US");
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [translation, setTranslation] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState<boolean | null>(null);

  const recognizerRef = useRef<SpeechRecognizer | null>(null);

  useEffect(() => {
    // verifica supporto al primo mount
    const r = createSpeechRecognizer(sourceLang);
    setSupported(r !== null);
  }, [sourceLang]);

  /** Esegue la traduzione del testo trascritto */
  async function translate(text: string) {
    if (!text.trim()) return;
    setIsTranslating(true);
    setError(null);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, sourceLang, targetLang }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Errore nella traduzione");
        return;
      }

      setTranslation(data.translation);
      setIsDemoMode(Boolean(data.demo));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Errore sconosciuto");
    } finally {
      setIsTranslating(false);
    }
  }

  function handleToggleMic() {
    if (isListening) {
      recognizerRef.current?.stop();
      return;
    }

    setError(null);
    setTranscript("");
    setInterimTranscript("");
    setTranslation("");

    const recognizer = createSpeechRecognizer(sourceLang);
    if (!recognizer) {
      setError(
        "Il tuo browser non supporta il riconoscimento vocale. " +
          "Prova con Chrome, Edge o Safari."
      );
      return;
    }

    recognizer.onResult = ({ transcript: t, isFinal }) => {
      if (isFinal) {
        setTranscript((prev) => prev + " " + t);
        setInterimTranscript("");
        // traduce automaticamente alla fine di ogni frase
        translate((transcript + " " + t).trim());
      } else {
        setInterimTranscript(t);
      }
    };

    recognizer.onError = (err) => {
      setError(`Errore microfono: ${err}`);
      setIsListening(false);
    };

    recognizer.onEnd = () => {
      setIsListening(false);
    };

    recognizerRef.current = recognizer;
    recognizer.start();
    setIsListening(true);
  }

  function handlePlayTranslation() {
    if (!translation) return;
    speak(translation, targetLang);
  }

  function handleClear() {
    setTranscript("");
    setInterimTranscript("");
    setTranslation("");
    setError(null);
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-primary">🎙️ Live Translator</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Parli al microfono · l&apos;AI trascrive e traduce in tempo reale
            </p>
          </div>
          <div className="hidden sm:flex gap-3 text-sm text-slate-600">
            <a
              href="https://github.com/federicoladogana/live-translator"
              target="_blank"
              rel="noopener"
              className="hover:text-primary transition"
            >
              GitHub
            </a>
            <span>·</span>
            <a
              href="https://linkedin.com/in/federico-ladogana"
              target="_blank"
              rel="noopener"
              className="hover:text-primary transition"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </header>

      {/* Banner demo mode */}
      {isDemoMode && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-800 text-sm px-6 py-2.5 text-center">
          ⚠️ Modalità demo — configura <code className="font-mono">ANTHROPIC_API_KEY</code> in{" "}
          <code className="font-mono">.env.local</code> per la traduzione reale
        </div>
      )}

      {/* Main */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-10">
        {/* Selettori lingua */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Da (lingua parlata)
            </label>
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              disabled={isListening}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 transition disabled:opacity-50"
            >
              {SOURCE_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              A (traduzione)
            </label>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
            >
              {TARGET_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Area microfono */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="flex flex-col items-center gap-3">
            <MicButton
              isListening={isListening}
              disabled={supported === false}
              onClick={handleToggleMic}
            />
            <p className="text-sm text-slate-600">
              {isListening
                ? "Sto ascoltando… clicca per fermare"
                : "Clicca il microfono per iniziare a parlare"}
            </p>
          </div>

          {supported === false && (
            <div className="mt-6 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-4">
              Il tuo browser non supporta il riconoscimento vocale nativo. Prova con{" "}
              <b>Chrome</b>, <b>Edge</b> o <b>Safari</b> (Firefox non lo supporta).
            </div>
          )}

          {/* Area trascrizione */}
          {(transcript || interimTranscript) && (
            <div className="mt-8 grid gap-6">
              <div>
                <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Trascrizione
                </h2>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 min-h-[80px]">
                  <p className="text-slate-900">
                    {transcript}
                    <span className="text-slate-400 italic">{interimTranscript}</span>
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Traduzione
                  </h2>
                  {translation && (
                    <button
                      onClick={handlePlayTranslation}
                      className="text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      🔊 Riproduci
                    </button>
                  )}
                </div>
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 min-h-[80px]">
                  {isTranslating && !translation ? (
                    <p className="text-slate-400 italic">Traduzione in corso…</p>
                  ) : translation ? (
                    <p className="text-slate-900">{translation}</p>
                  ) : (
                    <p className="text-slate-400 italic">
                      La traduzione apparirà qui appena finisci una frase
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-6 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
              {error}
            </div>
          )}

          {(transcript || translation) && !isListening && (
            <div className="mt-6 flex justify-end">
              <button
                onClick={handleClear}
                className="text-sm text-slate-600 hover:text-slate-900 transition"
              >
                Cancella e ricomincia
              </button>
            </div>
          )}
        </div>

        {/* Spiegazione */}
        <div className="mt-8 text-sm text-slate-600 bg-slate-50 rounded-lg p-5 border border-slate-200">
          <p className="font-medium text-slate-700 mb-1">Come funziona</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>
              Il browser cattura l&apos;audio del microfono e lo trascrive con la <b>Web Speech API</b> (gratuita, nativa).
            </li>
            <li>
              Il testo trascritto viene inviato a <b>Claude AI</b> che lo traduce mantenendo registro e contesto.
            </li>
            <li>
              Puoi ascoltare la traduzione con la sintesi vocale del browser.
            </li>
          </ol>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white text-sm text-slate-500">
        <div className="max-w-4xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            Demo portfolio di Federico Ladogana — CRM &amp; AI Automation Specialist
          </p>
          <div className="flex gap-3">
            <a
              href="https://github.com/federicoladogana"
              target="_blank"
              rel="noopener"
              className="hover:text-primary"
            >
              GitHub
            </a>
            <a
              href="https://linkedin.com/in/federico-ladogana"
              target="_blank"
              rel="noopener"
              className="hover:text-primary"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
