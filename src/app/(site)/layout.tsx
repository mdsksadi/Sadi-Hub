import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { SiteNav } from "@/components/site-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { getPublicProfile, getPublicSocialLinks } from "@/lib/data/portfolio";
import { labelForPlatform } from "@/lib/domain/portfolio";
import { safeExternalUrl } from "@/lib/utils";

export default async function SiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [profile, socialLinks] = await Promise.all([
    getPublicProfile(),
    getPublicSocialLinks(),
  ]);
  const displayName = profile?.display_name ?? "Sadi Hub";

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="bg-primary text-primary-foreground sr-only rounded-md px-3 py-2 focus:not-sr-only"
      >
        Skip to content
      </a>

      <header className="no-print border-border/60 bg-background/80 sticky top-0 z-50 border-b backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:flex-nowrap lg:px-8">
          <Brand name={displayName} className="mr-auto" />
          <SiteNav />
          <ThemeToggle />
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8"
      >
        {children}
      </main>

      <footer className="no-print border-border/60 bg-card/40 mt-auto border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="text-muted-foreground">
            © {new Date().getFullYear()} {displayName}. All rights reserved.
          </p>
          {socialLinks.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {socialLinks.map((link) => {
                const href = safeExternalUrl(link.url);
                if (!href) return null;
                return (
                  <li key={link.id}>
                    <a
                      href={href}
                      className="text-muted-foreground hover:border-primary/40 hover:text-primary border-border/70 bg-card/70 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {labelForPlatform(link.platform)}
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </footer>
    </div>
  );
}
