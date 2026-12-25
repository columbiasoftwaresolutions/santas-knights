import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type ProfileDetails = { phone: string; zipcode: string; dob: string };

/** The signed-in user's editable details, or null when they can't be read. */
export async function getProfileDetails(): Promise<ProfileDetails | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("phone, zipcode, dob")
    .eq("id", user.id)
    .maybeSingle();
  if (error) console.error("Profile details read failed:", error.message);
  return data;
}
