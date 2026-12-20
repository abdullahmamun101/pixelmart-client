import { Loader2 } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";

export default function Loading() {
  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background text-muted-foreground"
      role="status"
      aria-live="polite"
    >
      <LogoMark className="size-14 animate-pulse text-foreground" />
      <span className="inline-flex items-center gap-2 text-sm">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        Loading...
      </span>
    </main>
  );
}
