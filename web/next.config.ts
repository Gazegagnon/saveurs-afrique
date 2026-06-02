import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Strapi en local (127.0.0.1 / localhost) : sans cela, l’optimiseur next/image
    // refuse les IP privées (SSRF) et les images Strapi ne s’affichent pas.
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      { protocol: "http", hostname: "127.0.0.1", port: "1337", pathname: "/uploads/**" },
      { protocol: "http", hostname: "localhost", port: "1337", pathname: "/uploads/**" },
    ],
  },
};

export default nextConfig;
