# 🎙️ Live Translator

Traduttore vocale in tempo reale: parli al microfono, l'AI trascrive e traduce all'istante. Demo del tipo di pipeline AI multi-step che costruisco al lavoro per agenti vocali.

> 💡 **Contesto**: nella versione di produzione (non pubblica), una pipeline simile alimenta un agente vocale che gestisce prenotazioni di esami patente in autonomia, integrato con Claude API per la conversazione naturale e ElevenLabs per la voce.

---

## ✨ Cosa fa

1. 🎤 Registra l'audio dal microfono del browser
2. 📝 Trascrive in tempo reale tramite **Web Speech API** (nativa, gratuita)
3. 🌍 Traduce ogni frase completata usando **Claude AI**
4. 🔊 Pronuncia la traduzione con la sintesi vocale del browser

Supporta 6 lingue di input e 8 di output (italiano, inglese, spagnolo, francese, tedesco, portoghese, giapponese, cinese).

---

## 🛠️ Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** per lo styling
- **Web Speech API** per il riconoscimento vocale nativo
- **Claude API** (Anthropic) per la traduzione
- **Speech Synthesis API** per leggere la traduzione ad alta voce
- Pronto per deploy su **Vercel**

---

## 🚀 Come provarlo

### Modalità demo (senza API key)

```bash
git clone https://github.com/federicoladogana/live-translator.git
cd live-translator
npm install
npm run dev
```

Apri [http://localhost:3000](http://localhost:3000). L'app gira in modalità demo: il riconoscimento vocale funziona davvero, la traduzione restituisce un testo placeholder.

### Modalità reale (con traduzione vera)

```bash
# 1. Ottieni una API key gratuita su https://console.anthropic.com
# 2. Crea il file .env.local
cp .env.example .env.local
# Modifica .env.local e inserisci ANTHROPIC_API_KEY

# 3. Riavvia
npm run dev
```

---

## 🔐 Sicurezza

L'API key di Anthropic viene usata **solo lato server** in `app/api/translate/route.ts`. Non è mai esposta al browser, anche aprendo gli strumenti di sviluppo.

---

## ⚠️ Compatibilità browser

La Web Speech API è supportata da:
- ✅ **Chrome / Edge / Brave** (desktop e mobile)
- ✅ **Safari** (desktop e iOS)
- ❌ **Firefox** (non implementata)

L'app mostra un avviso chiaro sui browser non supportati.

---

## 📁 Struttura del progetto

```
live-translator/
├── app/
│   ├── page.tsx              # UI principale
│   ├── layout.tsx
│   ├── globals.css
│   └── api/
│       └── translate/
│           └── route.ts      # Endpoint che chiama Claude
├── components/
│   └── MicButton.tsx         # Pulsante mic con animazione pulse
├── lib/
│   ├── languages.ts          # Lingue supportate
│   └── speech.ts             # Wrapper Web Speech API
├── .env.example
├── tailwind.config.ts
└── README.md
```

---

## 🧠 Pattern dimostrati

- ✅ Pipeline AI multi-step in tempo reale (audio → STT → LLM → TTS)
- ✅ Browser API moderne (SpeechRecognition, SpeechSynthesis)
- ✅ Streaming di risultati interim e final
- ✅ Architettura full-stack Next.js (client + Route Handler)
- ✅ Gestione sicura di API key lato server
- ✅ Modalità "demo" per onboarding senza credenziali
- ✅ UX in tempo reale con stati di loading, errori, riconoscimento browser
- ✅ TypeScript tipato end-to-end
- ✅ Design responsive con Tailwind

---

## 🌐 Deploy su Vercel

1. Fai fork o push del repo su un tuo account GitHub
2. Vai su https://vercel.com/new e importa il repo
3. (Opzionale) aggiungi `ANTHROPIC_API_KEY` nelle Environment Variables
4. Deploy → ottieni un URL pubblico tipo `live-translator.vercel.app`

---

## 📈 Possibili evoluzioni

- Sostituire Web Speech API con OpenAI Whisper o Deepgram per qualità superiore in ambienti rumorosi
- Aggiungere ElevenLabs per voci sintetiche di qualità professionale (al posto di Speech Synthesis nativa)
- Salvare la cronologia delle traduzioni in localStorage o Firestore
- Modalità conversazione bidirezionale (lingua A ↔ lingua B alternate)
- Streaming token-by-token della traduzione per ridurre la latenza percepita

---

## 👤 Autore

**Federico Ladogana** — CRM & AI Automation Specialist
[LinkedIn](https://linkedin.com/in/federico-ladogana) · [GitHub](https://github.com/federicoladogana)
