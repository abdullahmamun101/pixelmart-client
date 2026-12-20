"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { StatusPage } from "@/components/layout/status-page";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
    toast.error("Something went wrong.");
  }, [error]);

  return (
    <StatusPage
      icon="triangle-alert"
      tone="danger"
      title="Something went wrong"
      description="Please try again."
      detail={error.digest ? `Error ID: ${error.digest}` : undefined}
    >
      <Button type="button" size="lg" onClick={() => reset()}>
        <RefreshCw aria-hidden="true" />
        Try again
      </Button>
      <Link href="/" className={buttonVariants({ size: "lg", variant: "outline" })}>
        Return Home
      </Link>
    </StatusPage>
  );
}
