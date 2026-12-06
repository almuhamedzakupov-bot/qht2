import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';

export default function AboutPage({ params }: { params: { lang: string } }) {
  const { t } = getT(params.lang as Locale);
  return (
    <div className="max-w-2xl">
      <h1 className="mb-3 text-3xl font-bold">{t('about_title')}</h1>
      <p className="mb-3">{t('about_text')}</p>
      <p className="text-sm text-mist">{t('rating_disclaimer')} {t('missing_data')}</p>
    </div>
  );
}
