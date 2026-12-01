"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type NavLink = { href: string; label: string };

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavItem({
  link,
  pathname,
  nested = false,
}: {
  link: NavLink;
  pathname: string;
  nested?: boolean;
}) {
  const active = isActive(pathname, link.href);
  return (
    <li>
      <Link
        href={link.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "block rounded-lg font-medium transition-colors",
          nested ? "px-2 py-1.5 text-xs" : "px-3 py-2 text-sm",
          active
            ? "bg-primary/10 text-primary shadow-sm"
            : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
        )}
      >
        {link.label}
      </Link>
    </li>
  );
}

export function AdminNav({
  links,
  financeLinks,
  recordLinks,
}: {
  links: NavLink[];
  financeLinks: NavLink[];
  recordLinks: NavLink[];
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin navigation">
      <ul className="space-y-1">
        {links.map((link) => (
          <NavItem key={link.href} link={link} pathname={pathname} />
        ))}

        <li className="pt-3">
          <p className="text-muted-foreground mb-1 px-3 text-[10px] font-semibold tracking-[0.18em] uppercase">
            Finance
          </p>
          <ul className="space-y-0.5">
            {financeLinks.map((link) => (
              <NavItem key={link.href} link={link} pathname={pathname} nested />
            ))}
          </ul>
        </li>

        <li className="pt-3">
          <NavItem
            link={{ href: "/admin/settings", label: "Settings & MFA" }}
            pathname={pathname}
          />
        </li>

        <li className="pt-3">
          <p className="text-muted-foreground mb-1 px-3 text-[10px] font-semibold tracking-[0.18em] uppercase">
            Records
          </p>
          <ul className="space-y-1">
            {recordLinks.map((link) => (
              <NavItem key={link.href} link={link} pathname={pathname} />
            ))}
          </ul>
        </li>
      </ul>
    </nav>
  );
}
