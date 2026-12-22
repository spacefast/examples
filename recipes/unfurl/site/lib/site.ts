import type { Preview } from "@/components/Previews";

export const SITE = {
  url: "https://unfurl.view.fast/",
  title: "Unfurl: Preview link cards",
  description:
    "Paste a URL to fetch its Open Graph and Twitter Card metadata and preview how chat apps display it.",
};

/** What this site's own tags say, so the front page can show real cards without a fetch. */
export const OWN_LINK: Preview = {
  url: SITE.url,
  domain: "unfurl.view.fast",
  title: SITE.title,
  description: SITE.description,
  siteName: "Unfurl",
  image: "/card.png",
  imageAlt: "The word Unfurl above four blank link cards",
  favicon: "/icon.svg",
  themeColor: "#e6e8ec",
  twitterCard: "summary_large_image",
  empty: false,
};
