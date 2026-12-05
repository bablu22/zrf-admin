/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // Do not set output: "export" — Amplify Hosting Compute needs the .next SSR build.
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "http", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "api.zrf.info" },
      { protocol: "http", hostname: "api.zrf.info" },
      { protocol: "https", hostname: "**.elb.amazonaws.com" },
      { protocol: "http", hostname: "**.elb.amazonaws.com" },
    ],
  },
  outputFileTracingExcludes: {
    "*": [
      "node_modules/@swc/core-linux-x64-gnu/**/*",
      "node_modules/@swc/core-linux-x64-musl/**/*",
      "node_modules/@esbuild/**/*",
      "node_modules/webpack/**/*",
      "node_modules/terser/**/*",
      "node_modules/typescript/**/*",
      "node_modules/eslint/**/*",
    ],
  },
  experimental: {
    optimizePackageImports: [
      "@mui/material",
      "@mui/icons-material",
      "@mui/lab",
      "@tabler/icons-react",
      "lucide-react",
    ],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        url: false,
        zlib: false,
        http: false,
        https: false,
        assert: false,
        os: false,
        path: false,
      };
    }

    if (isServer) {
      config.externals.push({
        "jodit-react": "commonjs jodit-react",
      });
    }

    return config;
  },
};

module.exports = nextConfig;
