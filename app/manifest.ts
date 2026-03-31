import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ember",
    short_name: "Ember",
    description: "A self-discovery ritual for students becoming who they are.",
    start_url: "/",
    display: "standalone",
    background_color: "#111009",
    theme_color: "#111009",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
