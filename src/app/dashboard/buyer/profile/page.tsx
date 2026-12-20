"use client";
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import {
  EmptyState,
  Panel,
  StatusBadge,
  controlClass,
} from "@/components/dashboard/ui";
import { cn } from "@/lib/utils";

type Profile = {
  name: string;
  email: string;
  image?: string | null;
  phone?: string;
  bio?: string;
  role: string;
  status: string;
};

async function read(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Something went wrong.");
  return body;
}

async function fileData(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Unable to read image."));
    reader.onerror = () => reject(new Error("Unable to read image."));
    reader.readAsDataURL(file);
  });
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

export default function BuyerProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState({ name: "", image: "", phone: "", bio: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const body = await read(await fetch("/api/buyer/profile", { credentials: "include" }));
        const user = body.user as Profile;
        setProfile(user);
        setForm({
          name: user.name || "",
          image: user.image || "",
          phone: user.phone || "",
          bio: user.bio || "",
        });
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const chooseImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const image = await fileData(file);
      const body = await read(
        await fetch("/api/upload/image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ image, contentType: file.type }),
        })
      );
      setForm((current) => ({ ...current, image: body.url }));
      toast.success("Profile image uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const body = await read(
        await fetch("/api/buyer/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(form),
        })
      );
      setProfile(body.user);
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl" role="status">
        <div className="h-96 animate-pulse rounded-3xl bg-muted" />
        <span className="sr-only">Loading profile...</span>
      </div>
    );
  }

  if (!profile) {
    return (
      <EmptyState
        title="Unable to load profile"
        text="Please refresh the page and try again."
      />
    );
  }

  return (
    <section className="max-w-2xl">
      <Reveal>
        <Panel title="Profile" description="Manage your buyer profile.">
          <form onSubmit={save} className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-2xl font-bold text-accent-foreground ring-4 ring-primary/60">
                {form.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.image} alt="" className="size-full object-cover" />
                ) : (
                  form.name.slice(0, 1).toUpperCase()
                )}
              </div>
              <div>
                <label
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "cursor-pointer",
                    uploading && "pointer-events-none opacity-60"
                  )}
                >
                  {uploading ? (
                    <Loader2 className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload aria-hidden="true" />
                  )}
                  {uploading ? "Uploading..." : "Upload image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={uploading}
                    onChange={(event) => void chooseImage(event)}
                  />
                </label>
                <p className="mt-2 text-xs text-muted-foreground">JPG, PNG or WEBP, up to 5 MB.</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name">
                <input
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  className={`${controlClass} w-full`}
                />
              </Field>
              <Field label="Email">
                <input
                  readOnly
                  value={profile.email}
                  className={`${controlClass} w-full cursor-not-allowed bg-muted text-muted-foreground`}
                />
              </Field>
            </div>

            <Field label="Phone">
              <input
                maxLength={40}
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                className={`${controlClass} w-full`}
              />
            </Field>

            <Field label="Bio">
              <textarea
                maxLength={1000}
                rows={4}
                value={form.bio}
                onChange={(event) => setForm({ ...form, bio: event.target.value })}
                className={`${controlClass} h-auto w-full rounded-2xl py-3`}
              />
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-2xl bg-muted/60 px-4 py-3 text-sm">
                <span className="text-muted-foreground">Role</span>
                <span className="font-semibold capitalize">{profile.role}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-muted/60 px-4 py-3 text-sm">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={profile.status} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Role and status cannot be changed here.
            </p>

            <Button type="submit" size="lg" disabled={saving || uploading}>
              {saving ? "Saving..." : "Save profile"}
            </Button>
          </form>
        </Panel>
      </Reveal>
    </section>
  );
}
