import type { CSSProperties, ReactNode } from "react";

import type { UnfurlResult } from "@/lib/unfurl";

import { Media } from "./Media";

export type Preview = Pick<
  UnfurlResult,
  "url" | "domain" | "title" | "description" | "siteName" | "image" | "imageAlt" | "favicon" | "themeColor" | "twitterCard" | "empty"
>;

/** Only a plain hex color reaches the style attribute. */
const hex = (value: string | null) => (value && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value) ? value : undefined);

function Host({ name, className, link, children }: { name: string; className: string; link: string; children: ReactNode }) {
  return (
    <section className={`host ${className}`} aria-label={name}>
      <h3>{name}</h3>
      <p className="message">{link}</p>
      {children}
    </section>
  );
}

/**
 * One link in four apps. Each card follows its app's own rules: what it shows,
 * in which order, and what it does when a field is missing. Rendered on the
 * server, so view-source already holds the title and description.
 */
export function Previews({ page }: { page: Preview }) {
  const { domain, description, siteName, image, favicon, empty } = page;
  const title = page.title ?? domain;
  const alt = page.imageAlt ?? "";
  const link = page.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const icon = <Media src={favicon} alt="" className="icon" />;
  const large = page.twitterCard === "summary_large_image";
  const letter = (
    <span className="letter" aria-hidden="true">
      {domain.slice(0, 1)}
    </span>
  );

  return (
    <div className="hosts">
      <Host name="Slack" className="slack" link={link}>
        {empty ? null : (
          <div className="card">
            <p className="site">
              {icon} {siteName ?? domain}
            </p>
            <p className="title">{title}</p>
            {description ? <p className="description">{description}</p> : null}
            <Media src={image} alt={alt} className="picture" />
          </div>
        )}
      </Host>

      <Host name="Discord" className="discord" link={link}>
        {empty ? null : (
          <div className="card" style={{ "--bar": hex(page.themeColor) } as CSSProperties}>
            {siteName ? <p className="site">{siteName}</p> : null}
            <p className="title">{title}</p>
            {description ? <p className="description">{description}</p> : null}
            <Media src={image} alt={alt} className="picture" />
          </div>
        )}
      </Host>

      <Host name="iMessage" className="imessage" link={link}>
        {empty ? null : (
          <div className="card">
            <Media src={image} alt={alt} className="picture" />
            <div className="caption">
              <div>
                <p className="title">{title}</p>
                <p className="site">{domain}</p>
              </div>
              {image ? null : icon}
            </div>
          </div>
        )}
      </Host>

      <Host name="X" className="x" link={link}>
        {empty ? null : large && image ? (
          <>
            <div className="card">
              <Media src={image} alt={alt} className="picture">
                {letter}
              </Media>
              <p className="title">{title}</p>
            </div>
            <p className="from">From {domain}</p>
          </>
        ) : (
          <div className="card small">
            <Media src={image} alt={alt} className="picture">
              {letter}
            </Media>
            <div>
              <p className="site">{domain}</p>
              <p className="title">{title}</p>
              {description ? <p className="description">{description}</p> : null}
            </div>
          </div>
        )}
      </Host>
    </div>
  );
}
