import type { Metadata } from "next";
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
        <Button asChild variant="outline" size="sm">
          <Link href="/blog/write">← Back to your posts</Link>
        </Button>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Edit post</h1>
        <p className="text-muted-foreground mt-2">{post.title}</p>
      </header>
      <Card>
        <CardContent className="pt-5">
          <WriterPostForm post={post} />
        </CardContent>
      </Card>
    </div>
  );
}
