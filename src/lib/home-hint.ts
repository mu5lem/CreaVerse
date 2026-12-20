import type { Role } from "@/hooks/useAuth";

/** Where each role lives. */
export const ROLE_HOME: Record<Role, string> = {
  student: "/student/dashboard",
  teacher: "/mentor-studio",
  admin: "/admin/dashboard",
};

const KEY = "creaverse:home";

/** Remember the signed-in user's home so the app can open straight onto it next time. */
export function rememberHome(role: Role | null) {
  try {
    if (role) localStorage.setItem(KEY, ROLE_HOME[role]);
    else localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable: the normal redirect still works, just a moment later */
  }
}

/** The home remembered for this device, if any (only the known home paths are accepted). */
export function getHomeHint(): string | null {
  try {
    const h = localStorage.getItem(KEY);
    return h && (Object.values(ROLE_HOME) as string[]).includes(h) ? h : null;
  } catch {
    return null;
  }
}

/**
 * Runs in the page head before anything paints: a returning signed-in user who opens "/"
 * (for example the installed app) goes directly to their home instead of seeing the landing page.
 */
export const HOME_REDIRECT_SCRIPT = `try{var h=localStorage.getItem("${KEY}");if(h&&location.pathname==="/"&&${JSON.stringify(
  Object.values(ROLE_HOME),
)}.indexOf(h)>-1)location.replace(h)}catch(e){}`;
