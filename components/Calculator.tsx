'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { HOUSE_SYSTEMS, type HouseSystem } from '../lib/astro';
import { LOT_REFS } from '../lib/tools/lots';
import { INTENTIONS, type Intention } from '../lib/electional';
import { IMPLEMENTATIONS } from '../lib/tools';
import type { Result, Values } from '../lib/tools/types';
import { emptyProfile, forgetProfile, hasBirth, SAMPLE, saveProfile, useProfile, type Profile } from '../lib/profile';
import BirthFields from './BirthFields';
import PlaceField from './PlaceField';
import ResultView from './ResultView';

const todayISO = () => new Date().toLocaleDateString('en-CA');

export default function Calculator({ slug }: { slug: string }) {
  const impl = IMPLEMENTATIONS[slug];
  const inputs = impl.inputs;
  const needs = (k: string) => inputs.includes(k as never);
  const dateOnly = needs('birthDate') && !needs('birth');
  const hasPersonal = needs('birth') || needs('birthDate') || needs('name');

  const { profile, ready } = useProfile();
  const [p, setP] = useState<Profile>(emptyProfile());
  const [year, setYear] = useState(new Date().getFullYear());
  const [date, setDate] = useState('');
  const [harmonic, setHarmonic] = useState(7);
  const [lot, setLot] = useState({ a: 'Venus', b: 'Saturn', reverse: true });
  const [intention, setIntention] = useState<Intention>('begin');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [remember, setRemember] = useState(true);
  const [editing, setEditing] = useState(true);
  const resultRef = useRef<HTMLDivElement>(null);
  const autoRan = useRef(false);

  // Fill the form from what's saved on this device.
  useEffect(() => {
    if (!ready) return;
    if (profile) { setP(profile); setEditing(!hasBirth(profile)); }
  }, [ready, profile]);

  const values: Values = useMemo(() => ({
    birth: p.birth, partner: p.partner, name: p.name, partnerName: p.partnerName,
    year, date: date || todayISO(), harmonic, lot, location: p.location, system: p.system, intention,
  }), [p, year, date, harmonic, lot, intention]);

  function run(v: Values = values, persist = true) {
    setError('');
    try {
      const r = impl.run(v);
      setResult(r);
      if (persist && remember && hasPersonal) saveProfile(p);
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      if (hasPersonal) setEditing(false);
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  // Tools that need nothing personal can answer straight away; saved profiles too.
  useEffect(() => {
    if (!ready || autoRan.current) return;
    const canRun = !hasPersonal || (profile && (dateOnly ? !!profile.birth.date : hasBirth(profile)) && (!needs('name') || !!profile.name.trim()) && (!needs('partner') || !!profile.partner.date));
    if (canRun) {
      autoRan.current = true;
      const v = profile ? { ...values, birth: profile.birth, partner: profile.partner, name: profile.name, partnerName: profile.partnerName, system: profile.system, location: profile.location } : values;
      try { setResult(impl.run(v)); } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    }
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const summary = hasBirth(p) && !editing;

  return (
    <>
      <form className="card form" onSubmit={(e) => { e.preventDefault(); run(); }}>
        {hasPersonal && summary && (
          <div className="saved">
            <div>
              <strong>{p.name || 'Your details'}</strong>
              <span className="muted"> · {p.birth.date}{!dateOnly && (p.birth.timeKnown ? ` at ${p.birth.time}` : ', time unknown')}{!dateOnly && p.birth.place ? ` · ${p.birth.place.name}` : ''}</span>
            </div>
            <button type="button" className="ghost small" onClick={() => setEditing(true)}>Edit</button>
          </div>
        )}

        {(needs('birth') || needs('birthDate')) && (!summary) && (
          <fieldset>
            <legend>About you</legend>
            {!profile && <p className="hint">Enter this once. It’s saved on this device only, so every other tool can use it.</p>}
            <BirthFields value={p.birth} dateOnly={dateOnly} onChange={(birth) => setP({ ...p, birth })} />
          </fieldset>
        )}

        {needs('name') && (
          <div className="field">
            <label htmlFor="fullname">Your full birth name</label>
            <input id="fullname" autoComplete="name" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} placeholder="As it appears on your birth certificate" required />
            {slug === 'chaldean-numerology' && <p className="hint">For Chaldean numerology, use the name you’re known by now.</p>}
          </div>
        )}

        {needs('partner') && (
          <fieldset>
            <legend>About them</legend>
            <div className="field">
              <label htmlFor="pname">Their name <span className="muted">(optional)</span></label>
              <input id="pname" value={p.partnerName} onChange={(e) => setP({ ...p, partnerName: e.target.value })} placeholder="So we can say “Sam” instead of “them”" />
            </div>
            <BirthFields who="them" value={p.partner} dateOnly={dateOnly} onChange={(partner) => setP({ ...p, partner })} />
          </fieldset>
        )}

        {(needs('year') || needs('date') || needs('harmonic') || needs('lot') || needs('location') || needs('intention')) && (
          <fieldset>
            <legend>Options</legend>
            <div className="grid2">
              {needs('year') && <label>Year<input type="number" min={1800} max={2200} value={year} onChange={(e) => setYear(Number(e.target.value))} /></label>}
              {needs('date') && <label>Date <span className="muted">(default: today)</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>}
              {needs('intention') && (
                <label>What are you timing?
                  <select value={intention} onChange={(e) => setIntention(e.target.value as Intention)}>
                    {INTENTIONS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
                  </select>
                </label>
              )}
              {needs('harmonic') && <label>Harmonic<input type="number" min={1} max={360} value={harmonic} onChange={(e) => setHarmonic(Number(e.target.value))} /></label>}
            </div>
            {needs('lot') && (
              <div className="grid3">
                <label>Ascendant + A<select value={lot.a} onChange={(e) => setLot({ ...lot, a: e.target.value })}>{LOT_REFS.map((r) => <option key={r}>{r}</option>)}</select></label>
                <label>− B<select value={lot.b} onChange={(e) => setLot({ ...lot, b: e.target.value })}>{LOT_REFS.map((r) => <option key={r}>{r}</option>)}</select></label>
                <label className="check"><input type="checkbox" checked={lot.reverse} onChange={(e) => setLot({ ...lot, reverse: e.target.checked })} /> Swap A and B for night births</label>
              </div>
            )}
            {needs('location') && (
              <PlaceField
                label={needs('birth') ? 'Where you’ll be (optional)' : needs('intention') ? 'Where will it happen?' : 'Where are you?'}
                value={p.location}
                onChange={(location) => setP({ ...p, location })}
                hint={needs('birth') ? 'Leave blank to use your birthplace.' : needs('intention') ? 'The rising sign depends on where it happens.' : 'Sunrise and sunset depend on where you are.'}
              />
            )}
          </fieldset>
        )}

        {needs('birth') && (
          <details className="manual">
            <summary>Settings</summary>
            <label>House system
              <select value={p.system} onChange={(e) => setP({ ...p, system: e.target.value as HouseSystem })}>
                {HOUSE_SYSTEMS.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
              </select>
            </label>
            <p className="hint">{HOUSE_SYSTEMS.find((h) => h.id === p.system)?.note}</p>
          </details>
        )}

        <div className="actions">
          <button type="submit" className="primary">{result ? 'Recalculate' : 'Show me'} ✦</button>
          {hasPersonal && !summary && (
            <>
              <button type="button" className="ghost" onClick={() => { setP(SAMPLE); setEditing(true); setResult(null); }}>Try a sample chart</button>
              <label className="check small"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember on this device</label>
            </>
          )}
          {hasPersonal && profile && <button type="button" className="ghost small" onClick={() => { forgetProfile(); setP(emptyProfile()); setResult(null); setEditing(true); }}>Forget my details</button>}
        </div>
      </form>
      {error && <p role="alert" className="card error">{error}</p>}
      <div ref={resultRef}>{result && <ResultView result={result} />}</div>
    </>
  );
}
