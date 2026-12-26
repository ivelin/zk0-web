import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.zk0.bot" }],
        destination: "https://zk0.bot/:path*",
        permanent: true,
      },
      {
        source: "/CONTRIBUTING.html",
        destination:
          "https://github.com/zk0bot/zk0/blob/main/CONTRIBUTING.md",
        permanent: true,
      },
      {
        source: "/docs/ARCHITECTURE.html",
        destination: "/docs/architecture/",
        permanent: true,
      },
      {
        source: "/docs/DATA-BEATS-PARAMETERS.html",
        destination: "/docs/data-beats-parameters/",
        permanent: true,
      },
      {
        source: "/docs/DESIGN-PARTNERS.html",
        destination: "/docs/design-partners/",
        permanent: true,
      },
      {
        source: "/docs/INSTALLATION.html",
        destination: "/docs/installation/",
        permanent: true,
      },
      {
        source: "/docs/NODE-OPERATORS.html",
        destination: "/docs/node-operators/",
        permanent: true,
      },
      {
        source: "/docs/ROADMAP.html",
        destination: "/docs/roadmap/",
        permanent: true,
      },
      {
        source: "/docs/RUNNING.html",
        destination: "/docs/running/",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/assets/tx101-viewer",
        destination: "/assets/tx101-viewer/index.html",
      },
      {
        source: "/assets/tx101-viewer/",
        destination: "/assets/tx101-viewer/index.html",
      },
    ];
  },
};

export default nextConfig;
