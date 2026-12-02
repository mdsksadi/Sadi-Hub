import type { MetadataRoute } from "next";
import { getPublishedPostEntries } from "@/lib/data/blog";
import { getPublicProjects } from "@/lib/data/portfolio";
import { absoluteUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

function postLastModified(updatedAt: string): Date {
  const date = new Date(updatedAt);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    "/",
    "/blog",
    "/about",
    "/experience",
    "/education",
    "/skills",
    "/projects",
    "/resume",
    "/contact",
  ];
  const [projects, postEntries] = await Promise.all([
    getPublicProjects(),
    getPublishedPostEntries(),
  ]);

  return [
    ...staticPaths.map((path) => ({
      url: absoluteUrl(path),
      lastModified: new Date(),
      changeFrequency: (path === "/blog" ? "weekly" : "monthly") as
        "weekly" | "monthly",
      priority: path === "/" ? 1 : 0.7,
    })),
    ...projects.map((project) => ({
      url: absoluteUrl(`/projects/${project.slug}`),
      lastModified: new Date(project.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...postEntries.map((entry) => ({
      url: absoluteUrl(`/blog/${entry.slug}`),
      lastModified: postLastModified(entry.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
