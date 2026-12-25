import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export so the site can be hosted anywhere (GitHub Pages, Vercel, Netlify).
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
