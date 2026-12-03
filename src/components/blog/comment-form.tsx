"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitCommentAction } from "@/app/(site)/blog/[slug]/actions";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import type { FormState } from "@/lib/validation/schemas";

const initial: FormState = { status: "idle" };

export function CommentForm({ postId }: { postId: string }) {
  const [state, formAction, pending] = useActionState(
    submitCommentAction,
    initial,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state.status]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <input type="hidden" name="postId" value={postId} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="comment-name">Name</Label>
          <Input
            id="comment-name"
            name="name"
            autoComplete="name"
            minLength={2}
            maxLength={80}
            placeholder="Your name"
            required
          />
        </div>
        <div className="hidden" aria-hidden="true">
          <Label htmlFor="comment-website">Website</Label>
          <Input
            id="comment-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="comment-body">Comment</Label>
        <Textarea
          id="comment-body"
          name="body"
          rows={5}
          minLength={2}
          maxLength={4000}
          placeholder="Share your thoughts…"
          required
        />
        <p className="text-muted-foreground mt-1 text-xs">
          Be kind. Comments are reviewed before they appear.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Posting…" : "Post comment"}
        </Button>
        {state.message && (
          <p
            role="status"
            aria-live="polite"
            className={
              state.status === "error"
                ? "text-danger text-sm"
                : "text-primary text-sm"
            }
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
