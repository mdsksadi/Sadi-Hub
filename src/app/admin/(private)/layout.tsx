import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin-nav";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { requireOwner } from "@/lib/auth/owner";
import { signOut } from "../login/actions";

export const dynamic = "force-dynamic";

const links = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/profile", label: "Profile" },
  { href: "/admin/portfolio", label: "Portfolio" },
  { href: "/admin/blog", label: "Blog" },
];

const financeLinks = [
  { href: "/admin/finance", label: "Overview" },
  { href: "/admin/finance/accounts", label: "Accounts" },
  { href: "/admin/finance/categories", label: "Categories" },
  { href: "/admin/finance/transactions", label: "Transactions" },
  { href: "/admin/finance/transfers", label: "Transfers" },
  { href: "/admin/finance/contacts", label: "Contacts" },
  { href: "/admin/finance/lending", label: "Lending" },
  { href: "/admin/finance/borrowing", label: "Borrowing" },
  { href: "/admin/finance/donations", label: "Donations" },
  { href: "/admin/finance/reports", label: "Reports" },
  { href: "/admin/finance/rates", label: "Exchange rates" },
];

const recordLinks = [
  { href: "/admin/property", label: "Property" },
  { href: "/admin/documents", label: "Documents" },
  { href: "/admin/audit-logs", label: "Audit logs" },
];

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const owner = await requireOwner();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="no-print bg-card/70 border-border/60 border-b p-4 backdrop-blur lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:overflow-y-auto lg:border-r lg:border-b-0">
        <Brand
          href="/admin/dashboard"
          name="Sadi Hub"
          tagline="Private admin"
          className="mb-6"
        />
        <AdminNav
          links={links}
          financeLinks={financeLinks}
          recordLinks={recordLinks}
        />
        <div className="border-border/60 mt-6 border-t pt-4">
          <Button asChild variant="outline" size="sm" className="w-full">
            <Link href="/">
              View site <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print border-border/60 bg-card/70 sticky top-0 z-40 flex items-center gap-3 border-b px-4 py-3 backdrop-blur lg:px-8">
          <div className="ml-auto text-right text-xs">
            <p className="flex items-center justify-end gap-1.5 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {owner.displayName}
            </p>
            <p className="text-muted-foreground">{owner.email}</p>
          </div>
          <ThemeToggle />
          <form action={signOut}>
            <Button type="submit" variant="outline" size="sm">
              Sign out
            </Button>
          </form>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
