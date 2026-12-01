import { ArrowRight, Briefcase, MapPin, PenLine, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AuthorByline } from "@/components/blog/author-byline";
import { ProfileAvatar } from "@/components/profile-avatar";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublicAuthors, getPublishedPosts } from "@/lib/data/blog";
import { excerptFromMarkdown, formatReadingTime } from "@/lib/domain/blog";
import {
  getPublicExperiences,
  getPublicProfile,
  getPublicSkills,
} from "@/lib/data/portfolio";
import { PUBLIC_BUCKET, publicObjectUrl } from "@/lib/supabase/storage";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profile, latestPosts, experiences, skills] = await Promise.all([
    getPublicProfile(),
    getPublishedPosts({ pageSize: 3 }),
    getPublicExperiences(),
    getPublicSkills(),
  ]);
  const latestAuthors = await getPublicAuthors(
    latestPosts.posts.map((post) => post.author_id),
  );
  const latestAuthorById = new Map(
    latestAuthors.map((author) => [author.id, author]),
  );

  return (
    <div className="space-y-16">
      <section className="border-border/60 bg-card/60 relative overflow-hidden rounded-3xl border p-6 shadow-[0_28px_70px_-48px_rgba(15,23,42,0.55)] sm:p-10">
        <div
          aria-hidden="true"
          className="bg-primary/10 absolute -top-28 -right-24 h-72 w-72 rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl"
        />
        <div className="relative grid gap-10 md:grid-cols-[1fr_auto] md:items-center">
          <div className="space-y-6">
            <div className="bg-background/70 text-muted-foreground border-border/70 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm backdrop-blur">
              <Sparkles className="text-primary h-3.5 w-3.5" />
              Portfolio, writing &amp; ideas
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
                Hi, I&apos;m{" "}
                <span className="bg-gradient-to-r from-teal-600 to-emerald-500 bg-clip-text text-transparent dark:from-teal-300 dark:to-emerald-200">
                  {profile?.display_name ?? "Sadi"}
                </span>
              </h1>
              <p className="text-muted-foreground mt-4 max-w-2xl text-xl sm:text-2xl">
                {profile?.headline ?? "Building useful things with software."}
              </p>
              {profile?.location && (
                <p className="text-muted-foreground mt-3 flex items-center gap-1.5 text-sm">
                  <MapPin className="text-primary h-4 w-4" />
                  {profile.location}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/about#experience">
                  Explore my work <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/contact">Get in touch</Link>
              </Button>
            </div>
          </div>
          <div className="relative flex justify-center md:justify-end">
            <ProfileAvatar
              profile={profile}
              className="h-40 w-40 sm:h-52 sm:w-52"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="latest-blog-heading">
        <SectionHeading
          id="latest-blog-heading"
          eyebrow="From the journal"
          title="Latest writing"
          description="Notes on building, learning and everything in between."
          action={
            <Button asChild variant="ghost" size="sm">
              <Link href="/blog">
                View all posts <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          }
        />

        {latestPosts.posts.length === 0 ? (
          <Card>
            <CardContent className="text-muted-foreground py-10 text-center">
              No published posts yet. Content appears here once the owner
              publishes it.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {latestPosts.posts.map((post) => {
              const date = formatDate(post.published_at);
              const author = latestAuthorById.get(post.author_id);
              const cover = publicObjectUrl(PUBLIC_BUCKET, post.cover_path);

              return (
                <Card
                  key={post.id}
                  className="group flex flex-col overflow-hidden"
                >
                  <Link
                    href={`/blog/${post.slug}`}
                    className="block overflow-hidden"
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
                  </Link>
                  <CardHeader>
                    <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      {author && (
                        <>
                          <AuthorByline author={author} size={20} />
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      {date && <span>{date}</span>}
                      <span aria-hidden="true">·</span>
                      <span>{formatReadingTime(post.reading_minutes)}</span>
                    </div>
                    <CardTitle className="text-lg leading-snug">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="hover:text-primary transition-colors"
                      >
                        {post.title}
                      </Link>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-muted-foreground line-clamp-3 text-sm">
                      {post.excerpt || excerptFromMarkdown(post.content_md)}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section
        aria-label="Background highlights"
        className="grid gap-5 md:grid-cols-2"
      >
        <Card className="from-card via-card to-primary/5 bg-gradient-to-br">
          <CardHeader>
            <p className="text-primary mb-1 flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
              <Briefcase className="h-3.5 w-3.5" />
              Currently
            </p>
            <CardTitle className="text-2xl">
              {experiences[0]?.position ?? "Building something new"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {experiences[0] ? (
              <div className="space-y-1">
                <p className="text-muted-foreground font-medium">
                  {experiences[0].company}
                </p>
                <p className="text-muted-foreground text-sm">
                  Experience, responsibilities and the tools behind the work.
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">
                No experience published yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <p className="text-primary mb-1 flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Toolkit
            </p>
            <CardTitle className="text-2xl">Top skills</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {skills.slice(0, 8).map((skill) => (
              <Badge
                key={skill.id}
                className="bg-primary/5 text-primary ring-primary/15"
              >
                {skill.name}
              </Badge>
            ))}
            {skills.length === 0 && (
              <p className="text-muted-foreground text-sm">
                No skills published yet.
              </p>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
