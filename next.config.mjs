/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["pdf2json", "mammoth"],
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
}

export default nextConfig
