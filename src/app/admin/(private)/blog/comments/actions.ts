"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth/owner";
import { deleteComment, setCommentStatus } from "@/lib/services/blog";
import { formId, formText } from "@/lib/validation/forms";
import type { CommentStatus } from "../../../../../../types/supabase";

function refreshComments(formData: FormData): void {
  revalidatePath("/admin/blog/comments");
  revalidatePath("/admin/blog");
  revalidatePath("/blog/[slug]", "page");

  const slug = formText(formData, "slug");
  if (/^[a-z0-9-]+$/.test(slug)) revalidatePath(`/blog/${slug}`);
}

async function moderate(
  formData: FormData,
  status: CommentStatus,
): Promise<void> {
  await requireOwner();
  const parsed = z.string().uuid().safeParse(formId(formData));
  if (!parsed.success) return;

  await setCommentStatus(parsed.data, status);
  refreshComments(formData);
}

export async function approveCommentAction(formData: FormData): Promise<void> {
  await moderate(formData, "approved");
}

export async function rejectCommentAction(formData: FormData): Promise<void> {
  await moderate(formData, "rejected");
}

export async function deleteCommentAction(formData: FormData): Promise<void> {
  await requireOwner();
  const parsed = z.string().uuid().safeParse(formId(formData));
  if (!parsed.success) return;

  await deleteComment(parsed.data);
  refreshComments(formData);
}
