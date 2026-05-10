/** @type {import('next').NextConfig} */

function backendOriginHostname() {
  const raw = process.env.NEXT_PUBLIC_BACKEND_ORIGIN?.trim();
  if (!raw) return null;
  try {
    const url = raw.startsWith('http') ? raw : `https://${raw}`;
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

const backendHost = backendOriginHostname();

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'interesnoitochka.ru',
      },
      {
        protocol: 'https',
        hostname: 'qrtag.net',
      },
      {
        protocol: 'https',
        hostname: 'i.vimeocdn.com',
      },
      {
        protocol: 'https',
        hostname: 'i.pinimg.com',
      },
      ...(backendHost
        ? [
            {
              protocol: 'https',
              hostname: backendHost,
            },
          ]
        : []),
    ],
    domains: ['interesnoitochka.ru', 'i.pinimg.com', ...(backendHost ? [backendHost] : [])],
  },
  async rewrites() {
    const raw = process.env.NEXT_PUBLIC_BACKEND_ORIGIN?.trim();
    if (!raw) return [];
    const base = raw.replace(/\/$/, '');
    const destinationBase = base.startsWith('http') ? base : `https://${base}`;
    return [
      {
        source: '/api/v1/:path*',
        destination: `${destinationBase}/api/v1/:path*`,
        //исключаем редирект моковых запросов
        missing: [{ type: 'header', key: 'x-mock', value: 'true' }],
      },
    ];
  },
};

export default nextConfig;
