import type { Metadata } from "next";
import { ArrowLeft, PenLine } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { WriterPostForm } from "@/components/blog/writer-post-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireWriter } from "@/lib/auth/member";
import { getWriterPost } from "@/lib/data/blog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Edit post",
  robots: { index: false },
};

export default async function WriterEditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const member = await requireWriter();
  const { id } = await params;
  const post = await getWriterPost(member.userId, id);
  if (!post) notFound();
  if (post.status !== "draft" && post.status !== "pending") {
    redirect(`/blog/${post.slug}`);
  }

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
          Edit post
        </h1>
        <p className="text-muted-foreground mt-2">{post.title}</p>
      </header>
      <Card>
        <CardContent className="pt-5 sm:pt-6">
          <WriterPostForm post={post} />
        </CardContent>
      </Card>
    </div>
  );
}
