import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingExcludes: {
    "*": [
      "node_modules/typescript",
      "node_modules/@img",
      "node_modules/eslint",
      "node_modules/@swc/core-linux-x64-gnu",
      "node_modules/@swc/core-linux-x64-musl",
      "node_modules/next/dist/compiled/@next/swc-linux-x64-gnu",
      "node_modules/next/dist/compiled/@next/swc-linux-x64-musl",
      "node_modules/prisma",
    ],
  },
};

export default nextConfig;
