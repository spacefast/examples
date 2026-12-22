// sf dev runs the app on another port. A published Space serves both from one address.
const localApp = process.env.NODE_ENV === "development" && process.env.SPACE_URL;

/** @type {import("next").NextConfig} */
const nextConfig = localApp
  ? {
      async rewrites() {
        return [{ source: "/wp-json/:path*", destination: `${localApp}/wp-json/:path*` }];
      },
    }
  : {};

export default nextConfig;
