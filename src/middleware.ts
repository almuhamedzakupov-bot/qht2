import { NextResponse, type NextRequest } from 'next/server';

const locales = ['ru', 'kk', 'en', 'zh'];
const DEFAULT = 'ru';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  const saved = req.cookies.get('NEXT_LOCALE')?.value;
  const locale = saved && locales.includes(saved) ? saved : DEFAULT;
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/((?!_next|api|.*\\..*).*)'] };
