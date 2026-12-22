import type { Photo } from "./trails";

export const SITE = {
  name: "Trailhead",
  tagline: "Six walks worth the drive",
  description:
    "Field guide to six trails with distances, elevation profiles, permit rules, and trailhead notes.",
  url: "https://trailhead.view.fast",
  heroPhoto: {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4",
    alt: "First light on a snow-covered summit rising above low cloud",
    credit: "Unsplash",
  } satisfies Photo,
  fieldPhoto: {
    src: "https://images.unsplash.com/photo-1533240332313-0db49b459ad6",
    alt: "Hiker walking a narrow ridge trail above a mountain lake",
    credit: "Unsplash",
  } satisfies Photo,
};
