"use server";

import { revalidatePath } from "next/cache";
import { requireWriter } from "@/lib/auth/member";
import { createClient } from "@/lib/supabase/server";
import { PUBLIC_BUCKET, storagePathFor } from "@/lib/supabase/storage";
import { formText } from "@/lib/validation/forms";
import { writerProfileSchema, type FormState } from "@/lib/validation/schemas";

const MAX_IMAGE = 5 * 1024 * 1024;

function refreshAuthorPages(): void {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
  revalidatePath("/blog/write");
  revalidatePath("/blog/account");
  revalidatePath("/rss.xml");
  revalidatePath("/sitemap.xml");
}

export async function updateWriterProfile(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const member = await requireWriter(true);
  const parsed = writerProfileSchema.safeParse({
    displayName: formText(formData, "displayName"),
    headline: formText(formData, "headline"),
    bioMd: formText(formData, "bioMd"),
  });
  if (!parsed.success) {
    return { status: "error", message: "Check your name and headline." };
  }

  const supabase = await createClient(true);
  if (!supabase)
    return { status: "error", message: "Profile is not configured." };

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.displayName,
      headline: parsed.data.headline || null,
      bio_md: parsed.data.bioMd || null,
    })
    .eq("id", member.userId);
  if (error)
    return { status: "error", message: "Could not save your profile." };

  refreshAuthorPages();
  return { status: "success", message: "Profile saved." };
}

export async function uploadWriterAvatar(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const member = await requireWriter(true);
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", message: "Choose an image." };
  }
  if (!file.type.startsWith("image/") || file.size > MAX_IMAGE) {
    return {
      status: "error",
      message: "Your photo must be an image under 5 MB.",
    };
  }

  const supabase = await createClient(true);
  if (!supabase)
    return { status: "error", message: "Storage is not configured." };

  const { data: current } = await supabase
    .from("profiles")
    .select("avatar_path")
    .eq("id", member.userId)
    .maybeSingle();

  const path = storagePathFor(member.userId, `avatar-${file.name}`);
  const { error: uploadError } = await supabase.storage
    .from(PUBLIC_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError)
    return { status: "error", message: "Could not upload your photo." };

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_path: path })
    .eq("id", member.userId);
  if (updateError) {
    await supabase.storage.from(PUBLIC_BUCKET).remove([path]);
    return { status: "error", message: "Could not link the uploaded photo." };
  }

  if (current?.avatar_path) {
    await supabase.storage.from(PUBLIC_BUCKET).remove([current.avatar_path]);
  }
  refreshAuthorPages();
  return { status: "success", message: "Photo updated." };
}
