import { Link } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck, ExternalLink, ChevronDown, Volume2 } from "lucide-react";
import { useState } from "react";
import { STATUS_LABEL, type Match, type Status } from "@/lib/schemes";
import { markRecent, toggleSaved, useApp } from "@/lib/store";
import { speak } from "./speech";
import { Button } from "./ui/button";

const STATUS_CLS: Record<Status, string> = {
  likely: "bg-success text-primary-foreground",
  possible: "bg-saffron text-saffron-foreground",
  info: "bg-secondary text-secondary-foreground border border-border",
  no: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${STATUS_CLS[status]}`}>{STATUS_LABEL[status]}</span>;
}

export function SchemeCard({ match, defaultOpen = false }: { match: Match; defaultOpen?: boolean }) {
  const { scheme, status, reasons } = match;
  const app = useApp();
  const [open, setOpen] = useState(defaultOpen);
  const saved = app.saved.includes(scheme.id);
  return (
    <article className={`rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] ${status === "no" ? "opacity-75" : ""}`}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{scheme.level}</p>
          <h3 className="text-xl font-bold leading-snug">{scheme.name}</h3>
        </div>
        <button
          onClick={() => toggleSaved(scheme.id)}
          aria-label={saved ? "सहेजी गई — हटाएँ" : "योजना सहेजें"}
          className="shrink-0 rounded-full p-2 text-primary hover:bg-primary-soft"
        >
          {saved ? <BookmarkCheck className="size-7" /> : <Bookmark className="size-7" />}
        </button>
      </div>
      <div className="mt-2"><StatusBadge status={status} /></div>
      <p className="mt-3">{scheme.benefits}</p>
      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
        {reasons.map((r) => <li key={r}>• {r}</li>)}
      </ul>
      <button
        onClick={() => { setOpen(!open); if (!open) markRecent(scheme.id); }}
        className="mt-3 flex w-full items-center justify-between rounded-xl bg-muted px-4 py-3 text-left font-semibold"
        aria-expanded={open}
      >
        पूरी जानकारी देखें <ChevronDown className={`size-5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-3 space-y-4">
          <section>
            <h4 className="font-bold text-primary">पात्रता की शर्तें</h4>
            <ul className="mt-1 list-disc space-y-1 pl-5">{scheme.eligibility.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section>
            <h4 className="font-bold text-primary">ज़रूरी दस्तावेज़</h4>
            <ul className="mt-1 list-disc space-y-1 pl-5">{scheme.documents.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section>
            <h4 className="font-bold text-primary">आवेदन कैसे करें</h4>
            <ol className="mt-1 list-decimal space-y-1 pl-5">{scheme.steps.map((x) => <li key={x}>{x}</li>)}</ol>
          </section>
          <p className="text-sm text-muted-foreground">नमूना जानकारी — अंतिम पात्रता सरकारी दिशानिर्देशों से तय होगी।</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="lg" onClick={() => speak(`${scheme.short}. ${scheme.benefits}`, app.lang)}>
              <Volume2 /> सुनें
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href={scheme.url} target="_blank" rel="noreferrer"><ExternalLink /> सरकारी वेबसाइट</a>
            </Button>
            {status !== "no" && (
              <Button asChild size="lg">
                <Link to="/apply" search={{ scheme: scheme.id }}>आवेदन में मदद लें</Link>
              </Button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
