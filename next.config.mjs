// Set only by the GitHub Pages workflow, where the app is served from
// /<repo>/ instead of the domain root. Empty locally and on Vercel.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Fully static export: the app is 100% client-side (IndexedDB, no API),
  // so it can be served from any static host and precached by the service
  // worker for complete offline use.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
};

export default nextConfig;
