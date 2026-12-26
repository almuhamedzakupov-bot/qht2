import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { SignUpForm } from '@/components/SignUpForm';

export default function SignUpPage({ params }: { params: { lang: string } }) {
  const { t } = getT(params.lang as Locale);
  return (
    <div>
      <h1 className="mb-3 text-3xl font-bold">{t('signup_title')}</h1>
      <p className="mb-4 text-mist">{t('signup_text')}</p>
      <SignUpForm />
    </div>
  );
}
