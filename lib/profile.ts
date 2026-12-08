'use client';
import { useCallback, useEffect, useState } from 'react';
import type { Birth, HouseSystem } from './astro';

/** Everything we remember lives in this one localStorage key, on this device only. */
export type Profile = {
  name: string;
  birth: Birth;
  partnerName: string;
  partner: Birth;
  system: HouseSystem;
  location: Birth['place'];
};

const KEY = 'wits-profile-v2';
const LEGACY = 'wits-birth';

export const emptyBirth = (): Birth => ({ date: '', time: '', timeKnown: true, place: null, offset: null });

export const emptyProfile = (): Profile => ({
  name: '', birth: emptyBirth(), partnerName: '', partner: emptyBirth(), system: 'whole', location: null,
});

export const SAMPLE: Profile = {
  name: 'Sample Person',
  birth: { date: '1991-11-20', time: '11:41', timeKnown: true, place: { name: 'Melbourne, Australia', lat: -37.81, lon: 144.96, tz: 'Australia/Melbourne' }, offset: null },
  partnerName: 'Sample Partner',
  partner: { date: '1989-03-02', time: '06:15', timeKnown: true, place: { name: 'London, UK', lat: 51.51, lon: -0.13, tz: 'Europe/London' }, offset: null },
  system: 'whole',
  location: null,
};

function read(): Profile | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...emptyProfile(), ...JSON.parse(raw) };
    // Migrate the v0.1 format (manual offset and coordinates).
    const old = localStorage.getItem(LEGACY);
    if (old) {
      const b = JSON.parse(old) as { date: string; time: string; offset: number; lat: number; lon: number };
      return {
        ...emptyProfile(),
        birth: { date: b.date, time: b.time, timeKnown: true, offset: b.offset, place: { name: 'Saved location', lat: b.lat, lon: b.lon, tz: 'UTC' } },
      };
    }
  } catch { /* ignore corrupt storage */ }
  return null;
}

const listeners = new Set<() => void>();

export function saveProfile(p: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
    localStorage.removeItem(LEGACY);
  } catch { /* storage full or blocked */ }
  listeners.forEach((l) => l());
}

export function forgetProfile() {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(LEGACY);
  } catch { /* ignore */ }
  listeners.forEach((l) => l());
}

/** The saved profile, or null. `ready` is false until we've looked (avoids flashing the wrong UI). */
export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const load = () => { setProfile(read()); setReady(true); };
    load();
    listeners.add(load);
    window.addEventListener('storage', load);
    return () => { listeners.delete(load); window.removeEventListener('storage', load); };
  }, []);
  const save = useCallback((p: Profile) => saveProfile(p), []);
  return { profile, ready, save };
}

export const hasBirth = (p: Profile | null) => !!p && /^\d{4}-\d{2}-\d{2}$/.test(p.birth.date) && (!!p.birth.place || p.birth.offset != null);
