"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { clientIp, rateLimit } from "@/lib/security/rate-limit";
import { createComment } from "@/lib/services/blog";
import { formText } from "@/lib/validation/forms";
import { commentSchema, type FormState } from "@/lib/validation/schemas";

export async function submitCommentAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = commentSchema.safeParse({
    postId: formText(formData, "postId"),
    name: formText(formData, "name"),
    body: formText(formData, "body"),
    website: formText(formData, "website"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check the comment fields.",
    };
  }

  const requestHeaders = new Headers(await headers());
  const { allowed } = await rateLimit(
    `blog-comment:${clientIp({ headers: requestHeaders })}`,
    5,
    600,
  );
  if (!allowed) {
    return {
      status: "error",
      message: "Too many comments. Please try again a little later.",
    };
  }

  try {
    await createComment(parsed.data);
  } catch (error) {
    console.error(
      JSON.stringify({
        level: "error",
        scope: "blog_comment",
        message: error instanceof Error ? error.message : String(error),
      }),
    );
    return {
      status: "error",
      message:
        "Could not post your comment. Comments are open on live posts only.",
    };
  }

  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
  revalidatePath("/admin/blog/comments");
  return {
    status: "success",
    message: "Thanks! Your comment will appear after it is reviewed.",
  };
}
