import { needsFreshPublishedAt } from "@/lib/domain/blog";
import { storagePathFor, PUBLIC_BUCKET } from "@/lib/supabase/storage";
import { createClient } from "@/lib/supabase/server";
import type {
  BlogCategoryInput,
  BlogTagInput,
  CommentInput,
  PostInput,
  WriterPostInput,
} from "@/lib/validation/schemas";
import type { CommentStatus } from "../../../types/supabase";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
]);

function toIso(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function requireClient() {
  // Resolved inside each function so Server Actions get mutable cookies.
  return createClient(true);
}

export type SavedPost = { id: string; slug: string };

export async function savePost(
  ownerId: string,
  input: PostInput,
): Promise<SavedPost> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const row = {
    title: input.title,
    slug: input.slug,
    excerpt: input.excerpt || null,
    content_md: input.contentMd,
    title_en: input.titleEn || null,
    excerpt_en: input.excerptEn || null,
    content_md_en: input.contentMdEn || null,
    cover_path: input.coverPath || null,
    category_id: input.categoryId || null,
    status: input.status,
    published_at:
      input.status === "published" ? toIso(input.publishedAt) : null,
    scheduled_for:
      input.status === "scheduled" ? toIso(input.scheduledFor) : null,
    seo_title: input.seoTitle || null,
    seo_description: input.seoDescription || null,
    is_featured: input.isFeatured,
    // Saving any live status brings the post back; choosing Archived hides it.
    deleted_at: input.status === "archived" ? new Date().toISOString() : null,
    // The database requires a submission timestamp whenever status is pending.
    // The owner normally uses the review actions, but the edit form can also
    // move a post into review manually.
    ...(input.status === "pending"
      ? { submitted_at: new Date().toISOString() }
      : {}),
  };

  let id = input.id;
  if (id) {
    const { error } = await supabase
      .from("posts")
      .update(row)
      .eq("id", id)
      .eq("owner_id", ownerId);
    if (error) throw error;
  } else {
    const { data, error } = await supabase
      .from("posts")
      .insert({ ...row, owner_id: ownerId, author_id: ownerId })
      .select("id")
      .single();
    if (error) throw error;
    id = data.id;
  }

  const { error: deleteError } = await supabase
    .from("post_tags")
    .delete()
    .eq("post_id", id);
  if (deleteError) throw deleteError;

  if (input.tagIds.length > 0) {
    const { error: tagError } = await supabase
      .from("post_tags")
      .insert(input.tagIds.map((tagId) => ({ post_id: id, tag_id: tagId })));
    if (tagError) throw tagError;
  }

  return { id, slug: input.slug };
}

export async function softDeletePost(
  ownerId: string,
  id: string,
): Promise<void> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("posts")
    .update({ deleted_at: new Date().toISOString(), status: "archived" })
    .eq("id", id)
    .eq("owner_id", ownerId);
  if (error) throw error;
}

/** Unarchives a post and makes an archived-status post published and visible. */
export async function restorePost(
  ownerId: string,
  id: string,
): Promise<SavedPost | null> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { data: current, error: loadError } = await supabase
    .from("posts")
    .select("id, slug, status, published_at")
    .eq("id", id)
    .eq("owner_id", ownerId)
    .maybeSingle();
  if (loadError) throw loadError;
  if (!current) return null;

  const now = new Date();
  const wasArchivedStatus = current.status === "archived";
  const { data, error } = await supabase
    .from("posts")
    .update({
      deleted_at: null,
      status: wasArchivedStatus ? "published" : current.status,
      ...(wasArchivedStatus || needsFreshPublishedAt(current, now)
        ? { published_at: now.toISOString() }
        : {}),
    })
    .eq("id", id)
    .eq("owner_id", ownerId)
    .select("id, slug")
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function saveBlogCategory(
  ownerId: string,
  input: BlogCategoryInput,
): Promise<void> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  const row = {
    name: input.name,
    slug: input.slug,
    description: input.description || null,
  };
  const result = input.id
    ? await supabase
        .from("blog_categories")
        .update(row)
        .eq("id", input.id)
        .eq("owner_id", ownerId)
    : await supabase
        .from("blog_categories")
        .insert({ ...row, owner_id: ownerId });
  if (result.error) throw result.error;
}

export async function saveBlogTag(
  ownerId: string,
  input: BlogTagInput,
): Promise<void> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  const row = { name: input.name, slug: input.slug };
  const result = input.id
    ? await supabase
        .from("blog_tags")
        .update(row)
        .eq("id", input.id)
        .eq("owner_id", ownerId)
    : await supabase.from("blog_tags").insert({ ...row, owner_id: ownerId });
  if (result.error) throw result.error;
}

