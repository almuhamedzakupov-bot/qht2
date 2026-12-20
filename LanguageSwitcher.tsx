'use client';
import { usePathname, useRouter } from 'next/navigation';
import { localeMeta, locales, type Locale } from '@/i18n/config';
import { useT } from '@/i18n/I18nProvider';

export function LanguageSwitcher() {
  const { lang, t } = useT();
  const path = usePathname();
  const router = useRouter();

  function change(next: Locale) {
    document.cookie = `NEXT_LOCALE=${next};path=/;max-age=31536000;samesite=lax`;
    const rest = path.split('/').slice(2).join('/');
    router.push(`/${next}${rest ? `/${rest}` : ''}`);
  }

  return (
    <select
      aria-label={t('lang_label')}
      value={lang}
      onChange={(e) => change(e.target.value as Locale)}
      className="rounded-lg border border-line bg-navy-800 px-2 py-1.5 text-sm"
    >
      {locales.map((l) => (
        <option key={l} value={l}>{localeMeta[l].flag} {localeMeta[l].name}</option>
      ))}
    </select>
  );
}
