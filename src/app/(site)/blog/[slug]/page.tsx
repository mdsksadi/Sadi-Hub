import type { Metadata } from "next";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorByline } from "@/components/blog/author-byline";
import { BlogComments } from "@/components/blog/comments";
import { LocalizedPost } from "@/components/blog/localized-post";
import { ShareBar } from "@/components/blog/share-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getApprovedComments,
  getPublicAuthors,
  getPublishedPostBySlug,
  getRelatedPosts,
} from "@/lib/data/blog";
import { excerptFromMarkdown, formatReadingTime } from "@/lib/domain/blog";
import { jsonLd } from "@/lib/domain/json";
import { absoluteUrl } from "@/lib/env";
import { PUBLIC_BUCKET, publicObjectUrl } from "@/lib/supabase/storage";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) return { title: "Post not found" };

  const url = absoluteUrl(`/blog/${slug}`);
  const title = post.seo_title || post.title;
  const description =
    post.seo_description ||
    post.excerpt ||
    excerptFromMarkdown(post.content_md) ||
    undefined;
  const cover = publicObjectUrl(PUBLIC_BUCKET, post.cover_path);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: "Sadi Hub",
      title,
      description,
      url,
      publishedTime: post.published_at ?? undefined,
      images: cover ? [cover] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: cover ? [cover] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) notFound();

  const [related, comments, [author]] = await Promise.all([
    getRelatedPosts(post),
    getApprovedComments(post.id),
    getPublicAuthors([post.author_id]),
  ]);
  const cover = publicObjectUrl(PUBLIC_BUCKET, post.cover_path);
  const description =
    post.seo_description ||
    post.excerpt ||
    excerptFromMarkdown(post.content_md);
  const tags = post.post_tags
    .map((link) => link.blog_tags)
    .filter((tag): tag is NonNullable<typeof tag> => tag !== null);
  const published = formatDate(post.published_at);
  const url = absoluteUrl(`/blog/${slug}`);

  return (
    <article className="mx-auto max-w-4xl space-y-12">
      <Button asChild variant="ghost" size="sm">
        <Link href="/blog">
          <ArrowLeft className="h-3.5 w-3.5" />
          All posts
        </Link>
      </Button>

      <LocalizedPost
        title={post.title}
        excerpt={description}
        contentMd={post.content_md}
        titleEn={post.title_en}
        excerptEn={
          post.excerpt_en || excerptFromMarkdown(post.content_md_en) || ""
        }
        contentMdEn={post.content_md_en}
      >
        <div className="space-y-5">
          <div className="bg-card/70 ring-border/60 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl p-4 ring-1">
            {author && (
              <AuthorByline author={author} size={36} className="text-sm" />
            )}
            <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              {published && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="text-primary h-3.5 w-3.5" />
                  <time dateTime={post.published_at ?? undefined}>
                    {published}
                  </time>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Clock className="text-primary h-3.5 w-3.5" />
                {formatReadingTime(post.reading_minutes)}
              </span>
            </div>
            {author?.headline && (
              <p className="text-muted-foreground w-full text-sm">
                {author.headline}
              </p>
            )}
          </div>

          {(post.blog_categories || tags.length > 0) && (
            <div className="flex flex-wrap items-center gap-2">
              {post.blog_categories && (
                <Link
                  href={`/blog?category=${encodeURIComponent(post.blog_categories.slug)}`}
                >
                  <Badge className="bg-primary/10 text-primary ring-primary/15 hover:bg-primary/15">
                    {post.blog_categories.name}
                  </Badge>
                </Link>
              )}
              {tags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/blog?tag=${encodeURIComponent(tag.slug)}`}
                >
                  <Badge className="hover:border-primary/40 hover:text-primary transition-colors">
                    #{tag.name}
                  </Badge>
                </Link>
              ))}
            </div>
          )}

          {cover && (
            <Image
              src={cover}
              alt={post.title}
              width={1200}
              height={560}
              unoptimized
              className="border-border/70 shadow-primary/5 aspect-[21/9] w-full rounded-2xl border object-cover shadow-xl"
              priority
            />
          )}

          <ShareBar url={url} title={post.title} description={description} />
        </div>
      </LocalizedPost>

      <BlogComments postId={post.id} comments={comments} />

      {related.length > 0 && (
        <section className="border-border/70 space-y-5 border-t pt-10">
          <div>
            <p className="text-primary mb-1 text-[11px] font-semibold tracking-[0.18em] uppercase">
              Keep reading
            </p>
            <h2 className="text-2xl font-semibold">Related posts</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {related.map((item) => {
              const relatedCover = publicObjectUrl(
                PUBLIC_BUCKET,
                item.cover_path,
              );
              return (
                <Card
                  key={item.id}
                  className="group flex flex-col overflow-hidden"
                >
                  {relatedCover && (
                    <Link
                      href={`/blog/${item.slug}`}
                      className="block overflow-hidden"
                      aria-label={item.title}
                    >
                      <Image
                        src={relatedCover}
                        alt={item.title}
                        width={480}
                        height={270}
                        unoptimized
                        className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                  )}
                  <CardHeader>
                    <CardTitle className="text-base leading-snug">
                      <Link
                        href={`/blog/${item.slug}`}
                        className="hover:text-primary transition-colors"
                      >
                        {item.title}
                      </Link>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground line-clamp-3 text-sm">
                      {item.excerpt || excerptFromMarkdown(item.content_md)}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description,
            datePublished: post.published_at,
            dateModified: post.updated_at,
            url,
            image: cover ?? undefined,
            ...(author
              ? {
                  author: {
                    "@type": "Person",
                    name: author.display_name,
                    image:
                      publicObjectUrl(PUBLIC_BUCKET, author.avatar_path) ??
                      undefined,
                  },
                }
              : {}),
          }),
        }}
      />
    </article>
  );
}