/** Public submission. RLS only accepts pending rows on live published posts. */
export async function createComment(input: CommentInput): Promise<void> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { error } = await supabase.from("post_comments").insert({
    post_id: input.postId,
    author_name: input.name,
    body: input.body,
    status: "pending",
  });
  if (error) throw error;
}

/** Owner-only moderation. RLS limits updates to the active owner. */
export async function setCommentStatus(
  id: string,
  status: CommentStatus,
): Promise<void> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { error } = await supabase
    .from("post_comments")
    .update({
      status,
      moderated_at: status === "pending" ? null : new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw error;
}

/** Owner-only removal of a comment (including approved comments). */
export async function deleteComment(id: string): Promise<void> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { error } = await supabase.from("post_comments").delete().eq("id", id);
  if (error) throw error;
}

export async function publishDuePosts(): Promise<number> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase.rpc("publish_scheduled_posts");
  if (error) throw error;
  return data?.length ?? 0;
}

export async function uploadBlogImage(
  userId: string,
  file: File,
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Use a JPEG, PNG, WebP, AVIF or SVG image.");
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    throw new Error("Images must be smaller than 5 MB.");
  }
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  // Storage policies gate writes to the caller's own top-level folder, so the
  // upload path must start with the user id.
  const path = storagePathFor(userId, file.name);
  const { error } = await supabase.storage
    .from(PUBLIC_BUCKET)
    .upload(path, new Uint8Array(await file.arrayBuffer()), {
      contentType: file.type,
      upsert: false,
    });
  if (error) throw error;
  return path;
}

/** Creates or updates a writer's own post. Writers never set a live status. */
export async function saveWriterPost(
  authorId: string,
  input: WriterPostInput,
): Promise<SavedPost> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const submitting = input.intent === "submit";
  const row = {
    title: input.title,
    slug: input.slug,
    excerpt: input.excerpt || null,
    content_md: input.contentMd,
    cover_path: input.coverPath || null,
    status: submitting ? ("pending" as const) : ("draft" as const),
    published_at: null,
    scheduled_for: null,
    is_featured: false,
    submitted_at: submitting ? new Date().toISOString() : null,
    ...(submitting ? { reviewed_at: null, review_note: null } : {}),
  };

  if (input.id) {
    const { data: current, error: loadError } = await supabase
      .from("posts")
      .select("id, status")
      .eq("id", input.id)
      .eq("author_id", authorId)
      .is("deleted_at", null)
      .maybeSingle();
    if (loadError) throw loadError;
    if (!current) throw new Error("Post not found.");
    if (current.status !== "draft" && current.status !== "pending") {
      throw new Error("This post can no longer be edited.");
    }

    const { error } = await supabase
      .from("posts")
      .update(row)
      .eq("id", input.id)
      .eq("author_id", authorId);
    if (error) throw error;
    return { id: input.id, slug: input.slug };
  }

  const { data: ownerId, error: ownerError } =
    await supabase.rpc("site_owner_id");
  if (ownerError || !ownerId) {
    throw new Error("Writer publishing is not configured.");
  }

  const { data, error } = await supabase
    .from("posts")
    .insert({ ...row, owner_id: ownerId, author_id: authorId })
    .select("id")
    .single();
  if (error) throw error;
  return { id: data.id, slug: input.slug };
}

/** Drafts and submissions are disposable; published posts are owner-managed. */
export async function deleteWriterPost(
  authorId: string,
  id: string,
): Promise<void> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("posts")
    .delete()
    .eq("id", id)
    .eq("author_id", authorId)
    .in("status", ["draft", "pending"]);
  if (error) throw error;
}

/** Owner-only: publish a submitted post and stamp the approval. */
export async function approvePost(
  ownerId: string,
  id: string,
): Promise<SavedPost | null> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("posts")
    .update({
      status: "published",
      published_at: now,
      reviewed_at: now,
      review_note: null,
      deleted_at: null,
    })
    .eq("id", id)
    .eq("owner_id", ownerId)
    .eq("status", "pending")
    .select("id, slug")
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

/** Owner-only: send a submitted post back to the writer as a draft. */
export async function rejectPost(
  ownerId: string,
  id: string,
  note: string,
): Promise<SavedPost | null> {
  const supabase = await requireClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("posts")
    .update({
      status: "draft",
      reviewed_at: new Date().toISOString(),
      review_note: note || null,
      published_at: null,
      scheduled_for: null,
    })
    .eq("id", id)
    .eq("owner_id", ownerId)
    .eq("status", "pending")
    .select("id, slug")
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}
