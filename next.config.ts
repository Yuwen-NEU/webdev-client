import type { NextConfig } from "next";

// When deployed, the API is an https:// URL. Kambaz calls it through /backend
// on this site (see app/(kambaz)/httpServer.ts), and this rewrite forwards
// those requests, so the session cookie is first-party for the browser.
const API = process.env.NEXT_PUBLIC_HTTP_SERVER ?? "";

const nextConfig: NextConfig = {
  async rewrites() {
    return API.startsWith("https://")
      ? [{ source: "/backend/:path*", destination: `${API}/:path*` }]
      : [];
  },
};

export default nextConfig;
