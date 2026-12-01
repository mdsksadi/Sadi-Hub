import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireWriter } from "@/lib/auth/member";
import { getWriterPosts } from "@/lib/data/blog";
import { isArchived, postStatusLabel } from "@/lib/domain/blog";
import type { PostStatus } from "../../../../../types/supabase";
import { deleteWriterPostAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Your writing",
  robots: { index: false },
};

function statusClass(status: PostStatus): string {
  switch (status) {
    case "published":
      return "bg-primary/10 text-primary";
    case "pending":
      return "bg-amber-500/10 text-amber-700";
    case "archived":
      return "bg-muted text-muted-foreground line-through";
    default:
      return "";
  }
}

function updatedLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function WriterDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; slug?: string }>;
}) {
  const member = await requireWriter();
  const [posts, params] = await Promise.all([
    getWriterPosts(member.userId),
    searchParams,
  ]);
  const pending = posts.filter((post) => post.status === "pending").length;
  const published = posts.filter((post) => post.status === "published").length;
  const saved = params.saved;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your writing</h1>
          <p className="text-muted-foreground mt-2">
            Signed in as {member.displayName}. Drafts stay private until the
            owner approves a submission.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/blog/account">Account &amp; photo</Link>
          </Button>
          <Button asChild>
            <Link href="/blog/write/new">New post</Link>
          </Button>
        </div>
      </header>

      {!member.profile.avatar_path && (
        <p className="bg-muted text-muted-foreground rounded-md px-3 py-2 text-sm">
          Add a profile photo so readers see your face next to your posts.{" "}
          <Link href="/blog/account" className="text-primary hover:underline">
            Upload a photo
          </Link>
          .
        </p>
      )}

      {saved === "submit" && (
        <p className="bg-primary/10 text-primary rounded-md px-3 py-2 text-sm">
          Submitted for review. The owner will approve it before it goes live.
        </p>
      )}
      {saved === "draft" && (
        <p className="bg-muted text-muted-foreground rounded-md px-3 py-2 text-sm">
          Draft saved.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-5">
            <p className="text-muted-foreground text-xs tracking-wide uppercase">
              Posts
            </p>
            <p className="mt-1 text-2xl font-semibold">{posts.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-muted-foreground text-xs tracking-wide uppercase">
              Waiting for review
            </p>
            <p className="mt-1 text-2xl font-semibold">{pending}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-muted-foreground text-xs tracking-wide uppercase">
              Published
            </p>
            <p className="mt-1 text-2xl font-semibold">{published}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            Posts{" "}
            <span className="text-muted-foreground text-sm font-normal">
              ({posts.length})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {posts.length === 0 ? (
            <div className="space-y-3">
              <p className="text-muted-foreground text-sm">
                You have not written anything yet.
              </p>
              <Button asChild>
                <Link href="/blog/write/new">Write your first post</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => {
                const archived = isArchived(post);
                const editable =
                  !archived &&
                  (post.status === "draft" || post.status === "pending");
                return (
                  <div
                    key={post.id}
                    className="flex flex-col gap-3 border-b pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">{post.title}</p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        /{post.slug} · updated {updatedLabel(post.updated_at)}
                      </p>
                      {post.review_note && (
                        <p className="mt-2 border-l-2 border-amber-500 pl-2 text-xs whitespace-pre-line">
                          Feedback: {post.review_note}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        className={statusClass(
                          archived ? "archived" : post.status,
                        )}
                      >
                        {archived ? "Archived" : postStatusLabel(post.status)}
                      </Badge>
                      {editable ? (
                        <>
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/blog/write/${post.id}`}>Edit</Link>
                          </Button>
                          <form action={deleteWriterPostAction}>
                            <input type="hidden" name="id" value={post.id} />
                            <Button type="submit" variant="danger" size="sm">
                              Delete
                            </Button>
                          </form>
                        </>
                      ) : (
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/blog/${post.slug}`}>View</Link>
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
