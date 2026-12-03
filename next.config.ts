import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Nonaktifkan pengingat upgrade otomatis yang menghentikan proses
  // `next dev` / `next build` setiap kali dijalankan oleh agent.
  experimental: {
    agentUpgrade: false,
  },
  // Izinkan akses dev server dari alamat selain localhost (LAN/Tailscale),
  // supaya koneksi HMR tidak ditolak dan halaman tidak me-refresh berulang.
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "192.168.101.2",
    "169.254.83.107",
    "169.254.50.249",
    "169.254.110.237",
    "169.254.184.100",
    "*.localhost",
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
