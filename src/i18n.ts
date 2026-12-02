import { SITE } from 'astrowind:config';
import { getPermalink } from '~/utils/permalinks';

export type Locale = 'en' | 'vi';

export const locales: Locale[] = ['en', 'vi'];

export function getPagePath(pathname: string): string {
  const base = (SITE.base || '/').replace(/\/$/, '');
  return (
    pathname
      .slice(base.length)
      .replace(/^\/vi(?=\/|$)/, '')
      .replace(/\/$/, '') || '/'
  );
}

export function getLocale(pathname: string): Locale {
  const base = (SITE.base || '/').replace(/\/$/, '');
  return /^\/vi(?:\/|$)/.test(pathname.slice(base.length)) ? 'vi' : 'en';
}

export function getLocalizedPermalink(path: string, locale: Locale): string {
  return getPermalink(`${locale === 'vi' ? '/vi' : ''}${path === '/' ? '' : path}` || '/');
}
