"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { usePasswordStrength } from "@/hooks/usePasswordStrength";

export default function AuthModal({ isOpen, onClose, supabase }) {
  const [authMode, setAuthMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const strength = usePasswordStrength(password);

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo:
          window.location.origin /* never accept user-controlled input here — open redirect risk */,
      },
    });
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    let result;
    if (authMode === "signup") {
      result = await supabase.auth.signUp({ email, password });
    } else {
      result = await supabase.auth.signInWithPassword({ email, password });
    }

    if (result.error) {
      setAuthError(
        authMode === "signup"
          ? "Could not create account. Please check your details and try again."
          : "Invalid email or password. Please try again."
      );
    } else {
      onClose();
      if (authMode === "signup") {
        toast.success("Signup successful! Please check your email for verification.");
      }
    }
    setAuthLoading(false);
  };

  const inputClass =
    "w-full h-10 bg-background border rounded-lg px-3 text-sm outline-none focus:border-ring transition-colors placeholder:text-faint";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={authMode === "login" ? "Log in to ArenaDraft" : "Create an account"}
      description="Save drafts and share them with your team."
      className="max-w-sm"
    >
      <form onSubmit={handleAuthSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-medium text-muted-foreground mb-1.5"
          >
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label
            htmlFor="auth-password"
            className="block text-xs font-medium text-muted-foreground mb-1.5"
          >
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder="••••••••"
          />
          {authMode === "signup" && strength && (
            <div className="mt-2 space-y-1">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div
                    key={n}
                    className={`h-1 flex-1 rounded-full transition-colors ${n <= strength.level ? strength.color : "bg-input"}`}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{strength.label}</p>
            </div>
          )}
        </div>

        {authError && (
          <div className="text-destructive text-xs border border-destructive/30 p-2.5 rounded-lg">
            {authError}
          </div>
        )}

        <button
          type="submit"
          disabled={authLoading}
          className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {authLoading ? "Please wait…" : authMode === "login" ? "Log in" : "Create account"}
        </button>
      </form>

      <div className="relative py-5 flex items-center justify-center">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t" />
        </div>
        <span className="relative bg-card px-3 text-xs text-faint">or</span>
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        className="w-full h-10 border border-input hover:bg-white/5 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2.5"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4"
          fill="currentColor"
          aria-label="Google"
          role="img"
        >
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
        Continue with Google
      </button>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={() => {
            setAuthMode(authMode === "login" ? "signup" : "login");
            setAuthError("");
          }}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          {authMode === "login" ? "No account yet? Sign up" : "Already have an account? Log in"}
        </button>
      </div>
    </Modal>
  );
}
