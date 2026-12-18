"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type Application = { storeName: string; storeDescription: string; phone: string; portfolioUrl?: string; status: "pending" | "approved" | "rejected"; submittedAt: string; reviewedAt: string | null };

async function parseResponse(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Something went wrong.");
  return body;
}

export default function BecomeSellerPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [application, setApplication] = useState<Application | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ storeName: "", storeDescription: "", phone: "", portfolioUrl: "" });

  useEffect(() => {
    let cancelled = false;
    if (!sessionPending && !session) router.replace(`/login?redirect=${encodeURIComponent("/become-seller")}`);
    if (session) void (async () => {
      try {
        const response = await fetch("/api/seller-application", { credentials: "include" });
        const body = await parseResponse(response);
        if (cancelled) return;
        setApplication(body.application || null);
        if (body.application) setForm({ storeName: body.application.storeName, storeDescription: body.application.storeDescription, phone: body.application.phone, portfolioUrl: body.application.portfolioUrl || "" });
      } catch (loadError) {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : "Unable to load your application.");
      } finally { if (!cancelled) setIsLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [router, session, sessionPending]);

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setIsSaving(true); setError("");
    try {
      const response = await fetch("/api/seller-application", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(form) });
      const body = await parseResponse(response); setApplication(body.application); toast.success("Seller application submitted.");
    } catch (saveError) { toast.error(saveError instanceof Error ? saveError.message : "Unable to submit application."); }
    finally { setIsSaving(false); }
  };

  if (sessionPending || (!session && !error)) return <main className="flex min-h-screen items-center justify-center text-muted-foreground">Loading...</main>;
  if (!session) return null;
  const canSubmit = !application || application.status === "rejected";

  return <main className="min-h-screen bg-background px-4 py-10 text-foreground sm:px-6"><section className="mx-auto max-w-2xl"><h1 className="text-3xl font-semibold tracking-tight">Become a Seller</h1><p className="mt-2 text-muted-foreground">Tell us about your digital store.</p>{isLoading ? <div className="mt-8 rounded-xl border border-border p-8 text-center text-muted-foreground">Loading your application...</div> : application && !canSubmit ? <div className="mt-8 space-y-4 rounded-xl border border-border bg-card p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">{application.storeName}</h2><StatusBadge status={application.status} /></div><p className="text-sm text-muted-foreground">{application.storeDescription}</p><p className="text-sm">Phone: {application.phone}</p>{application.portfolioUrl ? <a href={application.portfolioUrl} target="_blank" rel="noreferrer" className="text-sm underline">View portfolio</a> : null}<p className="text-xs text-muted-foreground">Submitted {new Date(application.submittedAt).toLocaleDateString()}</p>{application.status === "approved" ? <Button type="button" onClick={() => router.push("/dashboard/seller")}>Go to seller dashboard</Button> : <p className="text-sm text-muted-foreground">Your application is being reviewed.</p>}</div> : <form onSubmit={submit} className="mt-8 space-y-5 rounded-xl border border-border bg-card p-6"><Field label="Store name" value={form.storeName} onChange={(value) => setForm({ ...form, storeName: value })} required /><Field label="Phone" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} required /><Field label="Portfolio URL (optional)" value={form.portfolioUrl} onChange={(value) => setForm({ ...form, portfolioUrl: value })} type="url" /><div className="space-y-2"><label htmlFor="store-description" className="text-sm font-medium">Store description</label><textarea id="store-description" required maxLength={1000} value={form.storeDescription} onChange={(event) => setForm({ ...form, storeDescription: event.target.value })} rows={5} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" /></div>{error ? <p className="text-sm text-destructive">{error}</p> : null}<Button type="submit" disabled={isSaving}>{isSaving ? "Submitting..." : application ? "Resubmit application" : "Submit application"}</Button></form>}</section></main>;
}

function Field({ label, value, onChange, required = false, type = "text" }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; type?: string }) { const id = label.toLowerCase().replace(/[^a-z]+/g, "-"); return <div className="space-y-2"><label htmlFor={id} className="text-sm font-medium">{label}</label><input id={id} type={type} required={required} value={value} onChange={(event) => onChange(event.target.value)} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring" /></div>; }
function StatusBadge({ status }: { status: Application["status"] }) { return <span className={`rounded-full px-3 py-1 text-xs font-medium ${status === "approved" ? "bg-emerald-100 text-emerald-700" : status === "rejected" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>{status[0].toUpperCase() + status.slice(1)}</span>; }
