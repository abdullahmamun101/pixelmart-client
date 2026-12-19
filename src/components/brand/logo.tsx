import Link from "next/link";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <g fill="currentColor" transform="translate(-3 3)">
        <rect x="6" y="4" width="28" height="8" />
        <rect x="6" y="12" width="36" height="20" />
        <rect x="6" y="32" width="14" height="12" />
      </g>
      <g fill="#c8e94b">
        <rect x="6" y="4" width="28" height="8" />
        <rect x="6" y="12" width="36" height="20" />
        <rect x="6" y="32" width="14" height="12" />
      </g>
      <path d="M24 11L26.6 17.4L33 20L26.6 22.6L24 29L21.4 22.6L15 20L21.4 17.4Z" fill="#ffffff" />
      <rect x="40" y="38" width="5" height="5" fill="#f8d4fe" />
    </svg>
  );
}

export function Logo({ className, showName = true }: { className?: string; showName?: boolean }) {
  return (
    <Link href="/" aria-label="PixelMart home" className={`inline-flex items-center gap-2 text-foreground ${className ?? ""}`}>
      <LogoMark className="size-8" />
      {showName && <span className="font-display text-xl font-bold tracking-tight">PixelMart</span>}
    </Link>
  );
}
