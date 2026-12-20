'use client';
import { useFormState } from 'react-dom';
import { useT } from '@/i18n/I18nProvider';
import type { Key } from '@/i18n/dictionaries';
import { ROLES } from '@/lib/roles';
import { createUser, type AdminState } from '@/app/[lang]/admin/actions';

const input = 'w-full rounded-lg border border-line bg-navy-950 px-3 py-2';
const MSG: Record<string, Key> = { ok: 'admin_created', forbidden: 'auth_forbidden', invalid: 'res_invalid', weak: 'admin_weak', exists: 'admin_exists' };

export function AdminUsers() {
  const { t } = useT();
  const [s, action] = useFormState(createUser, { code: null } as AdminState);
  return (
    <form action={action} className="max-w-md space-y-3 rounded-xl border border-line p-4">
      <h2 className="text-xl font-bold">{t('admin_new')}</h2>
      <label className="block text-sm text-mist">{t('admin_name')}<input name="name" required maxLength={80} className={input} /></label>
      <label className="block text-sm text-mist">{t('auth_email')}<input name="email" type="email" required className={input} /></label>
      <label className="block text-sm text-mist">{t('admin_role')}
        <select name="role" defaultValue="coach" className={input}>{ROLES.map((r) => <option key={r} value={r}>{t(`role_${r}` as Key)}</option>)}</select>
      </label>
      <label className="block text-sm text-mist">{t('auth_password')}<input name="password" type="password" required minLength={10} autoComplete="new-password" className={input} /></label>
      <button className="rounded-xl bg-accent px-4 py-2 font-bold text-navy-950">{t('admin_create')}</button>
      {s.code && <p className={`text-sm ${s.code === 'ok' ? 'text-emerald-300' : 'text-amber-300'}`} role="status">{t(MSG[s.code])}</p>}
    </form>
  );
}
