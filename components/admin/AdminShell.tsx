import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";
import { signOut } from "@/app/admin/actions";

/** Admin navigation tabs. `key` matches the `active` prop on each page.
 *  Training ops (classes, signups, check-in, videos, grants) live in the
 *  gladiators.nyc admin, not here. */
const TABS: { key: string; label: string; href: string }[] = [
  { key: "letters", label: "Letters", href: "/admin" },
  { key: "donations", label: "Donations", href: "/admin/donations" },
  { key: "inbox", label: "Inbox", href: "/admin/inbox" },
  { key: "users", label: "Users", href: "/admin/users" },
  { key: "profile", label: "Profile", href: "/admin/profile" },
];

/**
 * Dark admin chrome shared by every /admin/* page: title, identity, tab nav,
 * sign-out. Pages pass their `active` tab key, a `title`, and their content.
 */
export function AdminShell({
  active,
  title,
  email,
  children,
}: {
  active: string;
  title: string;
  email: string | null;
  children: React.ReactNode;
}) {
  return (
    <section className="min-h-screen bg-paper py-[46px] text-ink">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold tracking-[0.1em] text-red uppercase">
              Signed in as {email ?? "admin"}
            </p>
            <h1 className="mt-2 font-display text-h2 font-black uppercase">{title}</h1>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="cursor-pointer border-[1.5px] border-red bg-transparent px-5 py-[10px] text-[14px] font-bold tracking-[0.04em] text-red uppercase transition-colors hover:bg-red hover:text-paper"
            >
              Sign out
            </button>
          </form>
        </div>

        {/* Editorial underline tab bar — square geometry, color + rule for
            hierarchy (no pills). Scrolls horizontally only (never vertically). */}
        <nav className="mt-8 flex gap-7 overflow-x-auto overflow-y-hidden border-b border-line">
          {TABS.map((tab) => (
            <Link
              key={tab.key}
              href={tab.href}
              className={cn(
                "-mb-px shrink-0 border-b-2 pt-1 pb-3 text-[12.5px] font-bold tracking-[0.08em] whitespace-nowrap uppercase transition-colors",
                tab.key === active
                  ? "border-red text-ink"
                  : "border-transparent text-muted hover:text-ink",
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <div className="mt-8">{children}</div>
      </Container>
    </section>
  );
}

export { adminField, adminLabel } from "@/components/admin/fields";
