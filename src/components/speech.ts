export const SPEECH_LANG: Record<string, string> = {
  hi: "hi-IN", hinglish: "hi-IN", en: "en-IN", mr: "mr-IN", bn: "bn-IN", ta: "ta-IN", te: "te-IN",
};

type Result = ArrayLike<{ transcript: string }> & { isFinal: boolean };
type Rec = {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<Result> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
};

export function getRecognition(): Rec | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  const C = (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]) as (new () => Rec) | undefined;
  return C ? new C() : null;
}

const isAndroid = () => typeof navigator !== "undefined" && /android/i.test(navigator.userAgent);

/** Android Chrome repeats earlier words in every result; elsewhere results are separate chunks. */
export function transcriptOf(results: ArrayLike<Result>): string {
  if (!results.length) return "";
  if (isAndroid()) return results[results.length - 1]?.[0]?.transcript ?? "";
  let t = "";
  for (let i = 0; i < results.length; i++) t += results[i]?.[0]?.transcript ?? "";
  return t;
}

export const MIC_ERRORS: Record<string, string> = {
  "not-allowed": "माइक की अनुमति नहीं मिली। ब्राउज़र के पता-बार में 🔒 दबाकर माइक को 'Allow' करें।",
  "service-not-allowed": "इस ब्राउज़र में बोलकर लिखना बंद है। Chrome या Safari में खोलें, या लिखकर भेजें।",
  "audio-capture": "माइक नहीं मिला। कोई और ऐप माइक तो इस्तेमाल नहीं कर रहा?",
  network: "बोलकर लिखने के लिए इंटरनेट चाहिए। नेटवर्क जाँचें या लिखकर भेजें।",
  "language-not-supported": "इस फ़ोन पर यह भाषा बोलकर लिखने में उपलब्ध नहीं। लिखकर भेजें।",
};

function synth(): SpeechSynthesis | null {
  return typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
}

/** iOS/Android only allow speech that starts inside a tap. Call this synchronously in a tap handler. */
export function unlockSpeech() {
  const s = synth();
  if (!s) return;
  const u = new SpeechSynthesisUtterance(" ");
  u.volume = 0;
  s.speak(u);
}

function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = synth()?.getVoices() ?? [];
  const base = lang.split("-")[0] ?? lang;
  return voices.find((v) => v.lang.replace("_", "-") === lang) ?? voices.find((v) => v.lang.toLowerCase().startsWith(base));
}

/** True when voices are loaded and none matches the language. */
export function voiceMissing(lang: string): boolean {
  const s = synth();
  if (!s) return true;
  const code = SPEECH_LANG[lang] ?? "hi-IN";
  return s.getVoices().length > 0 && !pickVoice(code);
}

/** Speak in short sentence chunks: Android Chrome cuts off long utterances. */
export function speak(text: string, lang: string, onEnd?: () => void) {
  const s = synth();
  if (!s) { onEnd?.(); return false; }
  s.cancel();
  const code = SPEECH_LANG[lang] ?? "hi-IN";
  const voice = pickVoice(code);
  const parts = text.split(/(?<=[।.!?])\s+/).map((p) => p.trim()).filter(Boolean);
  parts.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p);
    u.lang = code;
    u.rate = 0.9;
    if (voice) u.voice = voice;
    if (i === parts.length - 1) { u.onend = () => onEnd?.(); u.onerror = () => onEnd?.(); }
    s.speak(u);
  });
  if (s.paused) s.resume();
  return true;
}

export function stopSpeaking() {
  synth()?.cancel();
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  // Chrome loads voices lazily; touching the list starts the load.
  window.speechSynthesis.getVoices();
}
