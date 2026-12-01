import type { Metadata } from "next";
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
        <Button asChild variant="outline" size="sm">
          <Link href="/blog/write">← Back to your posts</Link>
        </Button>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">New post</h1>
        <p className="text-muted-foreground mt-2">
          Write in Markdown, add a cover image, then submit it for review.
        </p>
      </header>
      <Card>
        <CardContent className="pt-5">
          <WriterPostForm />
        </CardContent>
      </Card>
    </div>
  );
}
