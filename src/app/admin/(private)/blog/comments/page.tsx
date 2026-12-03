import type { Metadata } from "next";
import { ArrowLeft, Check, MessageSquare, Trash, X } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireOwner } from "@/lib/auth/owner";
import { getOwnerComments, type OwnerComment } from "@/lib/data/blog";
import type { CommentStatus } from "../../../../../../types/supabase";
import {
  approveCommentAction,
  deleteCommentAction,
  rejectCommentAction,
} from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Blog comments",
  robots: { index: false },
};

function displayDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return `${new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date)} UTC`;
}

function statusClass(status: CommentStatus): string {
  switch (status) {
    case "approved":
      return "bg-primary/10 text-primary";
    case "rejected":
      return "bg-muted text-muted-foreground line-through";
    default:
      return "bg-amber-500/10 text-amber-700";
  }
}

function CommentItem({ comment }: { comment: OwnerComment }) {
  return (
    <div className="space-y-2 border-b pb-4 last:border-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span className="font-medium">{comment.author_name}</span>
          <span className="text-muted-foreground">on</span>
          <Link
            href={`/blog/${comment.post_slug}`}
            className="hover:text-primary font-medium transition-colors"
          >
            {comment.post_title}
          </Link>
          <Badge className={statusClass(comment.status)}>
            {comment.status}
          </Badge>
        </div>
        <time
          dateTime={comment.created_at}
          className="text-muted-foreground text-xs"
        >
          {displayDate(comment.created_at)}
        </time>
      </div>
      <p className="text-sm leading-relaxed whitespace-pre-wrap">
        {comment.body}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {comment.status !== "approved" && (
          <form action={approveCommentAction}>
            <input type="hidden" name="id" value={comment.id} />
            <input type="hidden" name="slug" value={comment.post_slug} />
            <Button type="submit" size="sm">
              <Check className="h-3.5 w-3.5" />
              Approve
            </Button>
          </form>
        )}
        {comment.status !== "rejected" && (
          <form action={rejectCommentAction}>
            <input type="hidden" name="id" value={comment.id} />
            <input type="hidden" name="slug" value={comment.post_slug} />
            <Button type="submit" variant="outline" size="sm">
              <X className="h-3.5 w-3.5" />
              {comment.status === "pending" ? "Reject" : "Hide"}
            </Button>
          </form>
        )}
        <form action={deleteCommentAction}>
          <input type="hidden" name="id" value={comment.id} />
          <input type="hidden" name="slug" value={comment.post_slug} />
          <Button type="submit" variant="danger" size="sm">
            <Trash className="h-3.5 w-3.5" />
            Delete
          </Button>
        </form>
      </div>
    </div>
  );
}

function CommentList({
  comments,
  empty,
}: {
  comments: OwnerComment[];
  empty: string;
}) {
  if (comments.length === 0) {
    return <p className="text-muted-foreground text-sm">{empty}</p>;
  }
  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} />
      ))}
    </div>
  );
}

export default async function AdminBlogCommentsPage() {
  const owner = await requireOwner();
  const comments = await getOwnerComments(owner.userId);
  const pending = comments.filter((comment) => comment.status === "pending");
  const approved = comments.filter((comment) => comment.status === "approved");
  const rejected = comments.filter((comment) => comment.status === "rejected");

  return (
    <div className="space-y-8">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-3">
          <Link href="/admin/blog">
            <ArrowLeft className="h-3.5 w-3.5" />
            Blog
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Blog comments</h1>
        <p className="text-muted-foreground mt-2">
          Approve reader comments before they appear on published posts. Only
          approved comments are public.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <Badge className="bg-amber-500/10 text-amber-700">
          {pending.length} pending
        </Badge>
        <Badge className="bg-primary/10 text-primary">
          {approved.length} approved
        </Badge>
        <Badge>{rejected.length} rejected</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Waiting for review
            <span className="text-muted-foreground text-sm font-normal">
              ({pending.length})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CommentList
            comments={pending}
            empty="No comments are waiting for review."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            Approved{" "}
            <span className="text-muted-foreground text-sm font-normal">
              ({approved.length})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CommentList comments={approved} empty="No approved comments yet." />
        </CardContent>
      </Card>

      {rejected.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              Rejected{" "}
              <span className="text-muted-foreground text-sm font-normal">
                ({rejected.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CommentList comments={rejected} empty="No rejected comments." />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
