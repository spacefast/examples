// The published site serves WordPress and the export at the same origin.
// During sf dev, WordPress listens on a second local port.
const localSite = process.env.NODE_ENV === "development" && process.env.SPACE_URL;

/** @type {import('next').NextConfig} */
const nextConfig = localSite
  ? {
      async rewrites() {
        return [{ source: "/wp-json/:path*", destination: `${localSite}/wp-json/:path*` }];
      },
    }
  : { output: "export", trailingSlash: true };

export default nextConfig;
