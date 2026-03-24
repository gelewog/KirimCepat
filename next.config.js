/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion', '@radix-ui/react-dropdown-menu', '@radix-ui/react-dialog', '@radix-ui/react-select', '@radix-ui/react-checkbox'],
  },
}

module.exports = nextConfig
