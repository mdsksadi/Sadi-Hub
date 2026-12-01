import type { Metadata } from "next";
import { ArrowLeft, PenLine } from "lucide-react";
import Link from "next/link";
import { WriterPostForm } from "@/components/blog/writer-post-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireWriter } from "@/lib/auth/member";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "New post",
  robots: { index: false },
};

export default async function WriterNewPostPage() {
  await requireWriter();

  return (
    <div className="space-y-6">
      <header>
        <Button asChild variant="ghost" size="sm">
          <Link href="/blog/write">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to your posts
          </Link>
        </Button>
        <p className="text-primary mt-4 mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
          <PenLine className="h-3.5 w-3.5" />
          Draft
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          New post
        </h1>
        <p className="text-muted-foreground mt-2">
          Write in Markdown, add a cover image, then submit it for review.
        </p>
      </header>
      <Card>
        <CardContent className="pt-5 sm:pt-6">
          <WriterPostForm />
        </CardContent>
      </Card>
    </div>
  );
}
