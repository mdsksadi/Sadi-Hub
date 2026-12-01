"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireWriter } from "@/lib/auth/member";
import {
  deleteWriterPost,
  saveWriterPost,
  uploadBlogImage,
} from "@/lib/services/blog";
import { formId, formText } from "@/lib/validation/forms";
import { writerPostSchema, type FormState } from "@/lib/validation/schemas";

type UploadImageState = FormState & { path?: string };

function refreshWriter(slug?: string | null): void {
  revalidatePath("/blog/write");
  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
  revalidatePath("/");
  revalidatePath("/rss.xml");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/blog/${slug}`);
}

export async function saveWriterPostAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const member = await requireWriter(true);
  const parsed = writerPostSchema.safeParse({
    id: formId(formData),
    title: formText(formData, "title"),
    slug: formText(formData, "slug"),
    excerpt: formText(formData, "excerpt"),
    contentMd: formText(formData, "contentMd"),
    coverPath: formText(formData, "coverPath"),
    intent: formText(formData, "intent"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check the post fields.",
    };
  }
  if (parsed.data.intent === "submit" && !parsed.data.contentMd.trim()) {
    return {
      status: "error",
      message: "Write some content before submitting.",
    };
  }

  let slug = parsed.data.slug;
  try {
    const saved = await saveWriterPost(member.userId, parsed.data);
    slug = saved.slug;
    refreshWriter(saved.slug);
  } catch {
    return {
      status: "error",
      message:
        "Could not save the post. Check the slug and try again, or use a different slug.",
    };
  }

  redirect(
    `/blog/write?saved=${parsed.data.intent}&slug=${encodeURIComponent(slug)}`,
  );
}

export async function deleteWriterPostAction(
  formData: FormData,
): Promise<void> {
  const member = await requireWriter(true);
  const parsed = z.string().uuid().safeParse(formId(formData));
  if (!parsed.success) return;

  try {
    await deleteWriterPost(member.userId, parsed.data);
  } catch {
    return;
  }
  refreshWriter();
}

export async function uploadWriterImageAction(
  _state: UploadImageState,
  formData: FormData,
): Promise<UploadImageState> {
  const member = await requireWriter(true);
  const parsed = z
    .object({
      image: z.custom<File>(
        (value) => value instanceof File && value.size > 0,
        "Choose an image.",
      ),
    })
    .safeParse({ image: formData.get("image") });
  if (!parsed.success) return { status: "error", message: "Choose an image." };

  try {
    const path = await uploadBlogImage(member.userId, parsed.data.image);
    return { status: "success", message: "Image uploaded.", path };
  } catch {
    return {
      status: "error",
      message: "Could not upload the image. Use an image under 5 MB.",
    };
  }
}
