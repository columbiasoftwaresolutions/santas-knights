"use server";

import { validateAdultDob } from "@/lib/dob";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type DetailsState = { error?: string; ok?: boolean };

const FAILED = "We couldn't save your details. Please try again.";

/**
 * Update the signed-in user's phone, birth month/year and zip code (any role).
 * The account always comes from the session, never the form.
 *
 * `profiles` has no self-update policy on purpose, since the same row holds
 * `role`. So this writes with the secret key, and only ever these columns.
 */
export async function updateDetails(
  _prev: DetailsState,
  formData: FormData,
): Promise<DetailsState> {
  const phone = String(formData.get("phone") ?? "").trim();
  const zipcode = String(formData.get("zipcode") ?? "").trim();
  const dob = `${formData.get("birth_year") ?? ""}-${formData.get("birth_month") ?? ""}-01`;

  if (!phone) return { error: "Please enter your phone number." };
  if (!zipcode) return { error: "Please enter your home zip code." };
  if (phone.length > 40) return { error: "That phone number is too long." };
  if (zipcode.length > 20) return { error: "That zip code is too long." };
  const dobError = validateAdultDob(dob, "You must be 18 or older to have an account.");
  if (dobError) return { error: dobError };
  if (!isSupabaseConfigured()) return { error: "Accounts aren't available yet." };

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You've been signed out. Please log in again." };

  const admin = createSupabaseAdminClient();
  if (!admin) return { error: "Accounts aren't available yet." };

  const { data, error } = await admin
    .from("profiles")
    .update({ phone, zipcode, dob })
    .eq("id", user.id)
    .select("id");
  if (error || !data.length) {
    console.error("Profile details update failed:", error?.message ?? "no profile row");
    return { error: FAILED };
  }
  return { ok: true };
}
