import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PokerScrum",
    short_name: "PokerScrum",
    description: "Planning Poker online, rápido y sin registro visible.",
    start_url: "/",
    display: "standalone",
    background_color: "#06110e",
    theme_color: "#06110e",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
