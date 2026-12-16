"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useRef, useState } from "react";
import {
  Eye,
  EyeOff,
  ImagePlus,
  Link2,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import GoogleLoginButton from "@/components/auth/google-login-button";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [profileImageUrl, setProfileImageUrl] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!("image/jpeg" === file.type || "image/png" === file.type || "image/webp" === file.type)) {
      setError("Please choose a JPG, PNG, or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      setError("Image upload is not configured. Please try using an image URL.");
      return;
    }

    setError("");
    setIsUploading(true);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("Unable to read the selected image."));
        };
        reader.onerror = () => reject(new Error("Unable to read the selected image."));
        reader.readAsDataURL(file);
      });

      const response = await fetch(`${apiUrl}/api/upload/image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl, contentType: file.type }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        url?: string;
        message?: string;
      };

      if (!response.ok || !result.url) {
        throw new Error(result.message || "Unable to upload the selected image.");
      }

      setProfileImageUrl(result.url);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload the selected image.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleImageUrlChange = (value: string) => {
    setProfileImageUrl(value);
    setError("");
  };

  const removeProfileImage = () => {
    setProfileImageUrl("");
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setError("Password must contain at least one uppercase letter.");
      return;
    }

    if (!/[a-z]/.test(password)) {
      setError("Password must contain at least one lowercase letter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }

    if (profileImageUrl.trim()) {
      try {
        const imageUrl = new URL(profileImageUrl.trim());
        if (imageUrl.protocol !== "http:" && imageUrl.protocol !== "https:") {
          setError("Profile photo URL must start with http:// or https://.");
          return;
        }
      } catch {
        setError("Please enter a valid profile photo URL.");
        return;
      }
    }

    setIsLoading(true);

    try {
      const result = await authClient.signUp.email({
        name,
        email,
        password,
        image: profileImageUrl.trim() || undefined,
        callbackURL: window.location.origin,
      });

      if (result.error) {
        setError(result.error.message || "Unable to create your account. Please try again.");
        return;
      }

      router.push("/");
    } catch {
      setError("Unable to create your account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-background text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-32 top-1/4 size-[28rem] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute right-0 top-0 size-[32rem] rounded-full bg-accent/40 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 size-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-border/40" />
        <div className="absolute left-1/2 top-1/2 size-[48rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-border/25" />
      </div>

      <div className="mx-auto grid min-h-screen w-full max-w-7xl items-center gap-12 px-6 py-12 sm:px-10 lg:grid-cols-[1fr_25rem] lg:gap-20 lg:px-16">
        <section className="hidden max-w-2xl lg:block">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground backdrop-blur-sm">
            <span className="size-2 rounded-full bg-primary" />
            AI-powered digital marketplace
          </div>

          <h1 className="max-w-xl text-5xl font-semibold tracking-tight text-foreground xl:text-7xl">
            Join the creator
            <br />
            community.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground xl:text-lg">
            Access your vendor dashboard, download premium assets, and grow your
            digital business.
          </p>

          <div className="mt-10 max-w-md rounded-2xl border border-border bg-card/60 p-5 backdrop-blur-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Creator network
            </p>
            <div className="mt-4 grid grid-cols-3 divide-x divide-border">
              <div className="pr-4">
                <p className="text-2xl font-semibold text-foreground">5,000+</p>
                <p className="mt-1 text-sm text-muted-foreground">Vendors</p>
              </div>
              <div className="px-4">
                <p className="text-2xl font-semibold text-foreground">24,000+</p>
                <p className="mt-1 text-sm text-muted-foreground">Assets</p>
              </div>
              <div className="pl-4">
                <p className="text-2xl font-semibold text-foreground">100%</p>
                <p className="mt-1 text-sm text-muted-foreground">Secure</p>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full">
          <div className="rounded-3xl border border-border bg-card/75 p-6 shadow-2xl shadow-primary/5 backdrop-blur-xl sm:p-8">
            <div className="text-center">
              <h2 className="text-3xl font-semibold tracking-tight text-card-foreground">
                Create Your Account
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Start building your PixelMart journey
              </p>
            </div>

            <div className="mt-6 space-y-3 [&>button]:h-10 [&>button]:w-full [&>button]:rounded-full [&>button]:border [&>button]:border-border [&>button]:bg-secondary/60 [&>button]:text-secondary-foreground [&>button]:transition-colors [&>button]:hover:bg-secondary [&>button]:disabled:opacity-60">
              <GoogleLoginButton />
            </div>

            <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              <span>or sign up with email</span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="profile-image-url" className="text-sm font-medium text-card-foreground">
                  Profile Photo
                </label>
                <div className="flex gap-2">
                  <div className="relative min-w-0 flex-1">
                    <Link2
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <input
                      id="profile-image-url"
                      name="profileImageUrl"
                      type="url"
                      value={profileImageUrl}
                      onChange={(event) => handleImageUrlChange(event.target.value)}
                      placeholder="Paste image URL"
                      className="h-11 w-full rounded-xl border border-input bg-input/20 pl-10 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="h-11 shrink-0 px-3"
                    aria-label="Upload profile photo"
                  >
                    {isUploading ? (
                      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Upload className="size-4" aria-hidden="true" />
                    )}
                    <span className="sr-only sm:not-sr-only sm:ml-2">Upload</span>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Use a URL or upload a JPG, PNG, or WEBP image up to 5 MB.
                </p>

                {profileImageUrl ? (
                  <div className="relative mt-3 flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-2">
                    <img
                      src={profileImageUrl}
                      alt="Profile photo preview"
                      className="size-14 rounded-lg object-cover"
                    />
                    <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                      {profileImageUrl}
                    </p>
                    <button
                      type="button"
                      onClick={removeProfileImage}
                      aria-label="Remove profile photo"
                      className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-xl border border-dashed border-border p-3 text-xs text-muted-foreground">
                    <ImagePlus className="size-4" aria-hidden="true" />
                    <span>Your profile photo preview will appear here.</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-card-foreground">
                  Full Name
                </label>
                <div className="relative">
                  <UserRound
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your full name"
                    className="h-11 w-full rounded-xl border border-input bg-input/20 pl-10 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-card-foreground">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="name@example.com"
                    className="h-11 w-full rounded-xl border border-input bg-input/20 pl-10 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>

              <PasswordField
                id="password"
                label="Password"
                value={password}
                visible={showPassword}
                autoComplete="new-password"
                onChange={setPassword}
                onToggle={() => setShowPassword((visible) => !visible)}
              />

              <PasswordField
                id="confirm-password"
                label="Confirm Password"
                value={confirmPassword}
                visible={showConfirmPassword}
                autoComplete="new-password"
                onChange={setConfirmPassword}
                onToggle={() => setShowConfirmPassword((visible) => !visible)}
              />

              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}

              <Button type="submit" size="lg" disabled={isLoading} className="h-11 w-full rounded-full">
                {isLoading ? "Creating account..." : "Create Account"}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

type PasswordFieldProps = {
  id: string;
  label: string;
  value: string;
  visible: boolean;
  autoComplete: string;
  onChange: (value: string) => void;
  onToggle: () => void;
};

function PasswordField({
  id,
  label,
  value,
  visible,
  autoComplete,
  onChange,
  onToggle,
}: PasswordFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-card-foreground">
        {label}
      </label>
      <div className="relative">
        <LockKeyhole
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Enter your password"
          className="h-11 w-full rounded-xl border border-input bg-input/20 pl-10 pr-11 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="button"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {visible ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
        </button>
      </div>
    </div>
  );
}
