/**
 * Wrapper TypeScript attorno alla Web Speech API (SpeechRecognition).
 *
 * Perché serve:
 * - i tipi standard del DOM non includono SpeechRecognition (è non-standard)
 * - centralizziamo la gestione vendor-prefix (`webkitSpeechRecognition` su
 *   Chrome/Safari/Edge)
 * - astraiamo l'API per testarla più facilmente
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SpeechRecognitionInstance = any;

interface SpeechRecognitionResult {
  transcript: string;
  isFinal: boolean;
}

export interface SpeechRecognizer {
  start(): void;
  stop(): void;
  onResult: (result: SpeechRecognitionResult) => void;
  onError: (error: string) => void;
  onEnd: () => void;
}

/**
 * Crea un riconoscitore vocale.
 * Restituisce null se il browser non supporta l'API
 * (Firefox attualmente non la supporta nativamente).
 */
export function createSpeechRecognizer(lang: string): SpeechRecognizer | null {
  if (typeof window === "undefined") return null;

  const SpeechRecognitionAPI =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).SpeechRecognition ||
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).webkitSpeechRecognition;

  if (!SpeechRecognitionAPI) return null;

  const recognition: SpeechRecognitionInstance = new SpeechRecognitionAPI();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = lang;

  const recognizer: SpeechRecognizer = {
    start: () => recognition.start(),
    stop: () => recognition.stop(),
    onResult: () => {},
    onError: () => {},
    onEnd: () => {},
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  recognition.onresult = (event: any) => {
    let interimTranscript = "";
    let finalTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        interimTranscript += transcript;
      }
    }

    if (finalTranscript) {
      recognizer.onResult({ transcript: finalTranscript, isFinal: true });
    } else if (interimTranscript) {
      recognizer.onResult({ transcript: interimTranscript, isFinal: false });
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  recognition.onerror = (event: any) => {
    recognizer.onError(event.error || "errore sconosciuto");
  };

  recognition.onend = () => {
    recognizer.onEnd();
  };

  return recognizer;
}

/**
 * Sintetizza vocalmente un testo usando l'API nativa del browser.
 * Comoda per "leggere" la traduzione ad alta voce.
 */
export function speak(text: string, lang: string): void {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  utter.rate = 1.0;
  utter.pitch = 1.0;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}
