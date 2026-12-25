import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DetailsForm } from "@/components/account/DetailsForm";
import { PasswordForm } from "@/components/account/PasswordForm";
import { RedesignShell, Wrap } from "@/components/redesign/RedesignShell";
import { getCurrentUser } from "@/lib/auth";
import { getProfileDetails } from "@/lib/profile";

export const metadata: Metadata = {
  title: "Profile",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent("/members/profile")}`);
  if (user.role === "admin") redirect("/admin/profile");
  const details = await getProfileDetails();

  return (
    <RedesignShell>
      <Wrap>
        <div className="acct-pagebar">
          <h1>Profile</h1>
          <div className="acct-who">
            <b>{user.email ?? "Signed in"}</b>
            <Link className="tlink acct-tlink-quiet" href="/members">
              Back to your letters and gifts
            </Link>
          </div>
        </div>
        <div style={{ paddingBottom: "clamp(56px, 8vw, 110px)" }}>
          <div className="flex flex-col gap-14">
            {details && <DetailsForm details={details} look="paper" />}
            <PasswordForm email={user.email} look="paper" />
          </div>
        </div>
      </Wrap>
    </RedesignShell>
  );
}
