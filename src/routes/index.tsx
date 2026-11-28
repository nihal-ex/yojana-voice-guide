import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Mic, ArrowRight, Sparkles, ShieldCheck, Send } from "lucide-react";
import { useState } from "react";
import { LogoMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { setApp, useApp } from "@/lib/store";
import { DEMO_PROFILE, EMPTY_PROFILE } from "@/lib/schemes";

export const LANG_OPTIONS = [
  { id: "hi", label: "हिंदी" },
  { id: "hinglish", label: "Hinglish" },
  { id: "en", label: "English" },
  { id: "mr", label: "मराठी" },
  { id: "bn", label: "বাংলা" },
  { id: "ta", label: "தமிழ்" },
  { id: "te", label: "తెలుగు" },
] as const;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "YojanaVaani — आपकी आवाज़, आपका अधिकार" },
      { name: "description", content: "बोलिए, और जानिए कौन-सी सरकारी योजनाएँ आपके लिए हैं। हिंदी में, आसान भाषा में।" },
      { property: "og:title", content: "YojanaVaani — आपकी आवाज़, आपका अधिकार" },
      { property: "og:description", content: "बोलिए, और जानिए कौन-सी सरकारी योजनाएँ आपके लिए हैं।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const app = useApp();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-primary px-5 py-8 text-center text-primary-foreground">
        <LogoMark className="mx-auto size-20" />
        <h1 className="mt-4 text-4xl font-extrabold">YojanaVaani</h1>
        <p className="mt-1 text-lg">सरकारी योजना, अब आपकी भाषा में</p>
        <p className="mt-4 inline-block rounded-full bg-saffron px-4 py-1.5 font-display text-lg font-bold text-saffron-foreground">
          आपकी आवाज़, आपका अधिकार
        </p>
        <button
          onClick={() => navigate({ to: "/assistant", search: { mic: true } })}
          className="relative mx-auto mt-8 flex size-36 flex-col items-center justify-center rounded-full bg-primary-foreground text-primary shadow-lg"
          aria-label="YojanaVaani से बात करें"
        >
          <span className="listening-ring absolute inset-0 rounded-full bg-primary-foreground" />
          <Mic className="relative size-14" />
          <span className="relative mt-1 text-sm font-bold">बोलिए</span>
        </button>
        <p className="mt-4 font-semibold">YojanaVaani से बात करें</p>
      </section>

      <section aria-labelledby="lang">
        <h2 id="lang" className="text-lg font-bold">अपनी भाषा चुनें</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {LANG_OPTIONS.map((l) => (
            <button
              key={l.id}
              onClick={() => setApp((s) => ({ ...s, lang: l.id }))}
              aria-pressed={app.lang === l.id}
              className={`min-h-12 rounded-full border-2 px-5 text-lg font-semibold ${app.lang === l.id ? "border-primary bg-primary-soft text-primary" : "border-border bg-card"}`}
            >
              {l.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">सहायक आपकी चुनी भाषा में जवाब देगा।</p>
      </section>

      <Button asChild size="lg" className="h-16 w-full rounded-2xl text-xl">
        <Link to="/assistant">शुरू करें <ArrowRight className="size-6" /></Link>
      </Button>

      <form
        onSubmit={(e) => { e.preventDefault(); if (text.trim()) navigate({ to: "/assistant", search: { q: text.trim() } }); }}
        className="rounded-2xl border border-border bg-card p-4"
      >
        <label htmlFor="welcome-text" className="font-bold">या लिखकर बताइए</label>
        <div className="mt-2 flex gap-2">
          <input
            id="welcome-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="जैसे: मैं किसान हूँ, 2 एकड़ ज़मीन है"
            className="h-14 min-w-0 flex-1 rounded-xl border border-input bg-background px-4 text-lg"
          />
          <Button type="submit" size="lg" className="h-14 shrink-0" aria-label="भेजें"><Send /></Button>
        </div>
      </form>

      <button
        onClick={() => {
          setApp((s) => ({ ...s, demo: true, chat: [], profile: { ...EMPTY_PROFILE, name: DEMO_PROFILE.name, district: DEMO_PROFILE.district, age: DEMO_PROFILE.age, gender: DEMO_PROFILE.gender } }));
          navigate({ to: "/assistant", search: { q: "Main Madhya Pradesh mein rehta hoon aur ek kisan hoon. Mere paas 2 acre zameen hai." } });
        }}
        className="flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-saffron bg-saffron-soft p-4 text-left"
      >
        <Sparkles className="size-8 shrink-0 text-saffron" />
        <span>
          <span className="block font-bold">डेमो देखें: मध्य प्रदेश के किसान</span>
          <span className="text-sm text-muted-foreground">एक तैयार बातचीत से पूरी यात्रा आज़माएँ</span>
        </span>
      </button>

      <div className="grid grid-cols-2 gap-3">
        <Link to="/scan" className="rounded-2xl border border-border bg-card p-4 font-semibold">📄 दस्तावेज़ स्कैन</Link>
        <Link to="/dashboard" className="rounded-2xl border border-border bg-card p-4 font-semibold">📋 मेरा डैशबोर्ड</Link>
      </div>

      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <ShieldCheck className="size-5 shrink-0 text-primary" />
        हम आधार नंबर, बैंक खाता, OTP या पासवर्ड कभी नहीं माँगते। <Link to="/privacy" className="underline">गोपनीयता सूचना</Link>
      </p>
    </div>
  );
}
