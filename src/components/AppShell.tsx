import { Link } from "@tanstack/react-router";
import { Home, Mic, User, ListChecks, LayoutDashboard } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./Logo";

const NAV = [
  { to: "/", label: "शुरुआत", icon: Home },
  { to: "/assistant", label: "बोलें", icon: Mic },
  { to: "/schemes", label: "योजनाएँ", icon: ListChecks },
  { to: "/profile", label: "प्रोफ़ाइल", icon: User },
  { to: "/dashboard", label: "डैशबोर्ड", icon: LayoutDashboard },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="tricolor-bar" />
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link to="/" aria-label="YojanaVaani होम"><Logo /></Link>
          <Link to="/privacy" className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted">
            गोपनीयता
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 pb-32 pt-5">{children}</main>
      <nav aria-label="मुख्य मेनू" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card shadow-[0_-6px_20px_-12px_var(--color-foreground)]">
        <ul className="mx-auto grid max-w-3xl grid-cols-5">
          {NAV.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm font-medium text-muted-foreground data-[status=active]:text-primary"
              >
                {({ isActive }) => (
                  <>
                    <span className={`rounded-full px-4 py-1 ${isActive ? "bg-primary-soft" : ""}`}><Icon className="size-6" /></span>
                    {label}
                  </>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export function DemoNote({ children }: { children?: ReactNode }) {
  return (
    <p className="rounded-xl border border-saffron/40 bg-saffron-soft px-4 py-3 text-sm text-saffron-foreground">
      {children ?? "यह एक प्रोटोटाइप है। योजनाओं की जानकारी नमूना (sample) है — पात्रता की अंतिम पुष्टि सरकारी वेबसाइट और दिशानिर्देशों से ही करें।"}
    </p>
  );
}
