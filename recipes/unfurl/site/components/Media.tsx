"use client";

import { useState, type ReactNode } from "react";

/**
 * An image from the page being previewed. The markup can name an image that
 * then fails to load in this browser, which the server cannot know, so the
 * fallback reacts to the real failure, including one that happened before
 * React started.
 */
export function Media({
  src,
  alt,
  className,
  children = null,
}: {
  src: string | null;
  alt: string;
  className?: string;
  children?: ReactNode;
}) {
  const [broken, setBroken] = useState(false);
  if (src === null || broken) return children;
  return (
    // Plain <img>: the source is an arbitrary third-party host, which is
    // exactly what next/image's optimizer is not for.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0) setBroken(true);
      }}
      className={className}
      src={src}
      alt={alt}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
    />
  );
}
