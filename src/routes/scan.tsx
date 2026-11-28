import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Camera, FileText, Loader2, CheckCircle2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DemoNote } from "@/components/AppShell";
import { scanDocument } from "@/lib/assistant.functions";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/scan")({
  head: () => ({
    meta: [
      { title: "दस्तावेज़ स्कैन — YojanaVaani" },
      { name: "description", content: "नमूना दस्तावेज़ की फ़ोटो से जानकारी पढ़ें।" },
      { property: "og:title", content: "दस्तावेज़ स्कैन — YojanaVaani" },
      { property: "og:description", content: "नमूना दस्तावेज़ की फ़ोटो से जानकारी पढ़ें।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ScanPage,
});

type Result = { docType: string; rawText: string; fields: { label: string; value: string }[]; missing: string[] };

const SAMPLE_RESULT: Result = {
  docType: "भूमि रिकॉर्ड (खसरा) — नमूना",
  rawText: "मध्य प्रदेश शासन — भू-अभिलेख (नमूना)\nखसरा नंबर: 214/2\nभूमिस्वामी: रामलाल पिता मोहनलाल\nग्राम: बिलकिसगंज  तहसील: सीहोर  ज़िला: सीहोर\nरकबा: 0.809 हेक्टेयर (2 एकड़)\nफ़सल: गेहूँ",
  fields: [
    { label: "भूमिस्वामी का नाम", value: "रामलाल" },
    { label: "पिता का नाम", value: "मोहनलाल" },
    { label: "खसरा नंबर", value: "214/2" },
    { label: "ग्राम", value: "बिलकिसगंज" },
    { label: "ज़िला", value: "सीहोर" },
    { label: "रकबा", value: "0.809 हेक्टेयर (2 एकड़)" },
  ],
  missing: ["पटवारी के हस्ताक्षर/सील दिखाई नहीं दे रहे", "जारी करने की तारीख नहीं मिली"],
};

function makeSampleImage(): string {
  const c = document.createElement("canvas");
  c.width = 900; c.height = 560;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fffdf6"; g.fillRect(0, 0, 900, 560);
  g.strokeStyle = "#1f7a46"; g.lineWidth = 6; g.strokeRect(12, 12, 876, 536);
  g.fillStyle = "#1f2937"; g.font = "bold 34px sans-serif";
  g.fillText("मध्य प्रदेश शासन — भू-अभिलेख", 60, 80);
  g.font = "22px sans-serif"; g.fillStyle = "#b45309"; g.fillText("SAMPLE / नमूना — केवल डेमो हेतु", 60, 118);
  g.fillStyle = "#1f2937"; g.font = "28px sans-serif";
  ["खसरा नंबर: 214/2", "भूमिस्वामी: रामलाल पिता मोहनलाल", "ग्राम: बिलकिसगंज   तहसील: सीहोर", "ज़िला: सीहोर", "रकबा: 0.809 हेक्टेयर (2 एकड़)", "फ़सल: गेहूँ"]
    .forEach((t, i) => g.fillText(t, 60, 190 + i * 52));
  return c.toDataURL("image/jpeg", 0.9);
}

async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
  const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c.toDataURL("image/jpeg", 0.85);
}

function ScanPage() {
  const app = useApp();
  const scan = useServerFn(scanDocument);
  const fileRef = useRef<HTMLInputElement>(null);
  const [img, setImg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const run = async (dataUrl: string, isSample: boolean) => {
    setImg(dataUrl); setResult(null); setBusy(true);
    if (app.demo && isSample) { setResult(SAMPLE_RESULT); setBusy(false); return; }
    const res = await scan({ data: { image: dataUrl } }).catch(() => null);
    if (res && res.ok) { setResult(res.result); toast.success("दस्तावेज़ पढ़ लिया गया"); }
    else if (isSample) { setResult(SAMPLE_RESULT); toast.info("AI उपलब्ध नहीं — नमूना नतीजा दिखा रहे हैं"); }
    else toast.error("दस्तावेज़ पढ़ा नहीं जा सका। साफ़ फ़ोटो के साथ फिर कोशिश करें।");
    setBusy(false);
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { toast.error("कृपया फ़ोटो (image) चुनें"); return; }
    try { await run(await shrink(f), false); } catch { toast.error("फ़ोटो खुल नहीं पाई"); }
  };

  const setField = (i: number, value: string) =>
    setResult((r) => r && { ...r, fields: r.fields.map((x, j) => (j === i ? { ...x, value } : x)) });

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">दस्तावेज़ स्कैन</h1>
      <DemoNote>केवल नमूना दस्तावेज़ इस्तेमाल करें। फ़ोटो कहीं सेव नहीं होती — पढ़ने के बाद हटा दी जाती है।</DemoNote>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Button size="lg" className="h-16 text-lg" onClick={() => fileRef.current?.click()} disabled={busy}><Camera className="size-6" /> फ़ोटो लें / चुनें</Button>
        <Button size="lg" variant="outline" className="h-16 text-lg" onClick={() => void run(makeSampleImage(), true)} disabled={busy}><FileText className="size-6" /> नमूना खसरा आज़माएँ</Button>
      </div>
      {img && (
        <div className="relative overflow-hidden rounded-2xl border border-border">
          <img src={img} alt="चुना गया दस्तावेज़" className="w-full" />
          <button onClick={() => { setImg(null); setResult(null); }} className="absolute right-2 top-2 rounded-full bg-card p-2 shadow" aria-label="फ़ोटो हटाएँ"><Trash2 className="size-5" /></button>
        </div>
      )}
      {busy && <p className="flex items-center gap-2 text-lg"><Loader2 className="size-6 animate-spin text-primary" /> दस्तावेज़ पढ़ रहे हैं…</p>}
      {result && (
        <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <p className="flex items-center gap-2 text-lg font-bold text-primary"><CheckCircle2 /> पहचान: {result.docType}</p>
          <div className="space-y-3">
            {result.fields.map((f, i) => (
              <label key={i} className="block">
                <span className="text-sm font-semibold text-muted-foreground">{f.label}</span>
                <input value={f.value} onChange={(e) => setField(i, e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-input bg-background px-3 text-lg" />
              </label>
            ))}
          </div>
          {result.missing.length > 0 && (
            <div className="rounded-xl border border-warning/50 bg-saffron-soft p-3">
              <p className="flex items-center gap-2 font-bold"><AlertTriangle className="size-5 text-warning" /> ध्यान दें — कमी</p>
              <ul className="mt-1 list-disc pl-5">{result.missing.map((m) => <li key={m}>{m}</li>)}</ul>
            </div>
          )}
          <details>
            <summary className="cursor-pointer font-semibold">पढ़ा गया पूरा टेक्स्ट</summary>
            <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-muted p-3 font-sans text-sm">{result.rawText}</pre>
          </details>
        </section>
      )}
    </div>
  );
}
