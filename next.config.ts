import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Optimizes package imports to reduce bundle size
    optimizePackageImports: ['lucide-react', 'date-fns', 'framer-motion'],
  },
};

export default nextConfig;
