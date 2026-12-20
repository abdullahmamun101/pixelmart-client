"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Clock, Loader2, RefreshCw, Store, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Panel, StatusBadge, controlClass } from "@/components/dashboard/ui";
import { Highlight, PageHero } from "@/components/layout/page-hero";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Application = {
  storeName: string;
  storeDescription: string;
  phone: string;
  portfolioUrl?: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
  reviewedAt: string | null;
};

async function parseResponse(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Something went wrong.");
  return body;
}

const stepLabels = ["Apply", "Review", "Approved"];

function Steps({ status }: { status: Application["status"] | null }) {
  const current = status === null ? 0 : status === "pending" ? 1 : status === "approved" ? 3 : 1;
  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm" aria-label="Application progress">
      {stepLabels.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-xs font-bold",
                done || active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {done ? <Check className="size-4" aria-hidden="true" /> : index + 1}
            </span>
            <span className={cn("font-medium", active ? "text-foreground" : "text-muted-foreground")}>
              {label}
            </span>
            {index < stepLabels.length - 1 ? (
              <span className="mx-1 h-px w-6 bg-border sm:w-10" aria-hidden="true" />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

export default function BecomeSellerPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [application, setApplication] = useState<Application | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    storeName: "",
    storeDescription: "",
    phone: "",
    portfolioUrl: "",
  });

  useEffect(() => {
    let cancelled = false;
    if (!sessionPending && !session)
      router.replace(`/login?redirect=${encodeURIComponent("/become-seller")}`);
    if (session)
      void (async () => {
        try {
          const response = await fetch("/api/seller-application", { credentials: "include" });
          const body = await parseResponse(response);
          if (cancelled) return;
          setApplication(body.application || null);
          if (body.application)
            setForm({
              storeName: body.application.storeName,
              storeDescription: body.application.storeDescription,
              phone: body.application.phone,
              portfolioUrl: body.application.portfolioUrl || "",
            });
        } catch (loadError) {
          if (!cancelled)
            setError(
              loadError instanceof Error ? loadError.message : "Unable to load your application."
            );
        } finally {
          if (!cancelled) setIsLoading(false);
        }
      })();
    return () => {
      cancelled = true;
    };
  }, [router, session, sessionPending]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    try {
      const response = await fetch("/api/seller-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const body = await parseResponse(response);
      setApplication(body.application);
      toast.success("Seller application submitted.");
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "Unable to submit application.");
    } finally {
      setIsSaving(false);
    }
  };

  if (sessionPending || (!session && !error)) {
    return (
      <main className="flex min-h-screen items-center justify-center text-muted-foreground" role="status">
        <Loader2 className="size-6 animate-spin" aria-hidden="true" />
        <span className="sr-only">Loading...</span>
      </main>
    );
  }
  if (!session) return null;
  const canSubmit = !application || application.status === "rejected";

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground sm:px-6">
      <section className="mx-auto max-w-2xl space-y-8">
        <PageHero
          eyebrow="Sell on PixelMart"
          title={
            <>
              Become a <Highlight>Seller.</Highlight>
            </>
          }
          description="Tell us about your digital store. Admins review every application."
        />

        <Steps status={application?.status ?? null} />

        {isLoading ? (
          <div className="h-64 animate-pulse rounded-3xl bg-muted" role="status">
            <span className="sr-only">Loading your application...</span>
          </div>
        ) : application && !canSubmit ? (
          <Panel>
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold">{application.storeName}</h2>
                <StatusBadge status={application.status} />
              </div>
              <p className="text-sm leading-6 text-muted-foreground">
                {application.storeDescription}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-muted/60 px-4 py-3 text-sm">
                  <span className="text-muted-foreground">Phone</span>
                  <p className="mt-0.5 font-semibold">{application.phone}</p>
                </div>
                <div className="rounded-2xl bg-muted/60 px-4 py-3 text-sm">
                  <span className="text-muted-foreground">Submitted</span>
                  <p className="mt-0.5 font-semibold">
                    {new Date(application.submittedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {application.portfolioUrl ? (
                <a
                  href={application.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block text-sm font-semibold underline-offset-4 hover:underline"
                >
                  View portfolio
                </a>
              ) : null}

              {application.status === "approved" ? (
                <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-primary/20 p-4">
                  <Store className="size-5" aria-hidden="true" />
                  <p className="flex-1 text-sm font-semibold">
                    You are approved. Start selling now.
                  </p>
                  <Button type="button" onClick={() => router.push("/dashboard/seller")}>
                    Go to seller dashboard
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-2xl bg-accent p-4 text-accent-foreground">
                  <Clock className="size-5 shrink-0" aria-hidden="true" />
                  <p className="text-sm font-medium">Your application is being reviewed.</p>
                </div>
              )}
            </div>
          </Panel>
        ) : (
          <Panel>
            {application?.status === "rejected" ? (
              <div
                role="status"
                className="mb-5 flex items-start gap-3 rounded-2xl bg-destructive/10 p-4 text-sm text-destructive"
              >
                <X className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p>
                  Your last application was rejected. You can update the details and apply again.
                </p>
              </div>
            ) : null}
            <form onSubmit={submit} className="space-y-5">
              <Field
                label="Store name"
                value={form.storeName}
                onChange={(value) => setForm({ ...form, storeName: value })}
                required
              />
              <Field
                label="Phone"
                value={form.phone}
                onChange={(value) => setForm({ ...form, phone: value })}
                required
              />
              <Field
                label="Portfolio URL (optional)"
                value={form.portfolioUrl}
                onChange={(value) => setForm({ ...form, portfolioUrl: value })}
                type="url"
              />
              <div className="space-y-2">
                <label htmlFor="store-description" className="text-sm font-medium">
                  Store description
                </label>
                <textarea
                  id="store-description"
                  required
                  maxLength={1000}
                  value={form.storeDescription}
                  onChange={(event) =>
                    setForm({ ...form, storeDescription: event.target.value })
                  }
                  rows={5}
                  className={`${controlClass} h-auto w-full rounded-2xl py-3`}
                />
              </div>
              {error ? (
                <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              <Button type="submit" size="lg" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden="true" />
                    Submitting...
                  </>
                ) : application ? (
                  <>
                    <RefreshCw aria-hidden="true" />
                    Resubmit application
                  </>
                ) : (
                  "Submit application"
                )}
              </Button>
            </form>
          </Panel>
        )}

        <p className="text-center text-sm text-muted-foreground">
          <Link href="/about" className="underline-offset-4 hover:underline">
            Learn how PixelMart works
          </Link>
          {" Â· "}
          <Link href="/" className="underline-offset-4 hover:underline">
            Back to home
          </Link>
        </p>
      </section>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  required = false,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: string;
}) {
  const id = label.toLowerCase().replace(/[^a-z]+/g, "-");
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${controlClass} w-full`}
      />
    </div>
  );
}
