import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sadi Hub",
    short_name: "Sadi Hub",
    description: "Portfolio, experience and writing by Sadi.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f6f8fb",
    theme_color: "#0d9488",
    icons: [
      {
        src: new URL("/icon.svg", siteUrl).toString(),
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
