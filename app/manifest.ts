import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ScrumPoker",
    short_name: "ScrumPoker",
    description: "Planning Poker online, rápido y sin registro visible.",
    start_url: "/",
    display: "standalone",
    background_color: "#080b17",
    theme_color: "#4f46e5",
    icons: [
      { src: "/brand/scrum-poker-indigo-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/scrum-poker-indigo-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
