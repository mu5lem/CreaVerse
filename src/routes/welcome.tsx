import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BookLogo } from "@/components/BookLogo";
import { BrandedLoader } from "@/components/BrandedLoader";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { brand } from "@/lib/brand";
import { normalizeUsername } from "@/lib/identity";

export const Route = createFileRoute("/welcome")({
  head: () => ({
    meta: [{ title: "Finish your profile — CreaVerse" }, { name: "robots", content: "noindex" }],
  }),
  component: WelcomePage,
});

const inputCls =
  "w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

function WelcomePage() {
  const navigate = useNavigate();
  const { user, profile, loading, refreshProfile } = useAuth();
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [school, setSchool] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/auth" });
    else if (profile?.onboarded) navigate({ to: "/student/dashboard" });
  }, [loading, user, profile, navigate]);

  useEffect(() => {
    if (!profile) return;
    setUsername((v) => v || profile.username || "");
    setFullName((v) => v || profile.full_name || "");
    setSchool((v) => v || profile.school || "");
  }, [profile]);

  if (loading || !profile) return <BrandedLoader />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!agreed) {
      toast.error("Please agree to the Privacy Policy and Terms of Service to continue.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.rpc("complete_profile", {
      _username: normalizeUsername(username),
      _full_name: fullName,
      _school: school,
    });
    if (error) {
      toast.error(error.message);
      setSaving(false);
      return;
    }
    await refreshProfile();
    toast.success(`Welcome to ${brand.name}!`);
    navigate({ to: "/student/dashboard" });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-6 py-8">
        <BookLogo size={32} className="text-[var(--color-ink)]" />
        <span className="font-display text-xl font-semibold text-foreground">{brand.name}</span>
      </div>
      <div className="mx-auto max-w-md px-6 py-8">
        <h1 className="text-center font-display text-4xl font-semibold tracking-tight text-foreground">
          One last step
        </h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Choose your username and confirm your name. Signed in as {profile.email}.
        </p>
        <form
          onSubmit={submit}
          className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Username
            <input
              required
              minLength={3}
              maxLength={24}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`${inputCls} mt-1.5 normal-case tracking-normal`}
              placeholder="yourname"
              autoComplete="username"
            />
          </label>
          <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Full name
            <input
              required
              maxLength={100}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={`${inputCls} mt-1.5 normal-case tracking-normal`}
              autoComplete="name"
            />
          </label>
          <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
            School (optional)
            <input
              maxLength={150}
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className={`${inputCls} mt-1.5 normal-case tracking-normal`}
            />
          </label>
          <label className="flex items-start gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-input"
            />
            <span>
              I agree to the{" "}
              <a href="/privacy" className="font-medium text-foreground underline">
                Privacy Policy
              </a>{" "}
              and{" "}
              <a href="/terms" className="font-medium text-foreground underline">
                Terms of Service
              </a>
              .
            </span>
          </label>
          <button
            type="submit"
            disabled={saving || !agreed}
            className="w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}
