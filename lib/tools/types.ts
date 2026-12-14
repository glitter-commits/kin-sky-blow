import type { Birth, HouseSystem, Place, Point } from '../astro';
import type { Intention } from '../electional';

export type Input =
  | 'birth' // full birth data (date, time, place)
  | 'birthDate' // date only
  | 'partner' // second person's birth data
  | 'name' // full birth name
  | 'partnerName'
  | 'year'
  | 'date' // a target date, defaults to today
  | 'harmonic'
  | 'lot'
  | 'location' // where you are now
  | 'intention'; // what you're timing (electional)

export type Values = {
  birth: Birth;
  partner: Birth;
  name: string;
  partnerName: string;
  year: number;
  date: string;
  harmonic: number;
  lot: { a: string; b: string; reverse: boolean };
  location: Place | null;
  system: HouseSystem;
  intention?: Intention;
};

export type Row = { label: string; value: string; note?: string; glyph?: string; tone?: 'easy' | 'hard' | 'neutral' | 'minor' };

export type WheelData = {
  inner: Point[];
  outer?: Point[];
  asc?: number;
  mc?: number;
  cusps?: number[];
  lines?: { a: number; b: number; nature: string }[];
  innerLabel?: string;
  outerLabel?: string;
};

export type Block =
  | { kind: 'text'; title?: string; body: string[] }
  | { kind: 'rows'; title?: string; intro?: string; rows: Row[]; columns?: [string, string] }
  | { kind: 'bars'; title?: string; intro?: string; bars: { label: string; value: number; max: number; note?: string }[] }
  | { kind: 'wheel'; title?: string; data: WheelData }
  | { kind: 'dial'; title?: string; points: Point[]; modulus: number }
  | { kind: 'grid'; title?: string; intro?: string; rows: Point[]; cols: Point[]; cells: (string | null)[][]; tones?: (string | null)[][] }
  | { kind: 'number'; value: string; title: string; body?: string };

export type Result = {
  /** One plain-English sentence answering "so what?" */
  headline?: string;
  lead?: string;
  blocks: Block[];
  notes?: string[];
};

export type ToolImpl = {
  inputs: Input[];
  run: (v: Values) => Result;
};
