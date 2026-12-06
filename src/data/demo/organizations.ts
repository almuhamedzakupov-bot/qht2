import type { Organization } from '@/types';

// Fictional organizations. Names are proper nouns and are never translated.
export const DEMO_ORGS: Organization[] = [
  { id: 'astana-frost', name: 'Astana Frost Juniors', type: 'team', city: 'Astana', founded: 2014, isDemo: true },
  { id: 'altai-ice', name: 'Altai Ice Academy', type: 'academy', city: 'Oskemen', founded: 2011, isDemo: true },
  { id: 'karaganda-steel', name: 'Karaganda Steel Pucks', type: 'team', city: 'Karaganda', founded: 2009, isDemo: true },
  { id: 'almaty-wolves', name: 'Almaty Ice Wolves', type: 'academy', city: 'Almaty', founded: 2016, isDemo: true },
  { id: 'pavlodar-hawks', name: 'Pavlodar Northern Hawks', type: 'team', city: 'Pavlodar', founded: 2012, isDemo: true },
  { id: 'shymkent-foxes', name: 'Shymkent Desert Foxes', type: 'academy', city: 'Shymkent', founded: 2019, isDemo: true },
];
