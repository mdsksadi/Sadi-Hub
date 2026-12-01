import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  PenLine,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AuthorByline } from "@/components/blog/author-byline";
import { ProfileAvatar } from "@/components/profile-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import {
  getPublicAuthors,
  getPublicCategories,
  getPublicTagLinks,
  getPublicTags,
  getPublishedPosts,
} from "@/lib/data/blog";
import { getPublicProfile } from "@/lib/data/portfolio";
import { excerptFromMarkdown, formatReadingTime } from "@/lib/domain/blog";
import { PUBLIC_BUCKET, publicObjectUrl } from "@/lib/supabase/storage";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Blog",
  description: "Writing, notes and reflections by Sadi.",
};

const PAGE_SIZE = 6;

type SearchValue = string | string[] | undefined;
type BlogSearchParams = {
  q?: SearchValue;
  category?: SearchValue;
  tag?: SearchValue;
  page?: SearchValue;
};
type Tag = Awaited<ReturnType<typeof getPublicTags>>[number];
type Filters = { q: string; category: string; tag: string };

function firstValue(value: SearchValue): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function blogHref(
  filters: Filters & { page?: number } = { q: "", category: "", tag: "" },
): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }
  const query = params.toString();
  return query ? `/blog?${query}` : "/blog";
}

function tagsForPosts(
  links: Array<{ post_id: string; tag_id: string }>,
  tags: Tag[],
): Map<string, Tag[]> {
  const byPost = new Map<string, Tag[]>();
  const tagsById = new Map(tags.map((tag) => [tag.id, tag]));
  for (const link of links) {
    const tag = tagsById.get(link.tag_id);
    if (!tag) continue;
    const current = byPost.get(link.post_id) ?? [];
    current.push(tag);
    byPost.set(link.post_id, current);
  }
  return byPost;
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<BlogSearchParams>;
}) {
  const params = await searchParams;
  const filters: Filters = {
    q: firstValue(params.q).trim(),
    category: firstValue(params.category).trim(),
    tag: firstValue(params.tag).trim(),
  };
  const requestedPage = Number.parseInt(firstValue(params.page), 10);
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [
    profile,
    { posts, total, pageSize, page: resultPage },
    categories,
    allTags,
  ] = await Promise.all([
    getPublicProfile(),
    getPublishedPosts({
      q: filters.q || undefined,
      category: filters.category || undefined,
      tag: filters.tag || undefined,
      page,
      pageSize: PAGE_SIZE,
    }),
    getPublicCategories(),
    getPublicTags(),
  ]);

  const tagLinks = await getPublicTagLinks(posts.map((post) => post.id));
  const authors = await getPublicAuthors(posts.map((post) => post.author_id));
  const authorById = new Map(authors.map((author) => [author.id, author]));
  const tagsByPost = tagsForPosts(tagLinks, allTags);
  const categoriesById = new Map(categories.map((item) => [item.id, item]));
  const pageCount = Math.max(1, Math.ceil(total / (pageSize || PAGE_SIZE)));
  const currentPage = Math.min(Math.max(1, resultPage), pageCount);
  const hasFilters = Boolean(filters.q || filters.category || filters.tag);

  return (
    <div className="space-y-10">
      <header className="border-border/60 bg-card/60 relative overflow-hidden rounded-3xl border p-6 shadow-[0_28px_70px_-48px_rgba(15,23,42,0.55)] sm:p-8">
        <div
          aria-hidden="true"
          className="bg-primary/10 absolute -top-24 -right-20 h-64 w-64 rounded-full blur-3xl"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-primary mb-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
              The journal
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ideas, notes &amp; stories
            </h1>
            <p className="text-muted-foreground mt-2 max-w-xl">
              Writing about building, learning and everything in between — from
              the Sadi Hub community.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <ProfileAvatar
              profile={profile}
              className="hidden h-20 w-20 sm:block sm:h-20 sm:w-20"
            />
            <Button asChild>
              <Link href="/blog/write">
                <PenLine className="h-4 w-4" />
                Write for the blog
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <Card className="p-4 sm:p-5">
        <form action="/blog" method="get">
          <div className="text-primary mb-4 flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="text-[11px] font-semibold tracking-[0.18em] uppercase">
              Filters
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_180px_auto] lg:items-end">
            <div>
              <Label htmlFor="blog-q">Search</Label>
              <Input
                id="blog-q"
                name="q"
                type="search"
                defaultValue={filters.q}
                placeholder="Search posts…"
              />
            </div>
            <div>
              <Label htmlFor="blog-category">Category</Label>
              <Select
                id="blog-category"
                name="category"
                defaultValue={filters.category}
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="blog-tag">Tag</Label>
              <Select id="blog-tag" name="tag" defaultValue={filters.tag}>
                <option value="">All tags</option>
                {allTags.map((tag) => (
                  <option key={tag.id} value={tag.slug}>
                    {tag.name}
                  </option>
                ))}
              </Select>
            </div>
            <Button type="submit">
              <Search className="h-4 w-4" />
              Apply filters
            </Button>
          </div>
        </form>
      </Card>

      {posts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <span className="bg-primary/10 text-primary grid h-12 w-12 place-items-center rounded-full">
              <Search className="h-5 w-5" />
            </span>
            <h2 className="text-xl font-semibold">No posts found</h2>
            <p className="text-muted-foreground max-w-sm text-sm">
              Try a different search or clear the filters to see every published
              post.
            </p>
            {hasFilters && (
              <Button asChild variant="outline" className="mt-2">
                <Link href="/blog">Clear filters</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground text-sm">
              {total} {total === 1 ? "post" : "posts"} found
            </p>
            {hasFilters && (
              <Button asChild variant="ghost" size="sm">
                <Link href="/blog">Clear filters</Link>
              </Button>
            )}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {posts.map((post) => {
              const cover = publicObjectUrl(PUBLIC_BUCKET, post.cover_path);
              const category = post.category_id
                ? categoriesById.get(post.category_id)
                : undefined;
              const postTags = tagsByPost.get(post.id) ?? [];
              const excerpt =
                post.excerpt?.trim() || excerptFromMarkdown(post.content_md);
              const published = formatDate(post.published_at);
              const author = authorById.get(post.author_id);

              return (
                <Card
                  key={post.id}
                  className="group flex flex-col overflow-hidden"
                >
                  <Link
                    href={`/blog/${post.slug}`}
                    className="relative block overflow-hidden"
                    aria-label={post.title}
                  >
                    {cover ? (
                      <Image
                        src={cover}
                        alt={post.title}
                        width={640}
                        height={360}
                        unoptimized
                        className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="bg-muted/60 flex aspect-video items-center justify-center">
                        <PenLine className="text-primary/40 h-8 w-8" />
                      </div>
                    )}
                    {category && (
                      <Badge className="bg-background/90 text-primary ring-primary/20 absolute top-3 left-3 shadow-md backdrop-blur">
                        {category.name}
                      </Badge>
                    )}
                  </Link>
                  <CardHeader>
                    <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      {author && (
                        <>
                          <AuthorByline author={author} size={20} />
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      {published && (
                        <time dateTime={post.published_at ?? undefined}>
                          {published}
                        </time>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{formatReadingTime(post.reading_minutes)}</span>
                    </div>
                    <CardTitle className="text-xl leading-snug">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="hover:text-primary transition-colors"
                      >
                        {post.title}
                      </Link>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-4">
                    {excerpt && (
                      <p className="text-muted-foreground line-clamp-3 text-sm">
                        {excerpt}
                      </p>
                    )}
                    {postTags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        {postTags.map((tag) => (
                          <Link
                            key={tag.id}
                            href={blogHref({
                              ...filters,
                              category: "",
                              tag: tag.slug,
                            })}
                          >
                            <Badge className="hover:border-primary/40 hover:text-primary transition-colors">
                              #{tag.name}
                            </Badge>
                          </Link>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {pageCount > 1 && (
            <nav
              aria-label="Blog pagination"
              className="bg-card/70 ring-border/60 mx-auto flex w-max items-center gap-2 rounded-full p-1.5 text-sm shadow-sm ring-1"
            >
              {currentPage > 1 ? (
                <Button asChild variant="ghost" size="sm">
                  <Link
                    href={blogHref({ ...filters, page: currentPage - 1 })}
                    rel="prev"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Previous
                  </Link>
                </Button>
              ) : (
                <span className="text-muted-foreground px-3 py-1.5 opacity-50">
                  Previous
                </span>
              )}
              <span className="text-muted-foreground px-2 font-medium">
                {currentPage} / {pageCount}
              </span>
              {currentPage < pageCount ? (
                <Button asChild variant="ghost" size="sm">
                  <Link
                    href={blogHref({ ...filters, page: currentPage + 1 })}
                    rel="next"
                  >
                    Next <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              ) : (
                <span className="text-muted-foreground px-3 py-1.5 opacity-50">
                  Next
                </span>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
