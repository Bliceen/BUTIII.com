import type { MetadataRoute } from "next";

/** Lets a buyer pin the site to a phone home screen with the right name, colour and icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BUTIII · Wild Himalayan Yarsagumba",
    short_name: "BUTIII",
    description: "Wild Yarsagumba from Nepal's high Himalaya, for importers.",
    start_url: "/",
    display: "browser",
    background_color: "#1E2123",
    theme_color: "#1E2123",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
