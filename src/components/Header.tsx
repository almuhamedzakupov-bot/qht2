'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { signOut } from '@/app/[lang]/signin/actions';
import { useT } from '@/i18n/I18nProvider';
import type { Key } from '@/i18n/dictionaries';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';

const ITEMS: { seg: string; key: Key }[] = [
  { seg: '', key: 'nav_home' }, { seg: 'players', key: 'nav_players' }, { seg: 'scouting', key: 'nav_scouting' },
  { seg: 'teams', key: 'nav_teams' }, { seg: 'statistics', key: 'nav_stats' }, { seg: 'about', key: 'nav_about' },
];

export function Header() {
  const { lang, t } = useT();
  const path = usePathname();
  const [user, setUser] = useState<{ name: string; role: string; approved: boolean } | null>(null);
  useEffect(() => { fetch('/api/session', { cache: 'no-store' }).then((r) => r.json()).then((d) => setUser(d.user)).catch(() => {}); }, [path]);
  const items = [...ITEMS, ...(user && user.approved && ['admin', 'coach', 'scout'].includes(user.role) ? [{ seg: 'data', key: 'nav_data' as Key }] : []), ...(user ? [{ seg: 'register', key: 'nav_register' as Key }] : []), ...(user?.role === 'admin' ? [{ seg: 'admin', key: 'nav_admin' as Key }] : [])];
  const active = (seg: string) => (seg === '' ? path === `/${lang}` : path.startsWith(`/${lang}/${seg}`));

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-navy-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2">
        <Link href={`/${lang}`} className="flex items-center gap-2 font-bold leading-tight">
          <Logo /> <span className="hidden text-sm sm:block">QAZAQ<br />HOCKEY TALENT</span>
        </Link>
        <nav className="order-last flex w-full gap-1 overflow-x-auto md:order-none md:w-auto md:flex-1">
          {items.map(({ seg, key }) => (
            <Link key={key} href={`/${lang}${seg ? `/${seg}` : ''}`}
              className={cn('whitespace-nowrap rounded-lg px-3 py-1.5 text-sm', active(seg) ? 'bg-navy-700 text-accent' : 'text-mist hover:text-ice')}>
              {t(key)}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LanguageSwitcher />
          {user ? (
            <div className="flex items-center gap-2 text-sm"><Link href={`/${lang}/account`} className="text-ice hover:underline">{user.name}</Link><form action={signOut}><input type="hidden" name="lang" value={lang} /><button className="text-mist hover:text-ice">{t('auth_signout')}</button></form></div>
          ) : (
            <Link href={`/${lang}/signin`} className="text-sm text-mist hover:text-ice">{t('nav_signin')}</Link>
          )}
          <Link href={`/${lang}/players`} className="hidden rounded-xl bg-accent px-4 py-2 text-sm font-bold text-navy-950 sm:block">{t('cta_explore')}</Link>
        </div>
      </div>
    </header>
  );
}
