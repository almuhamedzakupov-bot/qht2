import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { canWrite, getSession } from '@/lib/auth';
import { repo } from '@/lib/repository';
import { RegisterForm } from '@/components/RegisterForm';

export const dynamic = 'force-dynamic';

export default async function RegisterPage({ params }: { params: { lang: string } }) {
  const { t } = getT(params.lang as Locale);
  const s = await getSession();
  if (!s) redirect(`/${params.lang}/signin`);
  if (!canWrite(s)) return <p className="text-amber-300">{t(s.role === 'coach' ? 'auth_pending' : 'auth_forbidden')}</p>;
  const mine = null as { id: string; name: string } | null;
  const orgs = (await repo.listOrganizations()).map((o) => ({ id: o.id, name: o.name, city: o.city }));
  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">{t('reg_title')}</h1>
      <p className="mb-5 text-mist">{t('reg_intro')}</p>
      {mine ? <Link href={`/${params.lang}/players/${mine.id}`} className="text-accent underline">{t('reg_has_profile')} → {mine.name}</Link> : <RegisterForm orgs={orgs} />}
    </div>
  );
}
