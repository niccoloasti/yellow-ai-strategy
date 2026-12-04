// Modello dati della piattaforma AI Strategy.
// Mappatura = scheda Word (stessi campi). Valutazione = sito di Antonio (stessi fattori e calcolatore).

export const FACTOR_IDS = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'f12', 'f13'] as const;
export type FactorId = (typeof FACTOR_IDS)[number];
export type Level = 1 | 2 | 3 | 4 | 5;
export type Factors = Partial<Record<FactorId, Level>>;

export type FamilyId = 'value' | 'auto' | 'aug' | 'ready';
export type OutcomeId = 'pending' | 'leave' | 'simplify' | 'script' | 'augment' | 'progressive' | 'hitl' | 'autonomous';
export type OutcomeGroup = 'pending' | 'other' | 'script' | 'augment' | 'progressive' | 'agent';
export type Timing = 'now' | 'next' | null;

export type FreqKey = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
export type RateKey = 'junior' | 'mid' | 'senior' | 'manager' | 'director';

/** Calcolatore di F1. I campi restano stringhe come negli input del sito originale. */
export interface Calc {
  readonly people: string;
  readonly hours: string;
  readonly freq: FreqKey;
  readonly freqCustom: string;
  readonly rate: RateKey;
}

export interface Step {
  readonly who: string;
  readonly activity: string;
  readonly tools: string;
}

/** Scheda di mappatura: stessi campi del Word. */
export interface Mapping {
  readonly area: string;
  readonly compiledBy: string;
  /** Formato ISO YYYY-MM-DD */
  readonly date: string;
  readonly name: string;
  readonly description: string;
  readonly steps: readonly Step[];
}

export interface Process {
  readonly id: string;
  readonly mapping: Mapping;
  readonly factors: Factors;
  readonly calc: Calc;
  readonly updatedAt: string;
}

export type CompilerMode = 'singolo' | 'gruppo';

export interface Compiler {
  readonly mode: CompilerMode;
  readonly names: readonly string[];
  readonly function: string;
}

export interface Workspace {
  readonly compiler: Compiler;
  readonly processes: readonly Process[];
}

export interface ScoreResult {
  complete: boolean;
  outcome: OutcomeId;
  timing: Timing;
  why: string[];
  flags: string[];
  cost: number | null;
  revenue: number | null;
  value: number | null;
  feas: number | null;
  feasAvg: number | null;
  feasMin: number | null;
  ready: number | null;
  aug: number | null;
  effAug: number | null;
  euro: number | null;
  euroUsed: number | null;
  euroIsEstimate: boolean;
  cost1: number | null;
  payback: number | null;
  ease: number | null;
  priority: number | null;
}

export const EMPTY_CALC: Calc = { people: '', hours: '', freq: 'weekly', freqCustom: '', rate: 'mid' };
