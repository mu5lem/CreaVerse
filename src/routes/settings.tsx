import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ChevronDown, KeyRound, LogOut, ShieldAlert, Trash2 } from "lucide-react";
import { DashboardHeader } from "@/components/DashboardHeader";
import { BackButton } from "@/components/BackButton";
import { useConfirm } from "@/components/ConfirmDialog";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { deleteCurrentAccount } from "@/lib/account.functions";

type ThemePref = "system" | "light" | "dark";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — CreaVerse" },
      {
        name: "description",
        content: "Manage your CreaVerse account, password, preferences, and notifications.",
      },
      { property: "og:title", content: "Settings — CreaVerse" },
      { property: "og:description", content: "Manage CreaVerse preferences and account security." },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SettingsPage,
});

function applyTheme(theme: ThemePref) {
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const dark = theme === "dark" || (theme === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", dark);
  localStorage.setItem("creaverse:theme", theme);
}

const THEMES: ThemePref[] = ["system", "light", "dark"];

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground";

/** Light / Dark / System as one segmented control that fits any phone width. */
function ThemeControl({ value, onChange }: { value: ThemePref; onChange: (t: ThemePref) => void }) {
  return (
    <div
      role="radiogroup"
      aria-label="Appearance"
      className="grid grid-cols-3 rounded-full border border-border bg-background p-0.5 text-xs"
    >
      {THEMES.map((t) => (
        <button
          key={t}
          type="button"
          role="radio"
          aria-checked={value === t}
          onClick={() => onChange(t)}
          className={`press rounded-full px-3 py-1.5 font-medium capitalize transition ${value === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-2 text-sm text-foreground">
      <span>{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative h-5 w-9 shrink-0 rounded-full bg-border transition peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-background after:shadow after:transition peer-checked:after:translate-x-4"
      />
    </label>
  );
}

/** A section that stays folded until the person needs it. */
function Fold({
  icon,
  title,
  danger,
  children,
}: {
  icon: ReactNode;
  title: string;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      className={`group rounded-2xl border bg-card shadow-sm ${danger ? "border-destructive/30" : "border-border"}`}
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium text-foreground [&::-webkit-details-marker]:hidden">
        {icon}
        <span className="flex-1">{title}</span>
        <ChevronDown className="h-4 w-4 text-muted-foreground transition group-open:rotate-180" />
      </summary>
      <div className="border-t border-border px-4 py-4">{children}</div>
    </details>
  );
}

function SettingsPage() {
  const { profile, signOut, refreshProfile } = useAuth();
  const confirm = useConfirm();
  const deleteAccount = useServerFn(deleteCurrentAccount);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [theme, setTheme] = useState<ThemePref>("system");
  const [prefs, setPrefs] = useState({ assignment: true, submission: true, grade: true });
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) {
      const saved = localStorage.getItem("creaverse:theme");
      setTheme(saved === "light" || saved === "dark" ? saved : "system");
      return;
    }
    setFullName(profile.full_name ?? "");
    setPhone(profile.phone ?? "");
    const rawProfile = profile as typeof profile & {
      theme_preference?: ThemePref;
      notification_preferences?: Partial<typeof prefs> | null;
    };
    setTheme(
      rawProfile.theme_preference ??
        (localStorage.getItem("creaverse:theme") as ThemePref | null) ??
        "system",
    );
    setPrefs({
      assignment: true,
      submission: true,
      grade: true,
      ...(rawProfile.notification_preferences ?? {}),
    });
  }, [profile]);

  const saveProfile = async () => {
    if (!profile) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim() || null,
        phone: phone.trim() || null,
        theme_preference: theme,
        notification_preferences: prefs,
      } as never)
      .eq("id", profile.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    applyTheme(theme);
    toast.success("Settings saved");
    await refreshProfile();
  };

  const changePassword = async () => {
    if (!profile?.email) return toast.error("No account email on file.");
    if (!currentPassword) return toast.error("Enter your current password.");
    if (newPassword.length < 6) return toast.error("New password must be at least 6 characters.");
    if (newPassword !== confirmPassword)
      return toast.error("New password and confirmation do not match.");
    if (newPassword === currentPassword)
      return toast.error("New password must be different from the current one.");
    setChangingPw(true);
    // Verify the current password by attempting a fresh sign-in.
    const { error: verifyErr } = await supabase.auth.signInWithPassword({
      email: profile.email,
      password: currentPassword,
    });
    if (verifyErr) {
      setChangingPw(false);
      return toast.error("Current password is incorrect.");
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setChangingPw(false);
    if (error) return toast.error(error.message);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    toast.success("Password changed");
  };

  const deactivate = async () => {
    const ok = await confirm({
      title: "Deactivate account?",
      description: "Your access will be paused until an admin restores it.",
      confirmText: "Deactivate",
      destructive: true,
    });
    if (!ok) return;
    const { data, error } = await supabase.rpc("user_deactivate_account");
    const result = data as { success?: boolean; error?: string } | null;
    if (error || !result?.success)
      return toast.error(error?.message ?? result?.error ?? "Could not deactivate account");
    toast.success("Account deactivated");
    await signOut();
  };

  const removePermanently = async () => {
    let description =
      "This removes your profile, submissions, messages, journal entries, and sign-in account. This cannot be undone.";
    if (profile?.role === "teacher") {
      const { data: owned } = await supabase
        .from("classes")
        .select("class_code")
        .eq("teacher_id", profile.id);
      const codes = (owned ?? []).map((c) => c.class_code);
      if (codes.length > 0) {
        const { count } = await supabase
          .from("enrollments")
          .select("id", { count: "exact", head: true })
          .in("class_code", codes);
        description = `Warning: you are a Mentor. Deleting your account permanently deletes your ${codes.length} ${codes.length === 1 ? "class" : "classes"} and removes ${count ?? 0} ${count === 1 ? "student" : "students"} from them, together with all assignments, submissions, grades, chat messages and uploaded files. Your students lose this work and cannot get it back. ${description}`;
      }
    }
    const ok = await confirm({
      title: "Permanently delete account?",
      description,
      confirmText: "Delete forever",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteAccount({ data: undefined });
      toast.success("Account deleted");
      await signOut();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete account");
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader title="Settings" />
        <main className="mx-auto max-w-2xl px-4 pb-12 pt-4 sm:px-6">
          <BackButton to="/" />
          <p className="mb-4 mt-4 text-sm text-muted-foreground">
            Choose how CreaVerse looks on this device. You can use the learning features without an
            account; Classroom requires one.
          </p>
          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="mb-2 text-sm font-medium text-foreground">Appearance</div>
            <ThemeControl
              value={theme}
              onChange={(t) => {
                setTheme(t);
                applyTheme(t);
              }}
            />
          </section>
          <Link
            to="/auth"
            search={{ mode: "signup" }}
            className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            Create an account for Classroom
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Settings" role={profile.role} email={profile.email} />
      <main className="mx-auto max-w-2xl space-y-3 px-4 pb-12 pt-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm">
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Signed in as
            </div>
            <div className="truncate text-sm text-foreground">{profile.email}</div>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="press inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition hover:bg-secondary"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>

        <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="mb-2 text-sm font-medium text-foreground">Appearance</div>
          <ThemeControl
            value={theme}
            onChange={(t) => {
              setTheme(t);
              applyTheme(t);
            }}
          />
          <div className="mb-1 mt-4 text-sm font-medium text-foreground">Notifications</div>
          <div className="divide-y divide-border">
            <ToggleRow
              label="New assignments"
              checked={prefs.assignment}
              onChange={(v) => setPrefs({ ...prefs, assignment: v })}
            />
            <ToggleRow
              label="Student submissions"
              checked={prefs.submission}
              onChange={(v) => setPrefs({ ...prefs, submission: v })}
            />
            <ToggleRow
              label="Grades & feedback"
              checked={prefs.grade}
              onChange={(v) => setPrefs({ ...prefs, grade: v })}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="mb-2 text-sm font-medium text-foreground">Profile</div>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full name"
              aria-label="Full name"
              className={inputClass}
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone"
              aria-label="Phone"
              inputMode="tel"
              className={inputClass}
            />
          </div>
          <button
            type="button"
            onClick={saveProfile}
            disabled={saving}
            className="press mt-3 w-full rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60 sm:w-auto"
          >
            {saving ? "Saving…" : "Save settings"}
          </button>
        </section>

        <Fold icon={<KeyRound className="h-4 w-4 text-muted-foreground" />} title="Change password">
          <div className="grid gap-2">
            <input
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              aria-label="Current password"
              className={inputClass}
            />
            <input
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
              aria-label="New password"
              className={inputClass}
            />
            <input
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              aria-label="Confirm new password"
              className={inputClass}
            />
          </div>
          <button
            type="button"
            onClick={changePassword}
            disabled={changingPw}
            className="press mt-3 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            {changingPw ? "Updating…" : "Update password"}
          </button>
        </Fold>

        <Fold
          icon={<ShieldAlert className="h-4 w-4 text-destructive" />}
          title="Danger zone"
          danger
        >
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={deactivate}
              className="press inline-flex items-center gap-2 rounded-full border border-destructive/40 px-4 py-2 text-sm font-medium text-destructive"
            >
              <ShieldAlert className="h-4 w-4" /> Deactivate account
            </button>
            <button
              type="button"
              onClick={removePermanently}
              className="press inline-flex items-center gap-2 rounded-full bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground"
            >
              <Trash2 className="h-4 w-4" /> Delete forever
            </button>
          </div>
        </Fold>
      </main>
    </div>
  );
}
