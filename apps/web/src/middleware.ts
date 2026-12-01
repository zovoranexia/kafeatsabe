import { NextResponse, type NextRequest } from 'next/server';
import { DEFAULT_LOCALE, LOCALE_CODES, isLocale, type Locale } from '@kafe/shared';

const COOKIE = 'NEXT_LOCALE';

/** Best match for Accept-Language, e.g. "pt-PT,pt;q=0.9,en;q=0.8" → "pt". */
function fromAcceptLanguage(header: string | null): Locale | null {
  if (!header) return null;
  const wanted = header
    .split(',')
    .map((part) => {
      const [tag, q] = part.trim().split(';q=');
      return { tag: tag.toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { tag } of wanted) {
    const base = tag.split('-')[0];
    const alias: Record<string, Locale> = { tl: 'fil', ind: 'id', in: 'id', zlm: 'ms' };
    const candidate = alias[base] ?? base;
    if ((LOCALE_CODES as readonly string[]).includes(candidate)) return candidate as Locale;
  }
  return null;
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split('/')[1];

  // Persist the locale chosen in the URL prefix.
  if (isLocale(first)) {
    const res = NextResponse.next();
    if (req.cookies.get(COOKIE)?.value !== first) {
      res.cookies.set(COOKIE, first, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
    }
    return res;
  }

  const cookie = req.cookies.get(COOKIE)?.value;
  const locale = isLocale(cookie) ? cookie : (fromAcceptLanguage(req.headers.get('accept-language')) ?? DEFAULT_LOCALE);
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  url.search = search;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip the backoffice, API proxy, uploads, Next internals and any file with an extension.
  matcher: ['/((?!admin|api|uploads|frames|flags|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)'],
};
