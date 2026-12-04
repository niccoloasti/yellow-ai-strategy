// File che il partecipante manda per mail e che il facilitatore carica.
// Legge anche i risultati del vecchio sito di Antonio (export JSON, link #s= e codici).
// Ogni file è trattato come non affidabile: i campi vengono ricostruiti e controllati uno per uno.

import { filledSteps } from './mapping';
import { EMPTY_CALC, FACTOR_IDS, type Calc, type Compiler, type Factors, type FreqKey, type Level, type Mapping, type Process, type RateKey, type Step, type Workspace } from './types';

export const FILE_FORMAT = 'yt-ai-strategy';
export const FILE_VERSION = 1;
const MAX_TEXT = 4000;
const MAX_PROCESSES = 500;

export interface ExportFile {
  readonly format: typeof FILE_FORMAT;
  readonly version: number;
  readonly exportedAt: string;
  readonly compiler: Compiler;
  readonly processes: readonly Process[];
}

export type EntrySource = 'ai-strategy' | 'legacy';

/** Un processo nella vista del facilitatore, con chi l'ha compilato. */
export interface MergedEntry {
  readonly process: Process;
  readonly owner: string;
  readonly ownerFunction: string;
  readonly source: EntrySource;
}

export class ImportError extends Error {}

// ---------------------------------------------------------------- export

export function ownerLabel(c: Compiler): string {
  const names = c.names.map((n) => n.trim()).filter(Boolean);
  if (c.mode === 'gruppo') return `Gruppo: ${names.join(', ')}`;
  return names[0] ?? '';
}

export function buildExport(ws: Workspace, now: Date): ExportFile {
  return {
    format: FILE_FORMAT,
    version: FILE_VERSION,
    exportedAt: now.toISOString(),
    compiler: ws.compiler,
    processes: ws.processes.map((p) => ({ ...p, mapping: { ...p.mapping, steps: filledSteps(p.mapping.steps) } })),
  };
}

const slug = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function exportFileName(ws: Workspace, now: Date): string {
  const parts = [slug(ws.compiler.function), slug(ws.compiler.names[0] ?? '')].filter(Boolean);
  return `ai-strategy-${parts.length ? parts.join('-') + '-' : ''}${now.toISOString().slice(0, 10)}.json`;
}

// ---------------------------------------------------------------- normalizzazione

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
const str = (x: unknown): string => (typeof x === 'string' ? x.slice(0, MAX_TEXT) : '');

export function generateId(): string {
  return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function toLevel(x: unknown): Level | undefined {
  return typeof x === 'number' && Number.isInteger(x) && x >= 1 && x <= 5 ? (x as Level) : undefined;
}

function toFactors(x: unknown): Factors {
  const src = isObj(x) ? x : {};
  const out: Factors = {};
  for (const id of FACTOR_IDS) {
    const v = toLevel(src[id]);
    if (v !== undefined) out[id] = v;
  }
  return out;
}

const FREQ_KEYS: readonly FreqKey[] = ['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom'];
const RATE_KEYS: readonly RateKey[] = ['junior', 'mid', 'senior', 'manager', 'director'];

function toCalc(x: unknown): Calc {
  const src = isObj(x) ? x : {};
  const num = (v: unknown): string => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, 20) : '');
  const freq = FREQ_KEYS.find((k) => k === src.freq) ?? EMPTY_CALC.freq;
  const rate = RATE_KEYS.find((k) => k === src.rate) ?? EMPTY_CALC.rate;
  return { people: num(src.people), hours: num(src.hours), freq, freqCustom: num(src.freqCustom), rate };
}

function toSteps(x: unknown): Step[] {
  if (!Array.isArray(x)) return [];
  return filledSteps(x.filter(isObj).map((s) => ({ who: str(s.who), activity: str(s.activity), tools: str(s.tools) })));
}

function toMapping(x: unknown): Mapping {
  const m = isObj(x) ? x : {};
  return { area: str(m.area), compiledBy: str(m.compiledBy), date: str(m.date).slice(0, 10), name: str(m.name), description: str(m.description), steps: toSteps(m.steps) };
}

function toProcess(x: Obj): Process {
  return {
    id: str(x.id) || generateId(),
    mapping: toMapping(x.mapping),
    factors: toFactors(x.factors),
    calc: toCalc(x.calc),
    updatedAt: str(x.updatedAt) || new Date().toISOString(),
  };
}

function toCompiler(x: unknown): Compiler {
  const c = isObj(x) ? x : {};
  const names = Array.isArray(c.names) ? c.names.map(str).filter((n) => n.trim()) : [];
  return { mode: c.mode === 'gruppo' ? 'gruppo' : 'singolo', names, function: str(c.function) };
}

// Attività del vecchio sito → processo senza passi (la scheda di mappatura non esisteva lì)
interface LegacyActivity { id: string; name: string; function: string; process: string; notes: string; owner: string; ownerFunction: string; factors: unknown; calc: unknown; updatedAt: string }

