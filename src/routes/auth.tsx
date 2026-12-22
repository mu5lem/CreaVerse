import { getHomeHint, ROLE_HOME } from "@/lib/home-hint";
import { BrandedLoader } from "@/components/BrandedLoader";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BookLogo } from "@/components/BookLogo";
import { supabase } from "@/integrations/supabase/client";

import { useAuth } from "@/hooks/useAuth";
import { brand } from "@/lib/brand";
import { looksLikeEmail, normalizeUsername } from "@/lib/identity";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: "signin" | "signup" } => ({
    mode: s.mode === "signin" || s.mode === "signup" ? s.mode : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign In or Sign Up — CreaVerse" },
      {
        name: "description",
        content:
          "Sign in or create a CreaVerse account with email and a verification code, or continue with Google. An account is required for Classroom; AI Mentor, CreaLab and the Extras (CreaMind, Outreach) are open without signing in.",
      },
      { property: "og:title", content: "Sign In — CreaVerse" },
      { property: "og:description", content: "Access your CreaVerse learning account." },
      { property: "og:url", content: "/auth" },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
    ],
    links: [
      { rel: "canonical", href: "/auth" },
      // Google sign-in leaves through the Supabase server and then Google: open those
      // connections while the person is still choosing, so the click is not slowed by setup.
      ...(import.meta.env.VITE_SUPABASE_URL
        ? [{ rel: "preconnect", href: import.meta.env.VITE_SUPABASE_URL as string }]
        : []),
      { rel: "preconnect", href: "https://accounts.google.com" },
    ],
  }),
  component: AuthPage,
});

type View = "form" | "verify" | "forgot" | "reset";

