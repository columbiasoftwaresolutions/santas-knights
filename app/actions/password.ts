"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type PasswordState = { error?: string; ok?: boolean };

const TOO_MANY = "Too many tries. Wait a minute and try again.";
const FAILED = "We couldn't change your password. Please try again.";

/**
 * Change the signed-in user's password (any role). The account always comes
 * from the session, never the form.
 *
 * Signing in with the current password is what proves it: a session cookie alone
 * must not be enough to take over an account. It also makes the session fresh,
 * which Supabase can require before a password update. The update then signs the
 * user out everywhere but here.
 */
export async function changePassword(
  _prev: PasswordState,
  formData: FormData,
): Promise<PasswordState> {
  const current = String(formData.get("current_password") ?? "");
  const password = String(formData.get("new_password") ?? "");
  const confirm = String(formData.get("confirm_password") ?? "");

  if (!current || !password || !confirm) return { error: "Please fill in all three fields." };
  if (password !== confirm) return { error: "Those new passwords don't match." };
  if (password === current) return { error: "Your new password has to be different." };
  if (!isSupabaseConfigured()) return { error: "Accounts aren't available yet." };

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { error: "You've been signed out. Please log in again." };

  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: current,
  });
  if (verifyError) {
    if (verifyError.status === 429) return { error: TOO_MANY };
    if (verifyError.code === "invalid_credentials")
      return { error: "That isn't your current password." };
    console.error("Password check failed:", verifyError.message);
    return { error: FAILED };
  }

  const { error } = await supabase.auth.updateUser({ password, current_password: current });
  if (error) {
    if (error.status === 429) return { error: TOO_MANY };
    if (error.code === "same_password") return { error: "Your new password has to be different." };
    // Supabase's own wording carries the project's length/strength rule.
    if (error.code === "weak_password") return { error: error.message };
    console.error("Password change failed:", error.message);
    return { error: FAILED };
  }

  return { ok: true };
}
