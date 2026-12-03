import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtDecode } from 'jwt-decode';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const forbidden = () => new NextResponse(null, { status: 403 });

const blockCrossOrigin = (request: NextRequest) => {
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

export const middleware = (request: NextRequest) => {
  if (request.nextUrl.pathname.startsWith('/api')) {
    return blockCrossOrigin(request);
  }

  const refreshToken = request.cookies.get('refreshToken');
  if (!refreshToken?.value) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  try {
    const decoded = jwtDecode<{ exp: number }>(refreshToken.value);
    if (decoded.exp * 1000 < Date.now()) {
      const response = NextResponse.redirect(new URL('/', request.url));
      response.cookies.delete('refreshToken');
      return response;
    }
  } catch {
    const response = NextResponse.redirect(new URL('/', request.url));
    response.cookies.delete('refreshToken');
    return response;
  }

  return NextResponse.next();
};

export const config = {
  matcher: [
    '/api/:path*',
    '/form/:path*',
    '/notice/:path*',
    '/faq/:path*',
    '/message/:path*',
    '/fair/:path*',
    '/registration/:path*',
    '/analysis/:path*',
    '/schedule/:path*',
  ],
};
