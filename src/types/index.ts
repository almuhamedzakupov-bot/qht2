export type Position = 'C' | 'LW' | 'RW' | 'D' | 'G';
export type AgeCategory = 'U12' | 'U14' | 'U16' | 'U18' | 'U20';
export type DataSource = 'verified' | 'coach' | 'ai' | 'unverified';

export type SkaterAttr = 'shooting' | 'skating' | 'puckControl' | 'passing' | 'hockeyIQ' | 'defence' | 'physical';
export type GoalieAttr = 'shotStopping' | 'positioning' | 'reaction' | 'reboundControl' | 'stickHandling' | 'gameReading' | 'composure';
export type AttrKey = SkaterAttr | GoalieAttr;
/** null / missing = not measured. Never treated as zero. */
export type Attributes = Partial<Record<AttrKey, number | null>>;

export interface Evidence { tests: boolean; coach: boolean; ai: boolean; matches: boolean }

/** Every test is optional: a test that was not done is missing, never zero. */
export type PhysicalTests = Partial<Record<'heightCm' | 'weightKg' | 'speedKmh' | 'accelerationS' | 'agility' | 'endurance' | 'shotPowerKmh', number | null>>;

export interface SeasonStats {
  matches: number; goals?: number; assists?: number; plusMinus?: number; shots?: number;
  savePct?: number; gaa?: number; shutouts?: number;
}

export interface RatingPoint { period: string; ovr: number }

export interface Player {
  id: string; name: string; nationality: string; ageCategory: AgeCategory; position: Position;
  city: string; orgId: string; attributes: Attributes; dataSource: DataSource; evidence: Evidence;
  physical: PhysicalTests; stats: SeasonStats; ratingHistory: RatingPoint[];
  coachRating: number | null; isDemo: boolean;
  /** Account that owns this profile (the player themselves), if any. */
  ownerId?: string | null;
  /** Account that registered this profile (coach, scout, club or the player). */
  createdById?: string | null;
  /** Consent of the player or, if under 18, their parent/guardian, to hold and publish this profile. */
  consentAt?: string | null; consentBy?: string | null;
}

export interface Organization { id: string; name: string; type: 'team' | 'academy'; city: string; founded: number; isDemo: boolean }

/** Player + values computed from raw data. Ability (ovr) and data reliability (confidence) are separate. */
export interface PlayerView extends Player { ovr: number | null; confidence: number; preliminary: boolean; orgName: string }
export interface OrganizationView extends Organization { players: PlayerView[]; avgOvr: number | null }

export interface PlayerFilters {
  q?: string; age?: AgeCategory; position?: Position; city?: string; orgId?: string;
  minOvr?: number; maxOvr?: number; status?: 'verified' | 'preliminary';
}
export interface Summary { players: number; organizations: number; matches: number; profiles: number }
