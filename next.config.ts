import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/about.php", destination: "/about", permanent: true },
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/menu.php", destination: "/menu", permanent: true },
      { source: "/gallery.php", destination: "/gallery", permanent: true },
      { source: "/catering.php", destination: "/catering", permanent: true },
      { source: "/franchise.php", destination: "/franchise", permanent: true },
      { source: "/reservation.php", destination: "/reservation", permanent: true },
    ];
  },
};

export default nextConfig;
