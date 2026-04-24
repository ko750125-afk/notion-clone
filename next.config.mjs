/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // LAN(예: 휴대폰)에서 dev 접속 시 `/_next/*`·HMR WebSocket이 403 되지 않도록 허용 호스트
  // https://nextjs.org/docs/app/api-reference/config/next-config-js/allowedDevOrigins
  allowedDevOrigins: ["192.168.0.100"],
}

export default nextConfig
