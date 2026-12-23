import { NextResponse } from 'next/server'

export async function GET() {
  const version =
    process.env.NEXT_PUBLIC_APP_VERSION ||
    process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) ||
    '2026.12.22.2'

  return NextResponse.json(
    {
      version,
      cacheVersion: 'altus-checador-v3',
      updatedAt: '2026-12-22T23:40:00-06:00',
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      },
    }
  )
}
