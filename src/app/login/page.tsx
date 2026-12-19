"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import GoogleLoginButton from "@/components/auth/google-login-button";
import { AuthDivider, AuthShell } from "@/components/auth/auth-shell";
import { IconInput, PasswordInput } from "@/components/auth/auth-fields";
import { authClient } from "@/lib/auth-client";
import { getPostAuthPath, getUserRole } from "@/lib/auth-navigation";

export default function LoginPage() {
  const router = useRouter(); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [isLoading, setIsLoading] = useState(false); const [error, setError] = useState("");
  const showError = (message: string) => { setError(message); toast.error(message); };
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setError(""); setIsLoading(true); try { const result = await authClient.signIn.email({ email, password, callbackURL: window.location.origin }); if (result.error) { showError(result.error.message || "Unable to sign in. Please try again."); return; } const sessionResult = await authClient.getSession(); const role = getUserRole(sessionResult.data?.user); const redirect = new URLSearchParams(window.location.search).get("redirect"); toast.success("Welcome back!"); router.push(getPostAuthPath(role, redirect)); } catch { showError("Unable to sign in. Please check your details and try again."); } finally { setIsLoading(false); } };
  return <AuthShell eyebrow="Welcome back" title={< >Pick up where you{" "}<span className="inline-block -rotate-1 rounded-2xl bg-primary px-3 text-primary-foreground">left off.</span></>} description="Access your dashboard, download your purchases and manage your digital store.">
    <div className="text-center"><h2 className="font-display text-3xl font-bold">Welcome Back</h2><p className="mt-2 text-sm text-muted-foreground">Sign in to your PixelMart account</p></div>
    <div className="mt-6"><GoogleLoginButton /></div><AuthDivider>or sign in with email</AuthDivider>
    <form onSubmit={handleSubmit} className="space-y-5"><IconInput id="email" label="Email Address" icon={Mail} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" /><PasswordInput id="password" label="Password" value={password} onChange={setPassword} autoComplete="current-password" placeholder="••••••••••••" />{error ? <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p> : null}<Button type="submit" size="lg" disabled={isLoading} className="h-12 w-full">{isLoading ? "Signing in..." : "Sign In"}</Button></form>
    <p className="mt-6 text-center text-sm text-muted-foreground">Don&apos;t have an account?{" "}<Link href="/register" className="font-semibold text-foreground underline-offset-4 hover:underline">Sign Up Now!</Link></p>
  </AuthShell>;
}
