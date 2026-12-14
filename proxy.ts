import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { parseSetCookie } from 'cookie';
import { checkSession } from './lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken')?.value;
  const refreshToken = cookieStore.get('refreshToken')?.value;

  const isPublicRoute = publicRoutes.some((route) =>
    pathname.startsWith(route),
  );
  const isPrivateRoute = privateRoutes.some((route) =>
    pathname.startsWith(route),
  );

  if (!accessToken) {
    if (refreshToken) {
      // Access token expired: try to renew the session with the refresh token.
      try {
        const res = await checkSession();
        const setCookie = res.headers['set-cookie'];

        if (setCookie) {
          const cookieArray = Array.isArray(setCookie)
            ? setCookie
            : [setCookie];
          const parsedCookies = cookieArray.map((cookieStr) =>
            parseSetCookie(cookieStr),
          );

          let response: NextResponse;

          if (isPublicRoute) {
            response = NextResponse.redirect(new URL('/', request.url));
          } else {
            // Pass the fresh tokens on to this request's server components
            // through a new Cookie header (the incoming request is not changed).
            const freshCookies = new Map(
              request.cookies.getAll().map(({ name, value }) => [name, value]),
            );
            for (const { name, value } of parsedCookies) {
              if (value) freshCookies.set(name, value);
            }
            const requestHeaders = new Headers(request.headers);
            requestHeaders.set(
              'cookie',
              [...freshCookies]
                .map(([name, value]) => `${name}=${value}`)
                .join('; '),
            );
            response = NextResponse.next({
              request: { headers: requestHeaders },
            });
          }

          // Save the fresh tokens in the browser.
          for (const parsed of parsedCookies) {
            if (parsed.value) {
              response.cookies.set(parsed.name, parsed.value, parsed);
            }
          }
          return response;
        }
      } catch {
        // Session could not be renewed: treat the user as signed out.
      }
    }

    if (isPrivateRoute) {
      return NextResponse.redirect(new URL('/sign-in', request.url));
    }
    return NextResponse.next();
  }

  if (isPublicRoute) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/profile/:path*', '/notes/:path*', '/sign-in', '/sign-up'],
};
