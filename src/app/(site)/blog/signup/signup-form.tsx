"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { signUp, type SignupState } from "./actions";

const initial: SignupState = { status: "idle" };

export function WriterSignupForm() {
  const [state, action, pending] = useActionState(signUp, initial);

  if (state.emailSent) {
    return (
      <div className="space-y-4">
        <p role="status" className="text-primary text-sm">
          {state.message}
        </p>
        <Button asChild variant="outline">
          <Link href="/blog/login">Go to sign in</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={action} className="max-w-md space-y-4">
      <div>
        <Label htmlFor="displayName">Your name</Label>
        <Input
          id="displayName"
          name="displayName"
          autoComplete="name"
          maxLength={100}
          required
        />
      </div>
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
          autoComplete="new-password"
          minLength={12}
          required
        />
        <p className="text-muted-foreground mt-1 text-xs">
          At least 12 characters.
        </p>
      </div>
      <div>
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={12}
          required
        />
      </div>
      <div className="hidden" aria-hidden="true">
        <Label htmlFor="website">Website</Label>
        <Input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Creating account…" : "Create writer account"}
      </Button>
      {state.message && (
        <p role="status" className="text-danger text-sm">
          {state.message}
        </p>
      )}
      <p className="text-muted-foreground text-sm">
        Already have an account?{" "}
        <Link href="/blog/login" className="text-primary hover:underline">
          Sign in
        </Link>
        .
      </p>
    </form>
  );
}
