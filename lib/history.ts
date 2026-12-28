import { birthWeekday, getProfile } from './reading.ts';
import type { Profile } from './reading.ts';
import { validFact } from './product.ts';
import { getConsultationDraw, getOrientations, uprightSpread } from './tarotDeck.ts';
import type { Orientations, TarotDraw } from './tarotDeck.ts';
import type { Fact } from './product.ts';

const PREFIX = 'astro-mirror-reading-v1:';
const idPattern = /^[a-z0-9-]{1,80}$/i;

export interface Snapshot {
  date: string;
  facts: Fact[];
  stopDate: string;
  takeaway: string;
  note: string;
}
export interface Entry {
  id: string;
  profile: Profile;
  spread: TarotDraw | null;
  orientations: Orientations;
  snapshots: Snapshot[];
  version: number;
}

export function validStopDate(value: unknown): value is string {
  if (value === '') return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(time) && new Date(time).toISOString().slice(0,10) === value;
}

function validSnapshot(value: unknown): value is Snapshot {
  if (!value || typeof value !== 'object') return false;
  const {date,facts,stopDate,takeaway,note} = value as Record<string,unknown>;
  return typeof date === 'string' && Number.isFinite(Date.parse(date)) &&
    Array.isArray(facts) && facts.length <= 3 && facts.every(validFact) && validStopDate(stopDate) &&
    typeof takeaway === 'string' && takeaway.length <= 260 && typeof note === 'string' && note.length <= 360;
}

function savedProfile(profile: Profile): Profile {
  const weekday = profile.birthdate ? birthWeekday(profile).stored : null;
  // Keep the weekday interpretation reproducible without storing raw time, place or name.
  return {
    birthdate:profile.birthdate, topic:profile.topic,
    weekday,
    ...(profile.birthMyanmarYear === undefined ? {} : {birthMyanmarYear:profile.birthMyanmarYear}),
    ...(profile.readingStyle ? {readingStyle:profile.readingStyle} : {}),
  };
}

export function createEntry(profile: Profile, spread: TarotDraw | null, id: string, date = new Date(), orientations: Orientations = uprightSpread): Entry {
  return {
    id, profile:savedProfile(profile), spread, orientations, version:0,
    snapshots:[{date:date.toISOString(),facts:[],stopDate:'',takeaway:'',note:''}],
  };
}

export function updateSnapshot(entry: Entry, update: Partial<Omit<Snapshot,'date'>>) {
  const snapshot = {...entry.snapshots.at(-1)!,...update};
  return {...entry,snapshots:[...entry.snapshots.slice(0,-1),snapshot]};
}

export function addCheckIn(entry: Entry, update: Pick<Snapshot,'facts'|'stopDate'|'note'>, date = new Date()) {
  const snapshot: Snapshot = {...update,date:date.toISOString(),takeaway:''};
  return {...entry,snapshots:[...entry.snapshots,snapshot]};
}

export function readEntry(storage: Storage, id: string): Entry | null {
  if (!idPattern.test(id)) return null;
  const raw = storage.getItem(PREFIX + id);
  if (!raw) return null;
  try {
    const {id:savedId, profile:rawProfile, spread:rawSpread, orientations:rawOrientations, snapshots, version} = JSON.parse(raw);
    const profile = getProfile(rawProfile,{allowUndated:true});
    const spread = getConsultationDraw(rawSpread);
    const orientations = getOrientations(rawOrientations);
    if (savedId !== id || !profile || (rawSpread !== null && !spread) || !orientations || !Number.isSafeInteger(version) || version < 1 ||
        !Array.isArray(snapshots) || !snapshots.length || !snapshots.every(validSnapshot)) return null;
    return {id,profile:savedProfile(profile),spread,orientations,snapshots,version};
  } catch {
    return null;
  }
}

export function listEntries(storage: Storage) {
  const entries: Entry[] = [];
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    if (!key?.startsWith(PREFIX)) continue;
    const entry = readEntry(storage,key.slice(PREFIX.length));
    if (entry) entries.push(entry);
  }
  return entries.sort((a,b) => Date.parse(b.snapshots.at(-1)!.date) - Date.parse(a.snapshots.at(-1)!.date));
}

export function writeEntry(storage: Storage, entry: Entry): Entry {
  if (!idPattern.test(entry.id)) throw new Error('Invalid reading identity');
  const existing = readEntry(storage,entry.id);
  if ((existing?.version ?? 0) !== entry.version || (!existing && storage.getItem(PREFIX + entry.id) !== null)) {
    throw new Error('The saved reading changed in another tab');
  }
  const next = {...entry,profile:savedProfile(entry.profile),version:entry.version + 1};
  storage.setItem(PREFIX + entry.id, JSON.stringify(next));
  return next;
}