function AuthPage() {
  const { mode = "signin" } = Route.useSearch();
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();

  const [view, setView] = useState<View>("form");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [school, setSchool] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Leaving for Google and pressing Back restores this page from the browser cache
  // with the "busy" state still set — reset it.
  useEffect(() => {
    const reset = () => setGoogleBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // Coming back from Google: the address carries a code or token while the session is set up.
  const [returningFromGoogle] = useState(() => {
    if (typeof window === "undefined") return false;
    const { search, hash } = window.location;
    return /[?&]code=/.test(search) || /access_token=/.test(hash);
  });
  // A person who signed in on this device before: their session is being restored, so the
  // form must not flash while we find out.
  const [knownDevice] = useState(() => getHomeHint() !== null);

  useEffect(() => {
    if (!profile) {
      // A returning person on this device: start opening their home the moment the session is
      // ready, while the profile loads. The home page still checks the role before showing.
      const hint = getHomeHint();
      if (user && hint) navigate({ to: hint });
      return;
    }
    navigate({ to: profile.onboarded === false ? "/welcome" : ROLE_HOME[profile.role] });
  }, [user, profile, navigate]);

  const fail = (err: unknown, fallback: string) => {
    const msg = err instanceof Error ? err.message.trim() : "";
    toast.error(msg && !msg.startsWith("{") ? msg : fallback);
  };

  const sendSignupCode = async () => {
    const { error } = await supabase.auth.resend({ type: "signup", email: email.trim() });
    if (error) throw error;
    setCooldown(60);
  };

  const handleSignup = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!looksLikeEmail(cleanEmail)) throw new Error("Enter a valid email address");
    if (password.length < 8) throw new Error("Password must be at least 8 characters");
    const uname = normalizeUsername(username);
    if (uname.length < 3)
      throw new Error("Username must be at least 3 characters (letters, numbers, . _ -)");
    if (!fullName.trim()) throw new Error("Please enter your full name");
    const { data: free } = await supabase.rpc("username_available", { _u: uname });
    if (!free) throw new Error(`The username "${uname}" is not available — try another.`);
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { full_name: fullName.trim(), username: uname, school: school.trim() },
        emailRedirectTo: `${window.location.origin}/auth`,
      },
    });
    if (error) throw error;
    if (data.user && (data.user.identities?.length ?? 0) === 0) {
      throw new Error("This email is already registered. Sign in instead, or use Forgot password.");
    }
    setEmail(cleanEmail);
    setCode("");
    setCooldown(60);
    setView("verify");
    toast.success("We sent a verification code to your email.");
  };

  const handleSignin = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!looksLikeEmail(cleanEmail)) throw new Error("Enter the email address you signed up with");
    const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error) {
      if (/not confirmed/i.test(error.message)) {
        setEmail(cleanEmail);
        setCode("");
        await sendSignupCode();
        setView("verify");
        toast.message("Please verify your email first — we sent you a new code.");
        return;
      }
      throw new Error("Wrong email or password");
    }
    toast.success("Welcome back!");
    await refreshProfile();
  };

  const handleVerify = async () => {
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "signup",
    });
    if (error) throw new Error("That code is wrong or has expired. Request a new one.");
    toast.success(`Welcome to ${brand.name}!`);
    await refreshProfile();
  };

  const handleForgot = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!looksLikeEmail(cleanEmail)) throw new Error("Enter a valid email address");
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail);
    if (error) throw error;
    setEmail(cleanEmail);
    setCode("");
    setPassword("");
    setCooldown(60);
    setView("reset");
    toast.success("If that email has an account, we sent a code to it.");
  };

  const handleReset = async () => {
    if (password.length < 8) throw new Error("Password must be at least 8 characters");
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "recovery",
    });
    if (error) throw new Error("That code is wrong or has expired. Request a new one.");
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) throw updateError;
    toast.success("Password updated. You're signed in.");
    await refreshProfile();
  };

  const handleGoogle = async () => {
    if (googleBusy) return;
    setGoogleBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth` },
    });
    if (error) {
      toast.error("Google sign-in failed. Please try again.");
      setGoogleBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (view === "form" && isSignup && !agreed) {
      toast.error("Please agree to the Privacy Policy and Terms of Service to continue.");
      return;
    }
    setSubmitting(true);
    try {
      if (view === "verify") await handleVerify();
      else if (view === "forgot") await handleForgot();
      else if (view === "reset") await handleReset();
      else if (isSignup) await handleSignup();
      else await handleSignin();
    } catch (err) {
      fail(err, "We couldn't complete that right now. Please try again in a few minutes.");
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    if (cooldown > 0) return;
    try {
      if (view === "verify") await sendSignupCode();
      else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
        if (error) throw error;
        setCooldown(60);
      }
      toast.success("A new code is on its way.");
    } catch (err) {
      fail(err, "Couldn't send a new code. Try again shortly.");
    }
  };

  const heading =
    view === "verify"
      ? "Check your email"
      : view === "forgot"
        ? "Reset your password"
        : view === "reset"
          ? "Enter your code"
          : isSignup
            ? "Create your account"
            : "Welcome back";
  const sub =
    view === "verify"
      ? `Enter the code we sent to ${email}.`
      : view === "forgot"
        ? "We'll email you a code to set a new password."
        : view === "reset"
          ? `Enter the code sent to ${email} and choose a new password.`
          : isSignup
            ? "Sign up with your email — we'll verify it with a code."
            : "Sign in for Classroom and your saved account features.";
  const submitLabel =
    view === "verify"
      ? "Verify email"
      : view === "forgot"
        ? "Send code"
        : view === "reset"
          ? "Set new password"
          : isSignup
            ? "Create account"
            : "Sign in";

  // Show a loader, not the sign-in form, while Google's answer is turned into a session.
  if ((returningFromGoogle || knownDevice) && !profile && (authLoading || user)) {
    return <BrandedLoader label="Signing you in" />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8">
        <Link to="/" className="flex items-center gap-3">
          <BookLogo size={32} className="text-[var(--color-ink)]" />
          <span className="font-display text-xl font-semibold text-foreground">{brand.name}</span>
        </Link>
        <Link
          to="/"
          className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition hover:bg-secondary"
        >
          Back home
        </Link>
      </div>

      <div className="mx-auto flex max-w-md flex-col items-stretch px-6 py-12">
        <div className="mb-8 text-center">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground">
            {heading}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{sub}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          {(view === "form" || view === "forgot") && (
            <Field label="Email">
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={254}
                className={inputCls}
                placeholder="you@example.com"
              />
            </Field>
          )}

          {(view === "verify" || view === "reset") && (
            <Field label="Verification code">
              <input
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 10))}
                className={`${inputCls} text-center text-lg tracking-[0.4em]`}
                placeholder="••••••"
              />
            </Field>
          )}

          {(view === "form" || view === "reset") && (
            <Field label={view === "reset" ? "New password" : "Password"}>
              <input
                type="password"
                required
                minLength={8}
                autoComplete={isSignup || view === "reset" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
                placeholder="At least 8 characters"
              />
            </Field>
          )}

          {view === "form" && isSignup && (
            <>
              <Field label="Username">
                <input
                  required
                  minLength={3}
                  maxLength={24}
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={inputCls}
                  placeholder="yourname"
                />
              </Field>
              <Field label="Full name">
                <input
                  required
                  maxLength={100}
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputCls}
                  placeholder="Your full name"
                />
              </Field>
              <Field label="School (optional)">
                <input
                  maxLength={150}
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  className={inputCls}
                  placeholder="School, college or academy"
                />
              </Field>
              <label className="flex items-start gap-2 rounded-lg border border-border bg-[var(--color-parchment)]/40 p-3 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-input"
                />
                <span>
                  I agree to the{" "}
                  <Link
                    to="/privacy"
                    className="font-medium text-foreground underline underline-offset-2"
                  >
                    Privacy Policy
                  </Link>{" "}
                  and{" "}
                  <Link
                    to="/terms"
                    className="font-medium text-foreground underline underline-offset-2"
                  >
                    Terms of Service
                  </Link>
                  .
                </span>
              </label>
            </>
          )}

          {view === "form" && !isSignup && (
            <button
              type="button"
              onClick={() => setView("forgot")}
              className="text-xs font-medium text-muted-foreground underline-offset-4 hover:underline"
            >
              Forgot password?
            </button>
          )}

          <button
            type="submit"
            disabled={submitting || (view === "form" && isSignup && !agreed)}
            className="w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? "Working…" : submitLabel}
          </button>

          {(view === "verify" || view === "reset") && (
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <button
                type="button"
                onClick={resend}
                disabled={cooldown > 0}
                className="font-medium underline-offset-4 hover:underline disabled:no-underline disabled:opacity-60"
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </button>
              <button
                type="button"
                onClick={() => setView("form")}
                className="font-medium underline-offset-4 hover:underline"
              >
                Back
              </button>
            </div>
          )}
          {view === "forgot" && (
            <button
              type="button"
              onClick={() => setView("form")}
              className="w-full text-center text-xs font-medium text-muted-foreground underline-offset-4 hover:underline"
            >
              Back to sign in
            </button>
          )}
        </form>

        {view === "form" && (
          <>
            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              or
              <span className="h-px flex-1 bg-border" />
            </div>
            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleBusy}
              className="flex w-full items-center justify-center gap-3 rounded-full border border-border bg-card px-5 py-3 text-sm font-medium text-foreground transition hover:bg-secondary disabled:opacity-60"
            >
              <GoogleIcon />
              {googleBusy ? "Opening Google…" : "Continue with Google"}
            </button>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              By continuing with Google you agree to our{" "}
              <Link to="/privacy" className="underline underline-offset-2">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link to="/terms" className="underline underline-offset-2">
                Terms
              </Link>
              .
            </p>

            <div className="mt-6 text-center text-sm text-muted-foreground">
              {isSignup ? (
                <>
                  Already have an account?{" "}
                  <Link
                    to="/auth"
                    search={{ mode: "signin" }}
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    Sign in
                  </Link>
                </>
              ) : (
                <>
                  New here?{" "}
                  <Link
                    to="/auth"
                    search={{ mode: "signup" }}
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    Create an account
                  </Link>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground outline-none transition focus:border-[var(--color-ember)] focus:ring-2 focus:ring-[var(--color-ember)]/20 disabled:opacity-60";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.5-4.1 7-10.2 7-17.6z"
      />
      <path
        fill="#FBBC05"
        d="M10.5 28.7a14.500 14.500 0 0 1 0-9.400l-7.900-6.100a24 24 0 0 0 0 21.600l7.900-6.100z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.600-5.900c-2.100 1.400-4.900 2.300-8.300 2.300-6.300 0-11.600-4-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z"
      />
    </svg>
  );
}
