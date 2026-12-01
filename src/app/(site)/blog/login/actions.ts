"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formText } from "@/lib/validation/forms";
import { loginSchema, type FormState } from "@/lib/validation/schemas";

const genericError = "Invalid email or password.";

export async function signIn(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formText(formData, "email"),
    password: formData.get("password") ?? "",
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Enter a valid email and a password of at least 12 characters.",
    };
  }

  const supabase = await createClient(true);
  if (!supabase)
    return { status: "error", message: "Authentication is not configured." };

  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        status: "error",
        message: "Confirm your email address before signing in.",
      };
    }
    return { status: "error", message: genericError };
  }

  if (data.user) {
    await supabase.rpc("ensure_writer_profile", { p_display_name: null });
  }

  redirect("/blog/write");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient(true);
  await supabase?.auth.signOut();
  redirect("/blog/login?reason=signedout");
}
