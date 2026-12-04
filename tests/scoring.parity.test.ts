// Verifica che il calcolo portato in TypeScript dia gli stessi risultati del sito di Antonio.
// Confronta numeri, esito e tempistica; i testi dei motivi sono tradotti, quindi si confronta il loro numero.
import { describe, expect, it } from 'vitest';
// @ts-expect-error: fixture JavaScript senza tipi, copiata dal sito originale
import * as anto from './fixtures/anto-scoring.js';
import { computeAll, euroFromCalc, f1LevelFromEuro } from '../src/domain/scoring';
import { FACTOR_IDS, type Calc, type Factors, type FreqKey, type Level, type RateKey } from '../src/domain/types';

const COMPARED_KEYS = ['complete', 'outcome', 'timing', 'cost', 'revenue', 'value', 'feas', 'feasAvg', 'feasMin', 'ready', 'aug', 'effAug',
  'euro', 'euroUsed', 'euroIsEstimate', 'cost1', 'payback', 'ease', 'priority'] as const;

// Generatore pseudo-casuale deterministico (mulberry32), per test ripetibili
function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const FREQS: FreqKey[] = ['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom'];
const RATES: RateKey[] = ['junior', 'mid', 'senior', 'manager', 'director'];

function randomCase(r: () => number, completeness: number): { f: Factors; c: Calc } {
  const f: Factors = {};
  for (const id of FACTOR_IDS) if (r() < completeness) f[id] = (1 + Math.floor(r() * 5)) as Level;
  const withCalc = r() < 0.5;
  const c: Calc = withCalc
    ? { people: String(Math.floor(r() * 8)), hours: String(Math.round(r() * 40) / 4), freq: FREQS[Math.floor(r() * 6)]!,
        freqCustom: String(Math.floor(r() * 300)), rate: RATES[Math.floor(r() * 5)]! }
    : { people: '', hours: '', freq: 'weekly', freqCustom: '', rate: 'mid' };
  return { f, c };
}

function compare(f: Factors, c: Calc): void {
  const mine = computeAll(f, c);
  const orig = anto.computeAll({ ...f }, { ...c });
  for (const k of COMPARED_KEYS) expect(mine[k], `${k} con ${JSON.stringify({ f, c })}`).toEqual(orig[k] ?? null);
  expect(mine.why.length).toBe(orig.why.length);
  expect(mine.flags.length).toBe(orig.flags.length);
}

describe('parità con il sito di Antonio', () => {
  it('dà gli stessi punteggi ed esiti su 30.000 valutazioni complete casuali', () => {
    const r = rng(42);
    for (let i = 0; i < 30000; i++) { const { f, c } = randomCase(r, 1); compare(f, c); }
  });

  it('dà gli stessi punteggi parziali su valutazioni incomplete', () => {
    const r = rng(7);
    for (let i = 0; i < 5000; i++) { const { f, c } = randomCase(r, 0.6); compare(f, c); }
  });

  it('copre tutti i sette esiti di una valutazione completa', () => {
    const r = rng(42);
    const seen = new Set<string>();
    for (let i = 0; i < 30000; i++) { const { f, c } = randomCase(r, 1); seen.add(computeAll(f, c).outcome); }
    expect([...seen].sort()).toEqual(['augment', 'autonomous', 'hitl', 'leave', 'progressive', 'script', 'simplify'].sort());
  });

  it('calcola il costo annuo e il livello F1 come il calcolatore originale', () => {
    const c: Calc = { people: '3', hours: '1', freq: 'daily', freqCustom: '', rate: 'mid' };
    expect(euroFromCalc(c)).toBe(anto.euroFromCalc(c));
    expect(euroFromCalc(c)).toBe(24150);
    for (const e of [0, 4999, 5000, 14999, 15000, 49999, 50000, 149999, 150000, 1e6]) expect(f1LevelFromEuro(e)).toBe(anto.f1LevelFromEuro(e));
  });
});
