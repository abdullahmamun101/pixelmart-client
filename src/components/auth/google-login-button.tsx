"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function GoogleLoginButton() {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoading(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/auth/callback${window.location.search}`,
      });

      if (result.error) {
        console.error("Google login failed:", result.error);
      }
    } catch (error) {
      console.error("Google login failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button type="button" onClick={handleGoogleLogin} disabled={isLoading}>
      {isLoading ? "Loading..." : "Continue with Google"}
    </button>
  );
}
