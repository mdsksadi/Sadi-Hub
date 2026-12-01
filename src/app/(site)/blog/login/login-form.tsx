"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import type { FormState } from "@/lib/validation/schemas";
import { signIn } from "./actions";

const initial: FormState = { status: "idle" };

const reasonMessages: Record<string, string> = {
  unauthorized: "Sign in to start writing.",
  signedout: "You have been signed out.",
  confirmed: "Email confirmed. Sign in to continue.",
};

export function WriterLoginForm({ reason }: { reason?: string }) {
  const [state, action, pending] = useActionState(signIn, initial);
  const notice = reason ? reasonMessages[reason] : undefined;

  return (
    <form action={action} className="max-w-md space-y-4">
      {notice && (
        <p className="bg-muted text-muted-foreground rounded-md px-3 py-2 text-sm">
          {notice}
        </p>
      )}
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          minLength={12}
          required
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
      {state.message && (
        <p role="status" className="text-danger text-sm">
          {state.message}
        </p>
      )}
      <p className="text-muted-foreground text-sm">
        New here?{" "}
        <Link href="/blog/signup" className="text-primary hover:underline">
          Create a writer account
        </Link>
        .
      </p>
    </form>
  );
}
