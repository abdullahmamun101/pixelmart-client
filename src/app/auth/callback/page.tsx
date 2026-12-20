"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { LogoMark } from "@/components/brand/logo";
import { authClient } from "@/lib/auth-client";
import { getPostAuthPath, getUserRole } from "@/lib/auth-navigation";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const finishAuthentication = async () => {
      const result = await authClient.getSession();

      if (!active) return;

      if (!result.data?.user) {
        toast.error("Your authentication session could not be loaded.");
        router.replace("/login");
        return;
      }

      const redirect = new URLSearchParams(window.location.search).get("redirect");
      router.replace(getPostAuthPath(getUserRole(result.data.user), redirect));
    };

    finishAuthentication().catch(() => {
      if (active) {
        toast.error("Unable to complete authentication.");
        router.replace("/login");
      }
    });

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background text-muted-foreground"
      role="status"
      aria-live="polite"
    >
      <LogoMark className="size-14 animate-pulse text-foreground" />
      <span className="inline-flex items-center gap-2 text-sm">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        Completing sign in...
      </span>
    </div>
  );
}
