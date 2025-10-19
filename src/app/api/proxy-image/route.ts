import { NextResponse } from 'next/server'

const ALLOWED_HOST_PATTERNS = [/\.binance\.com$/i, /\.bnbstatic\.com$/i]

function isAllowedHost(url: URL) {
  return ALLOWED_HOST_PATTERNS.some((pattern) => pattern.test(url.hostname))
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const targetUrl = searchParams.get('url')

  if (!targetUrl) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 })
  }

  let parsedUrl: URL
  try {
    parsedUrl = new URL(targetUrl)
  } catch {
    return NextResponse.json({ error: 'Invalid url parameter' }, { status: 400 })
  }

  if (parsedUrl.protocol !== 'https:') {
    return NextResponse.json({ error: 'Only HTTPS sources are allowed' }, { status: 400 })
  }

  if (!isAllowedHost(parsedUrl)) {
    return NextResponse.json({ error: 'Host not allowed' }, { status: 403 })
  }

  const upstreamResponse = await fetch(parsedUrl, {
    headers: {
      // Set Referer/User-Agent to mimic browser access if Binance requires it
      Referer: 'https://www.binance.com/',
      'User-Agent': 'NextAlpha/1.0 (+https://nextalpha.dev)',
      Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
    },
    cache: 'no-store',
  })

  if (!upstreamResponse.ok) {
    return NextResponse.json(
      { error: 'Upstream image request failed', status: upstreamResponse.status },
      { status: 502 }
    )
  }

  const contentType = upstreamResponse.headers.get('content-type') ?? 'image/png'
  const arrayBuffer = await upstreamResponse.arrayBuffer()

  return new NextResponse(arrayBuffer, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400, immutable',
    },
  })
}

