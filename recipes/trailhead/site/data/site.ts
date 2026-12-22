import type { Photo } from "./trails";

export const SITE = {
  name: "Trailhead",
  tagline: "Six walks worth the drive",
  description:
    "Field guide to six trails with distances, elevation profiles, permit rules, and trailhead notes.",
  url: "https://trailhead.view.fast",
  /** Cropped to the social card by the Site Accelerator. */
  cardPhoto: {
    src: "https://images.unsplash.com/photo-1726533870778-8be51bf99bb1",
    alt: "Aerial view of banded rhyolite ridges and a switchback footpath at Landmannalaugar",
    credit: "Unsplash",
  } satisfies Photo,
};
