"use client";

import { Languages } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Renders a post in Bangla by default and reveals English when translated. */
export function LocalizedPost({
  title,
  excerpt,
  contentMd,
  titleEn,
  excerptEn,
  contentMdEn,
  className,
  children,
}: {
  title: string;
  excerpt: string;
  contentMd: string;
  titleEn?: string | null;
  excerptEn?: string | null;
  contentMdEn?: string | null;
  className?: string;
  children?: ReactNode;
}) {
  const [english, setEnglish] = useState(false);
  const hasEnglish = Boolean(titleEn?.trim() || contentMdEn?.trim());
  const showEnglish = english && hasEnglish;
  const displayTitle = showEnglish && titleEn?.trim() ? titleEn : title;
  const displayExcerpt = showEnglish ? excerptEn?.trim() || excerpt : excerpt;
  const displayContent = showEnglish
    ? contentMdEn?.trim() || contentMd
    : contentMd;

  return (
    <div className={cn("space-y-6", className)}>
      <header className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-5xl">
            {displayTitle}
          </h1>
          {hasEnglish && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={showEnglish}
              aria-label={
                showEnglish
                  ? "Switch article to Bangla"
                  : "Switch article to English"
              }
              onClick={() => setEnglish((current) => !current)}
            >
              <Languages className="h-3.5 w-3.5" />
              {showEnglish ? "বাংলা" : "English"}
            </Button>
          )}
        </div>
        {displayExcerpt && (
          <p className="text-muted-foreground max-w-3xl text-lg leading-relaxed sm:text-xl">
            {displayExcerpt}
          </p>
        )}
      </header>

      {children}

      <div className="via-border h-px bg-gradient-to-r from-transparent to-transparent" />

      <Markdown source={displayContent} className="mx-auto max-w-3xl" />
    </div>
  );
}
