/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // The product renders are 1024x1024 PNGs (~1MB each). Optimising them is
    // the single biggest win for the mobile grid, which shows six at a time.
    formats: ["image/avif", "image/webp"],
  },
}

export default nextConfig
