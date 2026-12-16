"use client";

import { useEffect } from "react";
import { toast } from "sonner";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
    toast.error("Something went wrong.");
  }, [error]);

  return <main className="flex min-h-screen items-center justify-center bg-background px-6 text-center text-foreground"><div><h1 className="text-3xl font-semibold">Something went wrong</h1><p className="mt-3 text-muted-foreground">Please try again.</p><button type="button" onClick={() => reset()} className="mt-6 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/80">Try again</button></div></main>;
}
