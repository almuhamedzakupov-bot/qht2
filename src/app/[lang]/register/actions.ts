'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { isLocale } from '@/i18n/config';
import { canWrite, getSession } from '@/lib/auth';
import { repo } from '@/lib/repository';
import type { AgeCategory, Position } from '@/types';

export interface RegState { code: 'need_signin' | 'invalid' | 'no_consent' | 'has_profile' | 'no_org' | null }
const AGES: AgeCategory[] = ['U12', 'U14', 'U16', 'U18', 'U20'];
const POS: Position[] = ['C', 'LW', 'RW', 'D', 'G'];

export async function registerPlayer(_: RegState, f: FormData): Promise<RegState> {
  const s = await getSession();
  if (!s) return { code: 'need_signin' };
  if (s.role !== 'player' && s.role !== 'club' && !canWrite(s)) return { code: 'need_signin' }; // unapproved coach/scout
  const name = String(f.get('name') ?? '').trim().replace(/\s+/g, ' '), age = String(f.get('age')) as AgeCategory, pos = String(f.get('position')) as Position;
  const lang = String(f.get('lang') ?? 'ru');
  if (name.length < 2 || name.length > 80 || !AGES.includes(age) || !POS.includes(pos)) return { code: 'invalid' };
  if (f.get('consent') !== 'on') return { code: 'no_consent' };
  if (s.role === 'player' && (await repo.findByOwner(s.id))) return { code: 'has_profile' };
  const id = await repo.createPlayer({ name, ageCategory: age, position: pos, orgId: String(f.get('orgId') ?? ''), ownerId: s.role === 'player' ? s.id : null, createdById: s.id, consentBy: s.name });
  if (!id) return { code: 'no_org' };
  revalidatePath('/', 'layout');
  redirect(`/${isLocale(lang) ? lang : 'ru'}/players/${id}`);
}
