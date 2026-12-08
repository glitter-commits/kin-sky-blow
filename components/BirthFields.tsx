'use client';
import { useId, useMemo } from 'react';
import { birthInstant, type Birth } from '../lib/astro';
import { formatOffset } from '../lib/time';
import PlaceField from './PlaceField';

export default function BirthFields({ value, onChange, dateOnly = false, who = 'you' }: { value: Birth; onChange: (b: Birth) => void; dateOnly?: boolean; who?: 'you' | 'them' }) {
  const id = useId();
  const set = (patch: Partial<Birth>) => onChange({ ...value, ...patch });
  const you = who === 'you';

  const resolved = useMemo(() => {
    if (dateOnly || !value.date || (!value.place && value.offset == null)) return null;
    try { return birthInstant(value); } catch { return null; }
  }, [value, dateOnly]);

  return (
    <div className="birth">
      <div className="grid2">
        <div className="field">
          <label htmlFor={id + 'd'}>{you ? 'Your birth date' : 'Their birth date'}</label>
          <input id={id + 'd'} type="date" required min="1800-01-01" max="2200-12-31" value={value.date} onChange={(e) => set({ date: e.target.value })} />
        </div>
        {!dateOnly && (
          <div className="field">
            <label htmlFor={id + 't'}>Time of birth</label>
            <input id={id + 't'} type="time" value={value.timeKnown ? value.time : ''} disabled={!value.timeKnown} required={value.timeKnown} onChange={(e) => set({ time: e.target.value })} />
            <label className="check">
              <input type="checkbox" checked={!value.timeKnown} onChange={(e) => set({ timeKnown: !e.target.checked, time: e.target.checked ? '' : value.time })} />
              {you ? 'I don’t know my birth time' : 'Time unknown'}
            </label>
          </div>
        )}
      </div>
      {!dateOnly && (
        <>
          <PlaceField label={you ? 'Where were you born?' : 'Where were they born?'} value={value.place} onChange={(place) => set({ place })} hint="We use the place to find the right timezone — including daylight saving at the time." />
          {value.timeKnown && !value.time && <p className="hint">Birth certificates, baby books and hospital records often have it. Even an approximate time helps.</p>}
          {resolved && (
            <p className="hint">
              Clocks there read {formatOffset(resolved.offsetMinutes)} on that date{value.offset != null ? ' (your override)' : ''}. That’s {resolved.utc.toISOString().slice(0, 16).replace('T', ' ')} UTC.
            </p>
          )}
          <details className="manual">
            <summary>The timezone looks wrong?</summary>
            <p className="hint">Historical timezone records are very good after 1970 and patchier before. If you know the offset clocks actually used, enter it here.</p>
            <label>UTC offset in hours (e.g. 10, −5, 5.5)
              <input inputMode="decimal" value={value.offset ?? ''} placeholder="Automatic" onChange={(e) => set({ offset: e.target.value === '' ? null : Number(e.target.value.replace('−', '-')) })} />
            </label>
          </details>
        </>
      )}
    </div>
  );
}
