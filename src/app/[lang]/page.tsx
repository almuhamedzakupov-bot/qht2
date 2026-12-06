import Link from 'next/link';
import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/server';
import { repo } from '@/lib/repository';
import { PlayerCard } from '@/components/PlayerCard';
import { DemoBadge } from '@/components/Badges';

export default async function Home({ params }: { params: { lang: string } }) {
  const lang = params.lang as Locale;
  const { t } = getT(lang);
  const [summary, players] = await Promise.all([repo.getSummary(), repo.listPlayers()]);
  const stats = [
    [summary.players, 'stat_players'], [summary.organizations, 'stat_orgs'], [summary.matches, 'stat_matches'], [summary.profiles, 'stat_profiles'],
  ] as const;

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-[#0a2a5e] to-navy-950 px-6 py-14">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full border-2 border-accent/20" />
        <div className="pointer-events-none absolute inset-x-0 bottom-10 h-0.5 bg-red-500/30" />
        <h1 className="relative max-w-2xl text-4xl font-extrabold leading-tight md:text-5xl">{t('hero_title')}</h1>
        <p className="relative mt-4 max-w-xl text-mist">{t('hero_sub')}</p>
        <div className="relative mt-6 flex flex-wrap gap-3">
          <Link href={`/${lang}/players`} className="rounded-xl bg-accent px-5 py-3 font-bold text-navy-950">{t('cta_explore')}</Link>
          <Link href={`/${lang}/about`} className="rounded-xl border border-accent px-5 py-3 font-bold">{t('cta_discover')}</Link>
        </div>
      </section>

      <section>
        <p className="mb-3 flex items-center gap-2 text-sm text-mist"><DemoBadge /> {t('demo_notice')}</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map(([n, k]) => (
            <div key={k} className="rounded-xl border border-line bg-navy-800 p-4"><b className="block text-3xl text-accent">{n}</b>{t(k)}</div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">{t('featured')}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{players.slice(0, 4).map((p) => <PlayerCard key={p.id} player={p} />)}</div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">{t('how_title')}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(['step_1', 'step_2', 'step_3', 'step_4'] as const).map((k, i) => (
            <div key={k} className="rounded-xl border border-line bg-navy-800 p-4"><b className="mb-1 block text-2xl text-accent">{i + 1}</b>{t(k)}</div>
          ))}
        </div>
      </section>
    </div>
  );
}
