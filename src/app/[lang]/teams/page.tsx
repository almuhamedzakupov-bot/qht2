import Link from 'next/link';
import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { repo } from '@/lib/repository';
import { DemoBadge } from '@/components/Badges';

export default async function TeamsPage({ params }: { params: { lang: string } }) {
  const lang = params.lang as Locale;
  const { t } = getT(lang);
  const orgs = await repo.listOrganizations();
  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">{t('nav_teams')}</h1>
      <p className="mb-5 flex items-center gap-2 text-sm text-mist"><DemoBadge /> {t('demo_notice')}</p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {orgs.map((o) => (
          <section key={o.id} className="rounded-xl border border-line bg-navy-800 p-4">
            <h2 className="text-lg font-bold">{o.name}</h2>
            <p className="mb-3 text-sm text-mist">{t(o.type === 'team' ? 'org_team' : 'org_academy')} · {o.city} · {t('founded')} {o.founded} · {t('avg_ovr')}: {o.avgOvr ?? '—'}</p>
            <p className="mb-1 text-xs font-bold">{t('roster')} ({o.players.length})</p>
            {o.players.map((p) => (
              <div key={p.id} className="flex justify-between border-b border-line py-1 text-sm">
                <Link className="text-accent" href={`/${lang}/players/${p.id}`}>{p.name}</Link>
                <span className="text-mist">{p.ageCategory} · {p.position} · {p.ovr ?? '—'}</span>
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
