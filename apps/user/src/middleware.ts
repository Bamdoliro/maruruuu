import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const forbidden = () => new NextResponse(null, { status: 403 });

export const middleware = (request: NextRequest) => {
  if (SAFE_METHODS.has(request.method)) return NextResponse.next();

  const site = request.headers.get('sec-fetch-site');
  if (site) {
    return site === 'same-origin' || site === 'none' ? NextResponse.next() : forbidden();
  }

  const origin = request.headers.get('origin');
  if (!origin) return NextResponse.next();

  try {
    return new URL(origin).host === request.headers.get('host')
      ? NextResponse.next()
      : forbidden();
  } catch {
    return forbidden();
  }
};

export const config = {
  matcher: ['/api/:path*', '/session/clear'],
};
