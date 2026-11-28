import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { DemoNote } from "@/components/AppShell";
import { SchemeCard } from "@/components/SchemeCard";
import { matchSchemes, nextQuestion, STATUS_LABEL, type Status } from "@/lib/schemes";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/schemes")({
  head: () => ({
    meta: [
      { title: "आपकी योजनाएँ — YojanaVaani" },
      { name: "description", content: "आपकी जानकारी से मेल खाती सरकारी योजनाएँ, पात्रता और दस्तावेज़।" },
      { property: "og:title", content: "आपकी योजनाएँ — YojanaVaani" },
      { property: "og:description", content: "आपकी जानकारी से मेल खाती सरकारी योजनाएँ।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SchemesPage,
});

const FILTERS: ("all" | Status)[] = ["all", "likely", "possible", "info", "no"];

function SchemesPage() {
  const { profile } = useApp();
  const [f, setF] = useState<"all" | Status>("all");
  const all = matchSchemes(profile);
  const list = f === "all" ? all : all.filter((m) => m.status === f);
  const q = nextQuestion(profile);
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">आपकी योजनाएँ</h1>
      <DemoNote />
      {q && (
        <Link to="/profile" className="block rounded-xl border border-primary/30 bg-primary-soft px-4 py-3 font-medium text-primary">
          बेहतर नतीजों के लिए: {q.q} → प्रोफ़ाइल भरें
        </Link>
      )}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {FILTERS.map((x) => {
          const n = x === "all" ? all.length : all.filter((m) => m.status === x).length;
          return (
            <button key={x} onClick={() => setF(x)} aria-pressed={f === x}
              className={`shrink-0 rounded-full border-2 px-4 py-2 font-semibold ${f === x ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>
              {x === "all" ? "सभी" : STATUS_LABEL[x]} ({n})
            </button>
          );
        })}
      </div>
      <div className="space-y-4">
        {list.map((m) => <SchemeCard key={m.scheme.id} match={m} />)}
        {list.length === 0 && <p className="py-8 text-center text-muted-foreground">इस श्रेणी में कोई योजना नहीं।</p>}
      </div>
    </div>
  );
}
