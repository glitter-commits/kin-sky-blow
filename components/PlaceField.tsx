'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { Place } from '../lib/astro';
import { searchPlaces, searchWorldwide } from '../lib/places';
import { allTimezones } from '../lib/time';

export default function PlaceField({ label, value, onChange, hint }: { label: string; value: Place | null; onChange: (p: Place | null) => void; hint?: string }) {
  const id = useId();
  const [q, setQ] = useState(value?.name ?? '');
  const [open, setOpen] = useState(false);
  const [remote, setRemote] = useState<Place[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [manual, setManual] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setQ(value?.name ?? ''), [value?.name]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const local = useMemo(() => searchPlaces(q), [q]);
  const options = remote ?? local;

  function pick(p: Place) {
    onChange(p);
    setQ(p.name);
    setOpen(false);
    setRemote(null);
  }

  async function worldwide() {
    if (q.trim().length < 2) return;
    setBusy(true); setErr('');
    try {
      const r = await searchWorldwide(q);
      setRemote(r);
      setOpen(true);
      if (!r.length) setErr('No places found. Check the spelling, or enter coordinates by hand.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Search failed.');
    } finally { setBusy(false); }
  }

  return (
    <div className="field place" ref={box}>
      <label htmlFor={id}>{label}</label>
      <div className="place-row">
        <input
          id={id}
          role="combobox"
          aria-expanded={open && options.length > 0}
          aria-controls={id + '-list'}
          aria-autocomplete="list"
          autoComplete="off"
          placeholder="Start typing a town or city"
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setRemote(null); setActive(0); if (value && e.target.value !== value.name) onChange(null); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, options.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            if (e.key === 'Enter' && open && options[active]) { e.preventDefault(); pick(options[active]); }
            if (e.key === 'Escape') setOpen(false);
          }}
        />
        <button type="button" className="ghost small" onClick={worldwide} disabled={busy || q.trim().length < 2}>{busy ? 'Searching…' : 'Search worldwide'}</button>
      </div>
      {open && q && !value && (
        <ul className="suggestions" id={id + '-list'} role="listbox">
          {options.map((p, i) => (
            <li key={p.name + p.lat} role="option" aria-selected={i === active}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(p)}>
                {p.name} <small>{p.tz.replace(/_/g, ' ')}</small>
              </button>
            </li>
          ))}
          {!options.length && <li className="muted pad">Not in our built-in list. Try “Search worldwide”.</li>}
        </ul>
      )}
      {value && <p className="hint">✓ {value.lat.toFixed(2)}°, {value.lon.toFixed(2)}° · {value.tz.replace(/_/g, ' ')}</p>}
      {!value && hint && <p className="hint">{hint}</p>}
      {err && <p className="hint error">{err}</p>}
      <details className="manual" open={manual} onToggle={(e) => setManual((e.target as HTMLDetailsElement).open)}>
        <summary>Enter coordinates by hand</summary>
        <ManualPlace value={value} onChange={pick} />
      </details>
      <p className="hint privacy">Worldwide search sends only the place name you type to Open-Meteo’s free geocoder.</p>
    </div>
  );
}

function ManualPlace({ value, onChange }: { value: Place | null; onChange: (p: Place) => void }) {
  const [lat, setLat] = useState(value?.lat?.toString() ?? '');
  const [lon, setLon] = useState(value?.lon?.toString() ?? '');
  const [tz, setTz] = useState(value?.tz ?? 'UTC');
  const zones = useMemo(() => allTimezones(), []);
  const ok = lat !== '' && lon !== '' && Math.abs(+lat) <= 90 && Math.abs(+lon) <= 180;
  return (
    <div className="grid3">
      <label>Latitude<input inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="−37.81 (south is negative)" /></label>
      <label>Longitude<input inputMode="decimal" value={lon} onChange={(e) => setLon(e.target.value)} placeholder="144.96 (west is negative)" /></label>
      <label>Timezone
        <select value={tz} onChange={(e) => setTz(e.target.value)}>
          {zones.map((z) => <option key={z} value={z}>{z.replace(/_/g, ' ')}</option>)}
        </select>
      </label>
      <button type="button" className="small" disabled={!ok} onClick={() => onChange({ name: `${(+lat).toFixed(2)}°, ${(+lon).toFixed(2)}°`, lat: +lat, lon: +lon, tz })}>Use these coordinates</button>
    </div>
  );
}
