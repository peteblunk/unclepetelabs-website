import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  outputFileTracingIncludes: {
    '/akh/study-guides': ['./study/**/*'],
    '/educational-platforms': ['./study/**/*'],
    '/study': ['./study/**/*'],
    '/study/flashcards': ['./study/**/*'],
    '/study/spiral': ['./study/**/*'],
    '/study/[slug]': ['./study/**/*'],
    '/study/lab/[chapterId]': ['./study/**/*'],
    '/api/study/catalog': ['./study/**/*'],
    '/api/study/doc/[slug]': ['./study/**/*'],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
