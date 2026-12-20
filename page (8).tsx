import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Locale } from '@/i18n/config';
import type { Key } from '@/i18n/dictionaries';
import { getT } from '@/i18n/server';
import { repo } from '@/lib/repository';
import { attrKeys } from '@/lib/rating';
import { cn, initials, ROLE_STYLE, roleOf } from '@/lib/utils';
import { AttributeBars } from '@/components/AttributeBars';
import { ConfidenceMeter, DemoBadge, StatusBadges } from '@/components/Badges';
import { RatingChart } from '@/components/RatingChart';

const Box = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-xl border border-line bg-navy-800 p-4"><h3 className="mb-3 font-bold">{title}</h3>{children}</section>
);
const KV = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="flex justify-between border-b border-line py-1.5 text-sm"><span className="text-mist">{k}</span><b>{v}</b></div>
);

export default async function PlayerPage({ params }: { params: { lang: string; id: string } }) {
  const lang = params.lang as Locale;
  const { t } = getT(lang);
  const p = await repo.getPlayer(params.id);
  if (!p) notFound();

  const style = ROLE_STYLE[roleOf(p.position)];
  const ph = p.physical, st = p.stats;
  const ranked = attrKeys(p.position).map((k) => [k, p.attributes[k]] as const).filter((x): x is readonly [typeof x[0], number] => typeof x[1] === 'number').sort((a, b) => b[1] - a[1]);
  const phys: [Key, number | null | undefined][] = [['ph_height', ph.heightCm], ['ph_weight', ph.weightKg], ['ph_speed', ph.speedKmh], ['ph_accel', ph.accelerationS], ['ph_agility', ph.agility], ['ph_endurance', ph.endurance], ['ph_shot', ph.shotPowerKmh]];
  const stats: [Key, string | number | undefined][] = p.position === 'G'
    ? [['st_matches', st.matches], ['st_savepct', st.savePct], ['st_gaa', st.gaa], ['st_shutouts', st.shutouts]]
    : [['st_matches', st.matches], ['st_goals', st.goals], ['st_assists', st.assists], ['st_points', (st.goals ?? 0) + (st.assists ?? 0)], ['st_pm', st.plusMinus], ['st_shots', st.shots]];
  const ev: [Key, boolean][] = [['ev_tests', p.evidence.tests], ['ev_coach', p.evidence.coach], ['ev_ai', p.evidence.ai], ['ev_matches', p.evidence.matches]];

  return (
    <div>
      <Link href={`/${lang}/players`} className="mb-3 inline-block text-accent">{t('back')}</Link>
      <div className={cn('flex flex-wrap items-center gap-4 rounded-2xl border bg-gradient-to-br from-navy-700 to-navy-900 p-5', style.border)}>
        <div className={cn('grid h-20 w-20 place-items-center rounded-full border-2 bg-navy-800 text-2xl font-extrabold', style.border)}>{initials(p.name)}</div>
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">{p.name} <DemoBadge /></h1>
          <p className="text-sm text-mist">🇰🇿 {p.ageCategory} · {t(`pos_${p.position}` as Key)} · {p.orgName} · {p.city}</p>
          <div className="mt-2"><StatusBadges player={p} /></div>
        </div>
        <div className={cn('ml-auto text-6xl font-extrabold leading-none', style.text)}>{p.ovr ?? '—'}<small className="block text-xs font-semibold text-mist">{t('ovr_label')}</small></div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Box title={t('confidence')}>
          <ConfidenceMeter value={p.confidence} />
          <p className="mt-2 text-xs text-mist">{t('confidence_note')}</p>
          <p className="mt-3 text-xs font-bold">{t('evidence')}</p>
          {ev.map(([k, on]) => <div key={k} className={cn('text-sm', on ? 'text-ice' : 'text-mist/60')}>{on ? '✓' : '–'} {t(k)}</div>)}
        </Box>
        <Box title={t('technical_skills')}><AttributeBars player={p} /></Box>
        <Box title={t('physical_tests')}>{phys.map(([k, v]) => <KV key={k} k={t(k)} v={v ?? '—'} />)}</Box>
        <Box title={t('game_stats')}>{stats.map(([k, v]) => <KV key={k} k={t(k)} v={v ?? '—'} />)}</Box>
        <Box title={`${t('development')} · ${t('rating_history')}`}>{p.ratingHistory.length ? <RatingChart points={p.ratingHistory} /> : <p className="text-sm text-mist">{t('missing_data')}</p>}</Box>
        <Box title={t('scouting_eval')}>
          <p className="text-xs font-bold text-emerald-400">{t('strengths')}</p>
          {ranked.slice(0, 2).map(([k, v]) => <KV key={k} k={t(`attr_${k}` as Key)} v={v} />)}
          <p className="mt-3 text-xs font-bold text-amber-300">{t('development_areas')}</p>
          {ranked.slice(-2).map(([k, v]) => <KV key={k} k={t(`attr_${k}` as Key)} v={v} />)}
          <KV k={t('coach_rating')} v={p.coachRating ?? '—'} />
          <div className="mt-2 text-sm"><span className="text-mist">{t('verification')}: </span><StatusBadges player={p} /></div>
        </Box>
      </div>
      <p className="mt-4 text-sm text-mist">🎥 {t('video_analysis')}: {t('video_soon')}</p>
      <p className="mt-1 text-xs text-mist">{t('rating_disclaimer')}</p>
    </div>
  );
}
