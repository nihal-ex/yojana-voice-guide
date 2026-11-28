import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { LABELS, OPTIONS, STATES } from "@/components/fields";
import { DEMO_PROFILE, type Profile } from "@/lib/schemes";
import { setApp, useApp } from "@/lib/store";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "मेरी प्रोफ़ाइल — YojanaVaani" },
      { name: "description", content: "योजनाएँ खोजने के लिए थोड़ी-सी जानकारी।" },
      { property: "og:title", content: "मेरी प्रोफ़ाइल — YojanaVaani" },
      { property: "og:description", content: "योजनाएँ खोजने के लिए थोड़ी-सी जानकारी।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

function Chips({ k, value }: { k: keyof Profile; value: string }) {
  return (
    <fieldset>
      <legend className="mb-2 text-lg font-bold">{LABELS[k]}</legend>
      <div className="flex flex-wrap gap-2">
        {OPTIONS[k]!.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={value === o.v}
            onClick={() => setApp((s) => ({ ...s, profile: { ...s.profile, [k]: value === o.v ? "" : o.v } }))}
            className={`min-h-12 rounded-xl border-2 px-4 text-lg font-medium ${value === o.v ? "border-primary bg-primary-soft text-primary" : "border-border bg-card"}`}
          >
            {value === o.v && <CheckCircle2 className="mr-1 inline size-5" />}{o.l}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ProfilePage() {
  const { profile: p } = useApp();
  const set = (k: keyof Profile, v: string) => setApp((s) => ({ ...s, profile: { ...s.profile, [k]: v } }));
  const showLand = p.farmer === "yes" || p.occupation === "farmer";
  const required: (keyof Profile)[] = ["state", "age", "occupation", "income"];
  const done = required.filter((k) => p[k]).length;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">मेरी प्रोफ़ाइल</h1>
        <p className="mt-1 text-muted-foreground">सिर्फ़ ज़रूरी जानकारी। आधार या बैंक नंबर कभी न डालें।</p>
        <p className="mt-2 font-semibold text-primary">{done} / {required.length} ज़रूरी जानकारी भरी गई</p>
      </div>
      <Button variant="outline" onClick={() => { setApp((s) => ({ ...s, profile: DEMO_PROFILE })); toast.success("डेमो प्रोफ़ाइल भरी गई: MP किसान"); }}>
        डेमो प्रोफ़ाइल भरें (MP किसान)
      </Button>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-lg font-bold">{LABELS.state}</span>
          <select value={p.state} onChange={(e) => set("state", e.target.value)} className="h-14 w-full rounded-xl border border-input bg-card px-3 text-lg">
            <option value="">चुनें</option>
            {(STATES.includes(p.state) || !p.state ? STATES : [p.state, ...STATES]).map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-2 block text-lg font-bold">{LABELS.district}</span>
          <input value={p.district} onChange={(e) => set("district", e.target.value)} placeholder="जैसे: सीहोर" className="h-14 w-full rounded-xl border border-input bg-card px-3 text-lg" />
        </label>
      </div>
      <Chips k="area" value={p.area} />
      <Chips k="age" value={p.age} />
      <Chips k="occupation" value={p.occupation} />
      <Chips k="income" value={p.income} />
      <Chips k="farmer" value={p.farmer} />
      {showLand && <Chips k="land" value={p.land} />}
      <Chips k="student" value={p.student} />
      <details className="rounded-2xl border border-border bg-card p-4">
        <summary className="cursor-pointer text-lg font-bold">वैकल्पिक जानकारी (चाहें तो बताएँ)</summary>
        <div className="mt-4 space-y-4">
          <label className="block">
            <span className="mb-2 block text-lg font-bold">{LABELS.name}</span>
            <input value={p.name} onChange={(e) => set("name", e.target.value)} className="h-14 w-full rounded-xl border border-input bg-background px-3 text-lg" />
          </label>
          <Chips k="gender" value={p.gender} />
          <Chips k="category" value={p.category} />
        </div>
      </details>
      <Button asChild size="lg" className="h-16 w-full rounded-2xl text-xl">
        <Link to="/schemes">मेरी योजनाएँ देखें <ArrowRight /></Link>
      </Button>
    </div>
  );
}
