import type { Metadata } from "next";
import { DetailsForm } from "@/components/account/DetailsForm";
import { PasswordForm } from "@/components/account/PasswordForm";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/components/admin/guard";
import { getProfileDetails } from "@/lib/profile";

export const metadata: Metadata = {
  title: "Profile",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.node;
  const details = await getProfileDetails();

  return (
    <AdminShell active="profile" title="Profile" email={gate.email}>
      <div className="flex flex-col gap-14">
        {details && <DetailsForm details={details} look="admin" />}
        <PasswordForm email={gate.email} look="admin" />
      </div>
    </AdminShell>
  );
}
