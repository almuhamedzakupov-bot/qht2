'use client';
import { useFormState } from 'react-dom';
import { useT } from '@/i18n/I18nProvider';
import type { Key } from '@/i18n/dictionaries';
import { registerPlayer, type RegState } from '@/app/[lang]/register/actions';

const input = 'w-full rounded-lg border border-line bg-navy-950 px-3 py-2';
const MSG: Record<string, Key> = { need_signin: 'res_need_signin', forbidden: 'auth_forbidden', invalid: 'res_invalid', no_consent: 'reg_no_consent', has_profile: 'reg_has_profile', no_org: 'res_invalid' };

export function RegisterForm({ orgs }: { orgs: { id: string; name: string; city: string }[] }) {
  const { t, lang } = useT();
  const [s, action] = useFormState(registerPlayer, { code: null } as RegState);
  return (
    <form action={action} className="max-w-md space-y-3 rounded-xl border border-line p-4">
      <input type="hidden" name="lang" value={lang} />
      <label className="block text-sm text-mist">{t('reg_name')}<input name="name" required minLength={2} maxLength={80} className={input} /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm text-mist">{t('f_age')}<select name="age" className={input}>{['U12', 'U14', 'U16', 'U18', 'U20'].map((a) => <option key={a}>{a}</option>)}</select></label>
        <label className="block text-sm text-mist">{t('f_position')}<select name="position" className={input}>{['C', 'LW', 'RW', 'D', 'G'].map((p) => <option key={p} value={p}>{t(`pos_${p}` as Key)}</option>)}</select></label>
      </div>
      <label className="block text-sm text-mist">{t('f_org')}<select name="orgId" className={input}>{orgs.map((o) => <option key={o.id} value={o.id}>{o.name} · {o.city}</option>)}</select></label>
      <label className="flex gap-2 text-sm"><input type="checkbox" name="consent" required className="mt-1" /><span>{t('reg_consent')}</span></label>
      <button className="rounded-xl bg-accent px-4 py-2 font-bold text-navy-950">{t('reg_submit')}</button>
      {s.code && <p className="text-sm text-amber-300" role="alert">{t(MSG[s.code])}</p>}
    </form>
  );
}
