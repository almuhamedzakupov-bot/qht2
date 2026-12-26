'use client';
import Link from 'next/link';
import { useFormState } from 'react-dom';
import { useT } from '@/i18n/I18nProvider';
import type { Key } from '@/i18n/dictionaries';
import { signIn, type SignInState } from '@/app/[lang]/signin/actions';

const input = 'w-full rounded-lg border border-line bg-navy-950 px-3 py-2';
const MSG: Record<string, Key> = { bad: 'auth_bad', no_account: 'auth_no_account', not_configured: 'auth_not_configured', locked: 'auth_locked' };

export function SignInForm() {
  const { t, lang } = useT();
  const [s, action] = useFormState(signIn, { code: null } as SignInState);
  return (
    <form action={action} className="max-w-sm space-y-3">
      <input type="hidden" name="lang" value={lang} />
      <label className="block text-sm text-mist">{t('auth_email')}<input name="email" type="email" required autoComplete="username" className={input} /></label>
      <label className="block text-sm text-mist">{t('auth_password')}<input name="password" type="password" required autoComplete="current-password" className={input} /></label>
      <button className="rounded-xl bg-accent px-4 py-2 font-bold text-navy-950">{t('auth_submit')}</button>
      {s.code && <p className="text-sm text-amber-300" role="alert">{t(MSG[s.code])}</p>}
      {s.code === 'no_account' && <Link href={`/${lang}/signup`} className="inline-block rounded-xl bg-accent px-4 py-2 font-bold text-navy-950">{t('signup_title')}</Link>}
      <p className="text-sm text-mist"><Link href={`/${lang}/signup`} className="text-accent underline">{t('signup_title')}</Link></p>
    </form>
  );
}