function fromLegacy(a: LegacyActivity): MergedEntry {
  const updatedAt = a.updatedAt || new Date().toISOString();
  const description = [a.process, a.notes].map((s) => s.trim()).filter(Boolean).join(' — ');
  return {
    process: {
      id: a.id || generateId(),
      mapping: { area: a.function, compiledBy: a.owner, date: updatedAt.slice(0, 10), name: a.name || 'Senza nome', description, steps: [] },
      factors: toFactors(a.factors),
      calc: toCalc(a.calc),
      updatedAt,
    },
    owner: a.owner,
    ownerFunction: a.ownerFunction,
    source: 'legacy',
  };
}

const legacyFromJson = (x: Obj): LegacyActivity => ({
  id: str(x.id), name: str(x.name), function: str(x.function), process: str(x.process), notes: str(x.notes),
  owner: str(x.owner), ownerFunction: str(x.ownerFunction), factors: x.factors, calc: x.calc, updatedAt: str(x.updatedAt),
});
// Formato compatto dei link #s= (compact() nell'originale)
const legacyFromCompact = (x: Obj): LegacyActivity => ({
  id: str(x.i), name: str(x.n), function: str(x.f), process: str(x.p), notes: str(x.no),
  owner: str(x.o), ownerFunction: str(x.of), factors: x.x, calc: x.c, updatedAt: str(x.t),
});

// ---------------------------------------------------------------- caricamento

export interface ImportResult {
  readonly entries: readonly MergedEntry[];
  readonly kind: EntrySource;
}

export function parseImportText(text: string, fileName: string): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ImportError(`«${fileName}» non è un file della piattaforma: non si riesce a leggerlo.`);
  }

  if (isObj(data) && data.format === FILE_FORMAT) {
    if (typeof data.version !== 'number' || data.version > FILE_VERSION) {
      throw new ImportError(`«${fileName}» è stato creato con una versione più recente della pagina. Ricarica la pagina e riprova.`);
    }
    const compiler = toCompiler(data.compiler);
    const processes = Array.isArray(data.processes) ? data.processes.filter(isObj).slice(0, MAX_PROCESSES) : [];
    const owner = ownerLabel(compiler);
    return { kind: 'ai-strategy', entries: processes.map((p) => ({ process: toProcess(p), owner, ownerFunction: compiler.function, source: 'ai-strategy' as const })) };
  }

  // Export JSON del vecchio sito: un array di attività (o una sola) con "factors"
  const arr = Array.isArray(data) ? data : [data];
  const legacy = arr.filter(isObj).filter((a) => isObj(a.factors)).slice(0, MAX_PROCESSES);
  if (legacy.length) return { kind: 'legacy', entries: legacy.map((a) => fromLegacy(legacyFromJson(a))) };

  throw new ImportError(`«${fileName}» non contiene processi da caricare.`);
}

/** Il partecipante riapre il proprio file (per esempio su un altro computer). Solo file della nuova pagina. */
export function readOwnFile(text: string, fileName: string): { compiler: Compiler; processes: Process[] } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ImportError(`«${fileName}» non si riesce a leggere.`);
  }
  if (!isObj(data) || data.format !== FILE_FORMAT) throw new ImportError(`«${fileName}» non è un file esportato da questa pagina.`);
  const processes = Array.isArray(data.processes) ? data.processes.filter(isObj).slice(0, MAX_PROCESSES).map(toProcess) : [];
  return { compiler: toCompiler(data.compiler), processes };
}

function decodeLegacyCode(code: string): MergedEntry[] {
  let b = code.trim().replace(/-/g, '+').replace(/_/g, '/');
  while (b.length % 4) b += '=';
  const bytes = Uint8Array.from(atob(b), (ch) => ch.charCodeAt(0));
  const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
  const arr = (Array.isArray(parsed) ? parsed : [parsed]).filter(isObj).slice(0, MAX_PROCESSES);
  if (!arr.length) throw new ImportError('Codice vuoto');
  return arr.map((c) => fromLegacy(legacyFromCompact(c)));
}

/** Link #s= o codici del vecchio sito, uno per riga (come la sezione «merge» originale). */
export function parseLegacyLines(text: string): { entries: MergedEntry[]; bad: number } {
  const entries: MergedEntry[] = [];
  let bad = 0;
  for (const line of text.split(/\s+/).filter(Boolean)) {
    const m = line.match(/#s=([A-Za-z0-9_-]+)/);
    try {
      entries.push(...decodeLegacyCode(m ? m[1]! : line));
    } catch {
      bad++;
    }
  }
  return { entries, bad };
}

/** Rilegge le righe salvate dal facilitatore in questo browser, con gli stessi controlli dei file. */
export function readEntries(text: string): MergedEntry[] {
  const data: unknown = JSON.parse(text);
  if (!Array.isArray(data)) return [];
  return data.filter(isObj).filter((e) => isObj(e.process)).slice(0, MAX_PROCESSES * 20).map((e) => ({
    process: toProcess(e.process as Obj),
    owner: str(e.owner),
    ownerFunction: str(e.ownerFunction),
    source: e.source === 'legacy' ? 'legacy' as const : 'ai-strategy' as const,
  }));
}

/** Unione senza duplicati: lo stesso processo caricato due volte sostituisce il precedente. */
export function mergeEntries(target: readonly MergedEntry[], incoming: readonly MergedEntry[]): MergedEntry[] {
  const out = [...target];
  for (const e of incoming) {
    const i = out.findIndex((x) => x.process.id === e.process.id);
    if (i >= 0) out[i] = e;
    else out.push(e);
  }
  return out;
}
