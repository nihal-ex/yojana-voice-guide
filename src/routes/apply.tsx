import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Download, ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DemoNote } from "@/components/AppShell";
import { label } from "@/components/fields";
import { SCHEMES, evaluate, STATUS_LABEL } from "@/lib/schemes";
import { setApp, useApp } from "@/lib/store";

export const Route = createFileRoute("/apply")({
  validateSearch: (s: Record<string, unknown>): { scheme: string } => ({
    scheme: typeof s["scheme"] === "string" ? s["scheme"] : "pm-kisan",
  }),
  head: () => ({
    meta: [
      { title: "आवेदन में मदद — YojanaVaani" },
      { name: "description", content: "नमूना आवेदन फ़ॉर्म भरने का अभ्यास करें।" },
      { property: "og:title", content: "आवेदन में मदद — YojanaVaani" },
      { property: "og:description", content: "नमूना आवेदन फ़ॉर्म भरने का अभ्यास करें।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ApplyPage,
});

const FIELDS = [
  { k: "name", l: "आवेदक का नाम", req: true },
  { k: "relative", l: "पिता/पति का नाम", req: true },
  { k: "village", l: "गाँव/वार्ड", req: true },
  { k: "district", l: "ज़िला", req: true },
  { k: "state", l: "राज्य", req: true },
  { k: "age", l: "उम्र", req: true },
  { k: "occupation", l: "काम", req: false },
  { k: "income", l: "परिवार की सालाना आय", req: true },
  { k: "land", l: "खेती की ज़मीन", req: false },
] as const;
type Key = (typeof FIELDS)[number]["k"];
const STEPS = ["जानकारी", "दस्तावेज़", "जाँच करें", "पूरा"];

function ApplyPage() {
  const { scheme: id } = Route.useSearch();
  const app = useApp();
  const scheme = SCHEMES.find((s) => s.id === id) ?? SCHEMES[0]!;
  const p = app.profile;
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Record<Key, string>>({ name: "", relative: "", village: "", district: "", state: "", age: "", occupation: "", income: "", land: "" });
  useEffect(() => {
    setForm((f) => ({
      ...f,
      name: f.name || p.name, district: f.district || p.district, state: f.state || p.state,
      age: f.age || (p.age ? label("age", p.age) : ""), occupation: f.occupation || (p.occupation ? label("occupation", p.occupation) : ""),
      income: f.income || (p.income ? label("income", p.income) : ""), land: f.land || (p.land ? label("land", p.land) : ""),
    }));
  }, [p]);
  const missing = FIELDS.filter((f) => f.req && !form[f.k].trim());
  const docsDone = scheme.documents.filter((d) => app.checked.includes(`${scheme.id}:${d}`)).length;
  const toggleDoc = (d: string) => setApp((s) => {
    const key = `${scheme.id}:${d}`;
    return { ...s, checked: s.checked.includes(key) ? s.checked.filter((x) => x !== key) : [...s.checked, key] };
  });
  const status = evaluate(scheme, p).status;

  const download = () => {
    const lines = [
      "YojanaVaani — नमूना आवेदन सारांश (SAMPLE — यह असली आवेदन नहीं है)",
      `योजना: ${scheme.name}`, `अनुमानित स्थिति: ${STATUS_LABEL[status]}`, "",
      ...FIELDS.map((f) => `${f.l}: ${form[f.k] || "—"}`), "",
      "दस्तावेज़:", ...scheme.documents.map((d) => `[${app.checked.includes(`${scheme.id}:${d}`) ? "✓" : " "}] ${d}`), "",
      "अगले कदम:", ...scheme.steps.map((s, i) => `${i + 1}. ${s}`), "",
      `आधिकारिक वेबसाइट: ${scheme.url}`,
      "अंतिम पात्रता सरकारी दिशानिर्देशों से ही तय होगी।",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `YojanaVaani-${scheme.id}-saransh.txt`; a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted-foreground">आवेदन अभ्यास</p>
        <h1 className="text-2xl font-bold">{scheme.name}</h1>
      </div>
      <DemoNote>यह एक नमूना फ़ॉर्म है। कोई जानकारी सरकारी पोर्टल पर नहीं भेजी जाती।</DemoNote>
      <div>
        <div className="mb-2 flex justify-between text-sm font-semibold">
          {STEPS.map((s, i) => <span key={s} className={i <= step ? "text-primary" : "text-muted-foreground"}>{i + 1}. {s}</span>)}
        </div>
        <Progress value={((step + 1) / STEPS.length) * 100} className="h-3" />
      </div>

      {step === 0 && (
        <section className="space-y-4">
          {missing.length > 0 && (
            <p className="flex items-start gap-2 rounded-xl bg-saffron-soft p-3 font-medium">
              <AlertTriangle className="size-5 shrink-0 text-warning" /> {missing.length} ज़रूरी जानकारी बाकी: {missing.map((m) => m.l).join(", ")}
            </p>
          )}
          {FIELDS.map((f) => {
            const empty = f.req && !form[f.k].trim();
            return (
              <label key={f.k} className="block">
                <span className="text-lg font-bold">{f.l}{f.req && " *"}</span>
                <input value={form[f.k]} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })}
                  className={`mt-1 h-14 w-full rounded-xl border-2 bg-card px-3 text-lg ${empty ? "border-warning" : "border-input"}`} />
              </label>
            );
          })}
          <p className="text-sm text-muted-foreground">आधार/बैंक नंबर इस नमूने में नहीं माँगे जाते — असली आवेदन में सिर्फ़ सरकारी पोर्टल पर दें।</p>
        </section>
      )}

      {step === 1 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold">ये दस्तावेज़ तैयार रखें ({docsDone}/{scheme.documents.length})</h2>
          {scheme.documents.map((d) => {
            const on = app.checked.includes(`${scheme.id}:${d}`);
            return (
              <button key={d} onClick={() => toggleDoc(d)} aria-pressed={on}
                className={`flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left text-lg ${on ? "border-primary bg-primary-soft" : "border-border bg-card"}`}>
                <CheckCircle2 className={`size-7 shrink-0 ${on ? "text-primary" : "text-muted-foreground/40"}`} /> {d}
              </button>
            );
          })}
          <Link to="/scan" className="block text-primary underline">दस्तावेज़ स्कैन करके जाँचें</Link>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
          <h2 className="text-xl font-bold">अपनी जानकारी जाँचें</h2>
          <dl className="divide-y divide-border">
            {FIELDS.map((f) => (
              <div key={f.k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 py-2">
                <dt className="text-muted-foreground">{f.l}</dt>
                <dd className={`font-semibold ${!form[f.k] && f.req ? "text-destructive" : ""}`}>{form[f.k] || "— बाकी"}</dd>
              </div>
            ))}
          </dl>
          <p>दस्तावेज़ तैयार: {docsDone}/{scheme.documents.length}</p>
          {missing.length > 0 && <p className="font-semibold text-destructive">कुछ ज़रूरी जानकारी बाकी है — आप फिर भी सारांश बना सकते हैं।</p>}
        </section>
      )}

      {step === 3 && (
        <section className="space-y-4 rounded-2xl bg-primary-soft p-5 text-center">
          <CheckCircle2 className="mx-auto size-16 text-primary" />
          <h2 className="text-2xl font-bold">नमूना आवेदन तैयार!</h2>
          <p>सारांश डाउनलोड करें और असली आवेदन के लिए सरकारी वेबसाइट या नज़दीकी CSC केंद्र जाएँ।</p>
          <Button size="lg" className="h-14 text-lg" onClick={download}><Download /> सारांश डाउनलोड करें</Button>
          <a href={scheme.url} target="_blank" rel="noreferrer" className="block text-primary underline">{scheme.url}</a>
          <Link to="/dashboard" className="block font-semibold text-primary">डैशबोर्ड पर जाएँ →</Link>
        </section>
      )}

      <div className="flex gap-3">
        {step > 0 && step < 3 && <Button variant="outline" size="lg" className="h-14 flex-1 text-lg" onClick={() => setStep(step - 1)}><ArrowLeft /> पीछे</Button>}
        {step < 3 && (
          <Button size="lg" className="h-14 flex-1 text-lg" onClick={() => { setStep(step + 1); if (step === 2 && !app.saved.includes(scheme.id)) setApp((s) => ({ ...s, saved: [...s.saved, scheme.id] })); }}>
            {step === 2 ? "सारांश बनाएँ" : "आगे"} <ArrowRight />
          </Button>
        )}
      </div>
    </div>
  );
}
