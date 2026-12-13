/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  async headers() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const isDevelopment = process.env.NODE_ENV === 'development'
    const localSupabase = isDevelopment && supabaseUrl && URL.canParse(supabaseUrl)
      ? new URL(supabaseUrl)
      : null
    const localSupabaseOrigin = localSupabase?.protocol === 'http:' &&
      ['127.0.0.1', 'localhost', '[::1]'].includes(localSupabase.hostname)
      ? localSupabase.origin
      : null

    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'none'",
              "object-src 'none'",
              `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ''}`,
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://*.supabase.co",
              "font-src 'self' data:",
              `connect-src 'self' https://*.supabase.co wss://*.supabase.co${localSupabaseOrigin ? ` ${localSupabaseOrigin}` : ''}`,
              "worker-src 'self' blob:",
              "manifest-src 'self'",
              ...(localSupabaseOrigin ? [] : ['upgrade-insecure-requests']),
            ].join('; '),
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
        ],
      },
      ...['/register-sw.js', '/sw.js'].map((source) => ({
        source,
        headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }],
      })),
      {
        source: '/manifest.json',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/manifest+json',
          },
        ],
      },
    ];
  },
};

export default nextConfig;

