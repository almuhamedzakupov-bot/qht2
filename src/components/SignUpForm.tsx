'use client';
import Link from 'next/link';
import { useFormState } from 'react-dom';
import { useT } from '@/i18n/I18nProvider';
import type { Key } from '@/i18n/dictionaries';
import { SELF_ROLES } from '@/lib/roles';
import { signUp, type SignUpState } from '@/app/[lang]/signup/actions';

const input = 'w-full rounded-lg border border-line bg-navy-950 px-3 py-2';
const MSG: Record<string, Key> = { invalid: 'res_invalid', weak: 'admin_weak', exists: 'admin_exists', not_configured: 'auth_not_configured', busy: 'auth_locked' };

export function SignUpForm() {
  const { t, lang } = useT();
  const [s, action] = useFormState(signUp, { code: null } as SignUpState);
  return (
    <form action={action} className="max-w-sm space-y-3">
      <input type="hidden" name="lang" value={lang} />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className="block text-sm text-mist">{t('admin_name')}<input name="name" required maxLength={80} className={input} /></label>
      <label className="block text-sm text-mist">{t('auth_email')}<input name="email" type="email" required autoComplete="username" className={input} /></label>
      <label className="block text-sm text-mist">{t('admin_role')}
        <select name="role" defaultValue="coach" className={input}>{SELF_ROLES.map((r) => <option key={r} value={r}>{t(`role_${r}` as Key)}</option>)}</select>
      </label>
      <p className="text-xs text-mist">{t('signup_hint')}</p>
      <label className="block text-sm text-mist">{t('auth_password')}<input name="password" type="password" required minLength={10} autoComplete="new-password" className={input} /></label>
      <button className="rounded-xl bg-accent px-4 py-2 font-bold text-navy-950">{t('signup_submit')}</button>
      {s.code && <p className="text-sm text-amber-300" role="alert">{t(MSG[s.code])}</p>}
      <p className="text-sm text-mist"><Link href={`/${lang}/signin`} className="text-accent underline">{t('signup_have')}</Link></p>
    </form>
  );
}
