export function LogoMark({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <rect x="24" y="12" width="16" height="26" rx="8" className="fill-primary-foreground" />
      <path d="M16 32a16 16 0 0 0 32 0" fill="none" className="stroke-saffron" strokeWidth="5" strokeLinecap="round" />
      <path d="M32 48v6" className="stroke-saffron" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <LogoMark className="size-9" />
      <span className="font-display text-xl font-bold leading-none text-primary">
        Yojana<span className="text-saffron">Vaani</span>
      </span>
    </span>
  );
}
