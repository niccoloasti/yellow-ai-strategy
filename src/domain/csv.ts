// Export CSV: le colonne del sito di Antonio più quelle della scheda di mappatura.

import { FACTORS, OUTCOMES, TIMING_LABEL } from './factors';
import type { MergedEntry } from './io';
import { filledSteps } from './mapping';
import { computeAll } from './scoring';

const HEAD = [
  'Compilato da', 'Funzione', 'Processo', 'Area / Funzione', 'Data', 'Descrizione e obiettivi', 'N. passi', 'Passi (chi: attività [strumenti])',
  ...FACTORS.map((f) => f.id.toUpperCase()),
  'Euro l’anno', 'Valore', 'Costo risparmiato', 'Potenziale di ricavo', 'Fattibilità agente', 'Potenziamento (effettivo)', 'Prontezza',
  'Costo anno 1', 'Rientro (mesi)', 'Priorità', 'Raccomandazione', 'Tempistica', 'Fonte',
];

// Evita che Excel interpreti come formula una cella che inizia con = + - @
const cell = (v: unknown): string => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export function csvOf(entries: readonly MergedEntry[]): string {
  const lines = [HEAD.map(cell).join(',')];
  for (const e of entries) {
    const p = e.process;
    const r = computeAll(p.factors, p.calc);
    const steps = filledSteps(p.mapping.steps);
    lines.push([
      e.owner, e.ownerFunction, p.mapping.name, p.mapping.area, p.mapping.date, p.mapping.description, steps.length,
      steps.map((s, i) => `${i + 1}. ${s.who}: ${s.activity} [${s.tools}]`).join(' | '),
      ...FACTORS.map((f) => p.factors[f.id] ?? ''),
      r.euroUsed ?? '', r.value, r.cost, r.revenue, r.feas, r.effAug, r.ready, r.cost1 ?? '', r.payback ?? '', r.priority,
      OUTCOMES[r.outcome].title, r.timing ? TIMING_LABEL[r.timing] : '', e.source === 'legacy' ? 'vecchio sito' : 'AI Strategy',
    ].map(cell).join(','));
  }
  // BOM: Excel apre correttamente accenti e simbolo dell'euro
  return '﻿' + lines.join('\n');
}
