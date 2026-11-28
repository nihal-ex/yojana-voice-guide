import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark, Clock, FileCheck2, Sparkles, User } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/SchemeCard";
import { DemoNote } from "@/components/AppShell";
import { matchSchemes, SCHEMES, evaluate } from "@/lib/schemes";
import { setApp, useApp } from "@/lib/store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "मेरा डैशबोर्ड — YojanaVaani" },
      { name: "description", content: "आपकी योजनाएँ, दस्तावेज़ और प्रगति एक जगह।" },
      { property: "og:title", content: "मेरा डैशबोर्ड — YojanaVaani" },
      { property: "og:description", content: "आपकी योजनाएँ, दस्तावेज़ और प्रगति एक जगह।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Row({ id }: { id: string }) {
  const app = useApp();
  const s = SCHEMES.find((x) => x.id === id);
  if (!s) return null;
  const m = evaluate(s, app.profile);
  return (
    <Link to="/apply" search={{ scheme: s.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-border bg-card p-3">
      <span className="min-w-0 truncate font-semibold">{s.short}</span>
      <StatusBadge status={m.status} />
    </Link>
  );
}

function Dashboard() {
  const app = useApp();
  const rec = matchSchemes(app.profile).filter((m) => m.status === "likely" || m.status === "possible");
  const p = app.profile;
  const profileSteps = [p.state, p.age, p.occupation, p.income].filter(Boolean).length;
  const savedSchemes = SCHEMES.filter((s) => app.saved.includes(s.id));
  const docs = Array.from(new Set(savedSchemes.flatMap((s) => s.documents)));
  const docKey = (d: string) => savedSchemes.some((s) => app.checked.includes(`${s.id}:${d}`));
  const docsReady = docs.filter(docKey).length;
  const journey = [
    { l: "बातचीत", done: app.chat.length > 1 },
    { l: "प्रोफ़ाइल", done: profileSteps === 4 },
    { l: "योजना सहेजी", done: app.saved.length > 0 },
    { l: "दस्तावेज़", done: docs.length > 0 && docsReady === docs.length },
  ];
  const pct = (journey.filter((j) => j.done).length / journey.length) * 100;

  const toggleDoc = (d: string) => setApp((s) => {
    const keys = savedSchemes.filter((x) => x.documents.includes(d)).map((x) => `${x.id}:${d}`);
    const on = keys.some((k) => s.checked.includes(k));
    return { ...s, checked: on ? s.checked.filter((k) => !keys.includes(k)) : [...s.checked, ...keys] };
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">नमस्ते{p.name ? `, ${p.name}` : ""}!</h1>
      <section className="rounded-2xl bg-primary p-5 text-primary-foreground">
        <p className="font-semibold">आपकी प्रगति</p>
        <Progress value={pct} className="mt-2 h-3 bg-primary-foreground/30" />
        <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
          {journey.map((j) => <li key={j.l}>{j.done ? "✅" : "⬜"} {j.l}</li>)}
        </ul>
        {profileSteps < 4 && <Link to="/profile" className="mt-3 inline-flex items-center gap-1 font-semibold underline"><User className="size-4" /> प्रोफ़ाइल पूरी करें</Link>}
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-xl font-bold"><Sparkles className="size-5 text-saffron" /> सुझाई गई योजनाएँ</h2>
        <div className="mt-2 space-y-2">
          {rec.length ? rec.map((m) => <Row key={m.scheme.id} id={m.scheme.id} />) : (
            <Link to="/assistant" className="block rounded-xl bg-muted p-4">अभी कोई सुझाव नहीं — बोलकर अपनी जानकारी दें →</Link>
          )}
        </div>
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-xl font-bold"><Bookmark className="size-5 text-primary" /> सहेजी योजनाएँ</h2>
        <div className="mt-2 space-y-2">
          {savedSchemes.length ? savedSchemes.map((s) => <Row key={s.id} id={s.id} />) : <p className="text-muted-foreground">योजना कार्ड पर 🔖 दबाकर सहेजें।</p>}
        </div>
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-xl font-bold"><FileCheck2 className="size-5 text-primary" /> दस्तावेज़ चेकलिस्ट ({docsReady}/{docs.length})</h2>
        <div className="mt-2 space-y-2">
          {docs.length ? docs.map((d) => (
            <label key={d} className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-card px-4 text-lg">
              <input type="checkbox" checked={docKey(d)} onChange={() => toggleDoc(d)} className="size-6 accent-[var(--primary)]" /> {d}
            </label>
          )) : <p className="text-muted-foreground">योजना सहेजने पर ज़रूरी दस्तावेज़ यहाँ दिखेंगे।</p>}
        </div>
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-xl font-bold"><Clock className="size-5 text-muted-foreground" /> हाल ही में देखी</h2>
        <div className="mt-2 space-y-2">
          {app.recent.length ? app.recent.map((id) => <Row key={id} id={id} />) : <p className="text-muted-foreground">अभी कोई नहीं।</p>}
        </div>
      </section>
      <DemoNote />
    </div>
  );
}
