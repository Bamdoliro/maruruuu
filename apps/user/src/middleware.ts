import isCrossOriginMutation from '@maru/utils/functions/isCrossOriginMutation';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export const middleware = (request: NextRequest) => {
  if (isCrossOriginMutation(request.method, request.headers)) {
    return new NextResponse(null, { status: 403 });
  }

  return NextResponse.next();
};

export const config = {
  matcher: ['/api/:path*', '/session/clear'],
};
