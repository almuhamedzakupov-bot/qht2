import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { SignInForm } from '@/components/SignInForm';

export default function SignInPage({ params }: { params: { lang: string } }) {
  const { t } = getT(params.lang as Locale);
  return (
    <div>
      <h1 className="mb-3 text-3xl font-bold">{t('signin_title')}</h1>
      <p className="mb-4 text-mist">{t('auth_text')}</p>
      <SignInForm />
    </div>
  );
}
