import type { NextConfig } from "next";

// Static export: `npm run build` writes a self-contained site to /out.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // no floating "N" dev indicator in `npm run dev`
  devIndicators: false,
};

export default nextConfig;
