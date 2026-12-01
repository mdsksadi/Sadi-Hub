"use server";

import { redirect } from "next/navigation";
import { absoluteUrl } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { formText } from "@/lib/validation/forms";
import { writerSignupSchema, type FormState } from "@/lib/validation/schemas";

export type SignupState = FormState & { emailSent?: boolean };

export async function signUp(
  _state: SignupState,
  formData: FormData,
): Promise<SignupState> {
  const parsed = writerSignupSchema.safeParse({
    displayName: formText(formData, "displayName"),
    email: formText(formData, "email"),
    password: formData.get("password") ?? "",
    confirmPassword: formData.get("confirmPassword") ?? "",
    website: formText(formData, "website"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Check your name, email and password.",
    };
  }

  const supabase = await createClient(true);
  if (!supabase)
    return { status: "error", message: "Authentication is not configured." };

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
      emailRedirectTo: absoluteUrl("/blog/login?reason=confirmed"),
    },
  });

  if (error) {
    if (error.code === "email_exists" || error.code === "user_already_exists") {
      return {
        status: "error",
        message: "An account already exists for that email. Try signing in.",
      };
    }
    return {
      status: "error",
      message: "Could not create the account. Signups may be closed.",
    };
  }

  if (!data.session) {
    return {
      status: "success",
      emailSent: true,
      message:
        "Check your inbox and confirm your email address, then sign in to write.",
    };
  }

  await supabase.rpc("ensure_writer_profile", {
    p_display_name: parsed.data.displayName,
  });
  redirect("/blog/write");
}
