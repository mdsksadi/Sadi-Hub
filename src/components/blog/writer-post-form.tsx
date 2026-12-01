"use client";

import { useActionState, useRef, useState } from "react";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/field";
import { postStatusLabel } from "@/lib/domain/blog";
import type { FormState } from "@/lib/validation/schemas";
import type { Post } from "../../../types/supabase";
import {
  saveWriterPostAction,
  uploadWriterImageAction,
} from "@/app/(site)/blog/write/actions";

type UploadState = FormState & { path?: string };

const saveInitial: FormState = { status: "idle" };
const uploadInitial: UploadState = { status: "idle" };

export function WriterPostForm({ post }: { post?: Post | null }) {
  const [saveState, saveAction, savePending] = useActionState(
    saveWriterPostAction,
    saveInitial,
  );
  const [uploadState, uploadAction, uploadPending] = useActionState(
    uploadWriterImageAction,
    uploadInitial,
  );
  const [content, setContent] = useState(post?.content_md ?? "");
  const coverRef = useRef<HTMLInputElement>(null);
  const coverPath = uploadState.path ?? post?.cover_path ?? "";

  return (
    <div className="space-y-8">
      {post && (
        <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
          <span>Status: {postStatusLabel(post.status)}</span>
          {post.status === "pending" && (
            <span>· Waiting for the owner to review it.</span>
          )}
        </div>
      )}

      {post?.review_note && (
        <div className="border-l-4 border-amber-500 bg-amber-500/10 px-4 py-3 text-sm">
          <p className="font-medium">Owner feedback</p>
          <p className="mt-1 whitespace-pre-line">{post.review_note}</p>
        </div>
      )}

      <form action={saveAction} className="space-y-6">
        <input type="hidden" name="id" value={post?.id ?? ""} />
        <input
          key={coverPath}
          ref={coverRef}
          type="hidden"
          name="coverPath"
          defaultValue={coverPath}
        />

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              defaultValue={post?.title ?? ""}
              maxLength={200}
              required
            />
          </div>
          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              name="slug"
              defaultValue={post?.slug ?? ""}
              required
            />
            <p className="text-muted-foreground mt-1 text-xs">
              Lowercase letters, numbers and single hyphens. It must be unique.
            </p>
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="excerpt">Excerpt</Label>
            <Textarea
              id="excerpt"
              name="excerpt"
              rows={3}
              maxLength={300}
              defaultValue={post?.excerpt ?? ""}
            />
            <p className="text-muted-foreground mt-1 text-xs">
              Shown on the blog list. Leave empty to use the start of the post.
            </p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <Label htmlFor="contentMd">Content (Markdown)</Label>
            <Textarea
              id="contentMd"
              name="contentMd"
              rows={18}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              className="min-h-80 font-mono text-sm"
              placeholder="# Post title&#10;&#10;Write with **Markdown**."
            />
          </div>
          <div>
            <p className="text-muted-foreground mb-1 text-sm font-medium">
              Live preview
            </p>
            <div className="min-h-80 rounded-md border p-4">
              {content.trim() ? (
                <Markdown source={content} />
              ) : (
                <p className="text-muted-foreground text-sm">
                  Start writing to see the rendered post.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t pt-6">
          <Button
            type="submit"
            name="intent"
            value="draft"
            variant="outline"
            disabled={savePending}
          >
            {savePending ? "Saving…" : "Save draft"}
          </Button>
          <Button
            type="submit"
            name="intent"
            value="submit"
            disabled={savePending}
          >
            {savePending ? "Saving…" : "Submit for review"}
          </Button>
          {saveState.message && (
            <p role="status" className="text-danger text-sm">
              {saveState.message}
            </p>
          )}
        </div>
        <p className="text-muted-foreground text-xs">
          Submitting sends the post to the owner. It appears on the public blog
          only after approval.
        </p>
      </form>

      <Card>
        <CardHeader>
          <CardTitle>Cover image</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={uploadAction} className="max-w-md space-y-3">
            <Label htmlFor="coverImage">Image file</Label>
            <Input
              id="coverImage"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
              required
            />
            <Button type="submit" variant="outline" disabled={uploadPending}>
              {uploadPending ? "Uploading…" : "Upload cover"}
            </Button>
            {uploadState.message && (
              <p
                role="status"
                className={
                  uploadState.status === "error"
                    ? "text-danger text-sm"
                    : "text-primary text-sm"
                }
              >
                {uploadState.message}
              </p>
            )}
            {coverPath && (
              <p className="text-muted-foreground text-xs">
                Selected image: <code className="break-all">{coverPath}</code>
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
