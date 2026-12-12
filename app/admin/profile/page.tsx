import type { Metadata } from "next";
import { PasswordForm } from "@/components/account/PasswordForm";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/components/admin/guard";

export const metadata: Metadata = {
  title: "Profile",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.node;

  return (
    <AdminShell active="profile" title="Profile" email={gate.email}>
      <PasswordForm email={gate.email} look="admin" />
    </AdminShell>
  );
}
