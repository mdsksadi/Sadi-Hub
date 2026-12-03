import { MessageSquare } from "lucide-react";
import { CommentForm } from "@/components/blog/comment-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { PostComment } from "../../../types/supabase";

function initialFor(name: string): string {
  return Array.from(name.trim())[0]?.toUpperCase() ?? "?";
}

export function BlogComments({
  postId,
  comments,
}: {
  postId: string;
  comments: PostComment[];
}) {
  return (
    <section
      id="comments"
      aria-labelledby="comments-heading"
      className="space-y-6"
    >
      <div>
        <p className="text-primary mb-1 text-[11px] font-semibold tracking-[0.18em] uppercase">
          Discussion
        </p>
        <h2
          id="comments-heading"
          className="flex items-center gap-2 text-2xl font-semibold"
        >
          <MessageSquare className="text-primary h-5 w-5" />
          Comments
          <span className="text-muted-foreground text-sm font-normal">
            ({comments.length})
          </span>
        </h2>
      </div>

      {comments.length === 0 ? (
        <p className="text-muted-foreground rounded-2xl border border-dashed px-5 py-8 text-center text-sm">
          No comments yet. Start the conversation below.
        </p>
      ) : (
        <ul className="space-y-4">
          {comments.map((comment) => {
            const date = formatDate(comment.created_at);
            return (
              <li
                key={comment.id}
                className="bg-card/70 ring-border/60 rounded-2xl p-5 ring-1"
              >
                <div className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="bg-primary/10 text-primary grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-semibold"
                  >
                    {initialFor(comment.author_name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <p className="font-medium">{comment.author_name}</p>
                      {date && (
                        <time
                          dateTime={comment.created_at}
                          className="text-muted-foreground text-xs"
                        >
                          {date}
                        </time>
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap">
                      {comment.body}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Card>
        <CardHeader>
          <CardTitle as="h3">Leave a comment</CardTitle>
        </CardHeader>
        <CardContent>
          <CommentForm postId={postId} />
        </CardContent>
      </Card>
    </section>
  );
}
