"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import type { FormState } from "@/lib/validation/schemas";
import { updateWriterProfile, uploadWriterAvatar } from "./actions";

const initial: FormState = { status: "idle" };

function Result({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p
      role="status"
      className={
        state.status === "error"
          ? "text-danger text-sm"
          : "text-primary text-sm"
      }
    >
      {state.message}
    </p>
  );
}

export function WriterAccountForms({
  displayName,
  headline,
  bioMd,
}: {
  displayName: string;
  headline: string | null;
  bioMd: string | null;
}) {
  const [profile, profileAction, profilePending] = useActionState(
    updateWriterProfile,
    initial,
  );
  const [avatar, avatarAction, avatarPending] = useActionState(
    uploadWriterAvatar,
    initial,
  );

  return (
    <div className="space-y-8">
      <form action={profileAction} className="max-w-2xl space-y-4">
        <div>
          <Label htmlFor="displayName">Name</Label>
          <Input
            id="displayName"
            name="displayName"
            defaultValue={displayName}
            maxLength={100}
            required
          />
          <p className="text-muted-foreground mt-1 text-xs">
            This name appears on your published posts.
          </p>
        </div>
        <div>
          <Label htmlFor="headline">Headline</Label>
          <Input
            id="headline"
            name="headline"
            defaultValue={headline ?? ""}
            maxLength={200}
            placeholder="Writer, engineer, student…"
          />
        </div>
        <div>
          <Label htmlFor="bioMd">Short bio (Markdown)</Label>
          <Textarea
            id="bioMd"
            name="bioMd"
            rows={6}
            maxLength={5000}
            defaultValue={bioMd ?? ""}
          />
        </div>
        <Button type="submit" disabled={profilePending}>
          {profilePending ? "Saving…" : "Save profile"}
        </Button>
        <Result state={profile} />
      </form>

      <form action={avatarAction} className="max-w-md space-y-3 border-t pt-6">
        <Label htmlFor="avatar">Profile photo</Label>
        <p className="text-muted-foreground text-xs">
          Square images work best. This photo appears next to your name on the
          blog.
        </p>
        <Input
          id="avatar"
          name="avatar"
          type="file"
          accept="image/*"
          required
        />
        <Button type="submit" variant="outline" disabled={avatarPending}>
          {avatarPending ? "Uploading…" : "Upload photo"}
        </Button>
        <Result state={avatar} />
      </form>
    </div>
  );
}
