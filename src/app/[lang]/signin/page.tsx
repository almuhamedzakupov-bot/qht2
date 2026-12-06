import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';

export default function SignInPage({ params }: { params: { lang: string } }) {
  const { t } = getT(params.lang as Locale);
  return (
    <div>
      <h1 className="mb-3 text-3xl font-bold">{t('signin_title')}</h1>
      <p className="text-mist">{t('signin_text')}</p>
    </div>
  );
}
