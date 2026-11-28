import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Mic, MicOff, Send, Volume2, VolumeX, RotateCcw, Loader2, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SchemeCard } from "@/components/SchemeCard";
import { DemoNote } from "@/components/AppShell";
import { getRecognition, speak, stopSpeaking, SPEECH_LANG } from "@/components/speech";
import { askAssistant } from "@/lib/assistant.functions";
import { extractFromText, matchSchemes, nextQuestion, type Profile } from "@/lib/schemes";
import { setApp, useApp, type ChatMsg } from "@/lib/store";

export const Route = createFileRoute("/assistant")({
  validateSearch: (s: Record<string, unknown>): { mic?: boolean; q?: string } => ({
    ...(s["mic"] === true || s["mic"] === "true" ? { mic: true } : {}),
    ...(typeof s["q"] === "string" ? { q: s["q"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "बोलकर पूछें — YojanaVaani" },
      { name: "description", content: "अपनी स्थिति बताइए, YojanaVaani आपके लिए योजनाएँ खोजेगा।" },
      { property: "og:title", content: "बोलकर पूछें — YojanaVaani" },
      { property: "og:description", content: "अपनी स्थिति बताइए, YojanaVaani आपके लिए योजनाएँ खोजेगा।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Assistant,
});

const GREETING = "नमस्ते! मैं YojanaVaani हूँ। अपने बारे में बताइए — आप कहाँ रहते हैं और क्या काम करते हैं?";

function localReply(prev: Profile, next: Profile, text: string, firstTurn: boolean): { reply: string; ready: boolean } {
  if (/\b\d{4}\s?\d{4}\s?\d{4}\b/.test(text)) {
    return { reply: "कृपया आधार या बैंक नंबर यहाँ न लिखें। मुझे इसकी ज़रूरत नहीं है। " + (nextQuestion(next)?.q ?? ""), ready: false };
  }
  const q = nextQuestion(next);
  let prefix = "ठीक है।";
  if (next.farmer === "yes" && prev.farmer !== "yes") prefix = "समझ गया। मैं आपके लिए किसानों की योजनाएँ चेक करता हूँ।";
  else if (JSON.stringify(prev) === JSON.stringify(next) && !firstTurn) prefix = "माफ़ कीजिए, मैं ठीक से समझ नहीं पाया।";
  if (!q) return { reply: `धन्यवाद! आपकी जानकारी के आधार पर नीचे कुछ योजनाएँ हैं। ध्यान दें, अंतिम पात्रता सरकारी नियमों से तय होगी।`, ready: true };
  return { reply: `${prefix} ${q.q}`, ready: false };
}

function Assistant() {
  const app = useApp();
  const search = Route.useSearch();
  const ask = useServerFn(askAssistant);
  const [draft, setDraft] = useState("");
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tts, setTts] = useState(true);
  const [speechOk, setSpeechOk] = useState(true);
  const [ready, setReady] = useState(false);
  const recRef = useRef<ReturnType<typeof getRecognition>>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const chat: ChatMsg[] = app.chat.length ? app.chat : [{ role: "assistant", text: GREETING }];

  useEffect(() => { setSpeechOk(!!getRecognition()); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [app.chat.length, busy]);
  useEffect(() => () => { recRef.current?.stop(); stopSpeaking(); }, []);

  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    setDraft("");
    const prevProfile = app.profile;
    const local = { ...prevProfile, ...extractFromText(text) };
    const history: ChatMsg[] = [...chat, { role: "user", text }];
    setApp((s) => ({ ...s, chat: history, profile: local }));
    setBusy(true);
    let reply: string; let isReady: boolean;
    if (app.demo) {
      ({ reply, ready: isReady } = localReply(prevProfile, local, text, chat.length <= 1));
    } else {
      const res = await ask({ data: { lang: app.lang, profile: local as unknown as Record<string, string>, messages: history } }).catch(() => null);
      if (res && res.ok) {
        reply = res.reply; isReady = res.ready || !nextQuestion({ ...local, ...(res.updates as Partial<Profile>) });
        setApp((s) => ({ ...s, profile: { ...s.profile, ...(res.updates as Partial<Profile>) } }));
      } else {
        toast.error("AI सेवा अभी उपलब्ध नहीं — डेमो मोड में जवाब दे रहे हैं");
        ({ reply, ready: isReady } = localReply(prevProfile, local, text, chat.length <= 1));
      }
    }
    setApp((s) => ({ ...s, chat: [...history, { role: "assistant", text: reply }] }));
    setReady(isReady);
    setBusy(false);
    if (tts) speak(reply, app.lang);
  }, [app, busy, chat, ask, tts]);

  const startListening = useCallback(() => {
    const rec = getRecognition();
    if (!rec) { setSpeechOk(false); toast.info("इस ब्राउज़र में बोलकर लिखना उपलब्ध नहीं। कृपया लिखकर भेजें।"); return; }
    stopSpeaking();
    rec.lang = SPEECH_LANG[app.lang] ?? "hi-IN";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      let t = "";
      for (let i = 0; i < e.results.length; i++) t += e.results[i]?.[0]?.transcript ?? "";
      setDraft(t);
    };
    rec.onerror = (e) => { if (e.error !== "no-speech" && e.error !== "aborted") toast.error("माइक की अनुमति नहीं मिली या आवाज़ नहीं आई"); };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    try { rec.start(); setListening(true); } catch { setListening(false); }
  }, [app.lang]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (search.q) void send(search.q);
    else if (search.mic) startListening();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleMic = () => { if (listening) { recRef.current?.stop(); setListening(false); } else startListening(); };
  const matches = matchSchemes(app.profile).filter((m) => m.status === "likely" || m.status === "possible").slice(0, 3);
  const showResults = ready || (!nextQuestion(app.profile) && app.chat.length > 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <h1 className="truncate text-2xl font-bold">YojanaVaani से बात करें</h1>
        <Button variant="ghost" size="sm" onClick={() => { stopSpeaking(); setReady(false); setApp((s) => ({ ...s, chat: [] })); }}>
          <RotateCcw /> नई बातचीत
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl bg-muted px-4 py-3">
        <label className="flex items-center gap-2 font-medium">
          <Switch checked={app.demo} onCheckedChange={(v) => setApp((s) => ({ ...s, demo: v }))} /> डेमो मोड (बिना AI)
        </label>
        <button onClick={() => { setTts(!tts); if (tts) stopSpeaking(); }} className="flex items-center gap-2 font-medium" aria-pressed={tts}>
          {tts ? <Volume2 className="size-5 text-primary" /> : <VolumeX className="size-5" />} आवाज़ में जवाब {tts ? "चालू" : "बंद"}
        </button>
      </div>

      <ol className="space-y-3" aria-live="polite">
        {chat.map((m, i) => (
          <li key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-lg ${m.role === "user" ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm border border-border bg-card"}`}>
              {m.text}
              {m.role === "assistant" && (
                <button onClick={() => speak(m.text, app.lang)} className="ml-2 inline-flex align-middle text-primary" aria-label="जवाब सुनें">
                  <Volume2 className="size-5" />
                </button>
              )}
            </div>
          </li>
        ))}
        {busy && (
          <li className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-5 animate-spin" /> सोच रहा हूँ…</li>
        )}
      </ol>

      {showResults && matches.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold">आपके लिए योजनाएँ</h2>
          {matches.map((m) => <SchemeCard key={m.scheme.id} match={m} />)}
          <div className="grid gap-2 sm:grid-cols-2">
            <Button asChild size="lg" className="h-14 text-lg"><Link to="/schemes">सभी योजनाएँ देखें <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline" className="h-14 text-lg"><Link to="/profile">प्रोफ़ाइल जाँचें</Link></Button>
          </div>
          <DemoNote />
        </section>
      )}
      <div ref={endRef} />

      <div className="sticky bottom-20 z-20 space-y-3 rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-soft)]">
        <div className="flex justify-center">
          <button
            onClick={toggleMic}
            disabled={busy}
            aria-label={listening ? "सुनना बंद करें" : "बोलना शुरू करें"}
            className={`relative flex size-24 items-center justify-center rounded-full shadow-lg disabled:opacity-50 ${listening ? "bg-saffron text-saffron-foreground" : "bg-primary text-primary-foreground"}`}
          >
            {listening && <span className="listening-ring absolute inset-0 rounded-full bg-saffron" />}
            {listening ? <MicOff className="relative size-10" /> : <Mic className="relative size-10" />}
          </button>
        </div>
        <p className="text-center font-semibold text-muted-foreground">
          {listening ? "सुन रहा हूँ… बोलिए" : speechOk ? "माइक दबाकर बोलिए, या नीचे लिखिए" : "इस ब्राउज़र में आवाज़ उपलब्ध नहीं — लिखकर भेजें"}
        </p>
        <form onSubmit={(e) => { e.preventDefault(); void send(draft); }} className="flex gap-2">
          <label htmlFor="draft" className="sr-only">आपका संदेश (बदल सकते हैं)</label>
          <textarea
            id="draft"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(draft); } }}
            rows={2}
            placeholder="यहाँ आपकी बात दिखेगी — ज़रूरत हो तो सुधारें"
            className="min-w-0 flex-1 resize-none rounded-xl border border-input bg-background px-3 py-2 text-lg"
          />
          <Button type="submit" size="lg" className="h-auto shrink-0 px-5" disabled={busy || !draft.trim()} aria-label="भेजें"><Send /></Button>
        </form>
        {app.demo && chat.length <= 1 && (
          <Button variant="outline" className="w-full" onClick={() => void send("Main Madhya Pradesh mein rehta hoon aur ek kisan hoon. Mere paas 2 acre zameen hai.")}>
            डेमो वाक्य भेजें
          </Button>
        )}
        {app.demo && /आमदनी/.test(chat[chat.length - 1]?.text ?? "") && (
          <Button variant="outline" className="w-full" onClick={() => void send("Saal ki lagbhag 1.5 lakh rupaye")}>
            डेमो जवाब: "साल की लगभग 1.5 लाख"
          </Button>
        )}
      </div>
    </div>
  );
}
