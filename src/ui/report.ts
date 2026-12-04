// Risultato, tabella e matrice valore/facilità: stessa resa del sito di Antonio
// (renderScores, tableHtml, statsHtml, renderMatrix), con i testi in italiano.

import { GROUP_COLOR, GROUP_HEX, OUTCOMES, OUTCOME_ORDER, TIMING_LABEL } from '../domain/factors';
import type { ScoreResult } from '../domain/types';
import { esc, fmt, short } from './dom';

export interface ReportRow {
  readonly id: string;
  readonly name: string;
  readonly sub: string;
  readonly owner: string;
  readonly ownerFunction: string;
  readonly r: ScoreResult;
}

export type SortCol = 'name' | 'owner' | 'rec' | 'value' | 'cost' | 'revenue' | 'feas' | 'effAug' | 'ready' | 'payback' | 'priority';
export interface SortState { readonly col: SortCol; readonly dir: 1 | -1 }
export const DEFAULT_SORT: SortState = { col: 'priority', dir: -1 };

export function nextSort(s: SortState, col: SortCol): SortState {
  if (s.col === col) return { col, dir: s.dir === 1 ? -1 : 1 };
  return { col, dir: col === 'name' || col === 'owner' ? 1 : -1 };
}

const timingBadge = (r: ScoreResult): string => (r.timing ? `<span class="timing-badge">${TIMING_LABEL[r.timing]}</span>` : '');
const isAgentLike = (r: ScoreResult): boolean => r.outcome === 'hitl' || r.outcome === 'autonomous' || r.outcome === 'progressive';

// ------------------------------------------------------------- risultato di un processo

export function scoresHtml(r: ScoreResult): string {
  const bars = [
    { label: 'Valore', color: 'var(--c-value)', val: r.value,
      sub: r.cost != null || r.revenue != null ? `Costo risparmiato ${r.cost ?? '--'} · Potenziale di ricavo ${r.revenue ?? '--'}${r.euroUsed ? ` · ≈ ${fmt(r.euroUsed)} €/anno${r.euroIsEstimate ? ' (stima da F1)' : ''}` : ''}` : '' },
    { label: 'Fattibilità agente', color: 'var(--c-auto)', val: r.feas, sub: r.feas != null ? `Media pesata ${r.feasAvg} · fattore più debole ${r.feasMin}` : '' },
    { label: 'Potenziamento', color: 'var(--c-aug)', val: r.effAug, sub: r.aug != null ? `Effettivo, dopo la prontezza (grezzo ${r.aug})` : '' },
    { label: 'Prontezza', color: 'var(--c-ready)', val: r.ready, sub: '' },
  ];
  return `<div class="scores-grid">${bars.map((b) => `<div class="score-item"><div class="score-label"><span style="color:${b.color}">${b.label}</span><span class="score-value" style="color:${b.color}">${b.val ?? '--'}</span></div><div class="score-bar-track"><div class="score-bar-fill" style="width:${b.val ?? 0}%;background:${b.color}"></div></div>${b.sub ? `<div class="score-sub">${b.sub}</div>` : ''}</div>`).join('')}</div>`;
}

export function recommendationHtml(r: ScoreResult): string {
  const o = OUTCOMES[r.outcome];
  let h = `<div class="recommendation-box g-${o.group}"><div class="rec-title" style="color:${GROUP_COLOR[o.group]}">${o.title}</div>`;
  if (r.timing) h += `<div class="rec-timing">${TIMING_LABEL[r.timing]}</div>`;
  h += `<div class="rec-desc">${o.desc}</div>`;
  if (r.outcome === 'progressive') {
    h += `<div class="rec-phases"><div class="rec-phase"><span class="rec-phase-badge" style="background:#EFF6FF;color:#2563EB">Fase 1 · subito</span><span>Forma le persone sugli strumenti AI per questa attività e lascia che il processo si standardizzi con l’uso.</span></div><div class="rec-phase"><span class="rec-phase-badge" style="background:#ECFDF5;color:#059669">Fase 2 · dopo</span><span>Quando le eccezioni sono rare e le regole esplicite, costruisci l’agente.</span></div></div>`;
  }
  if (r.why.length) h += `<ul class="rec-why">${r.why.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>`;
  return h + '</div>';
}

export function notesHtml(r: ScoreResult): string {
  let n = '';
  for (const f of r.flags) n += `<div class="note warn"><strong>Verifica il business case.</strong> ${esc(f)}</div>`;
  if (r.complete && isAgentLike(r) && r.cost1) {
    n += `<div class="note info">Costo indicativo dell’agente il primo anno: <strong>${fmt(r.cost1)} €</strong> (sviluppo dalla fattibilità tecnica F9, eccezioni da F5, più 20% di manutenzione). ${r.payback != null ? `Rientro sui soli risparmi: <strong>${r.payback.toLocaleString('it-IT')} mesi</strong>. Il potenziale di ricavo ha un punteggio ma qui non è tradotto in euro.` : ''}</div>`;
  }
  if (r.complete && r.ready != null) {
    if (r.ready >= 60) n += `<div class="note good"><strong>Prontezza alta (${r.ready}/100).</strong> Le persone sono aperte all’AI e la usano già. Il potenziamento è pratico e veloce da avviare.</div>`;
    else if (r.ready >= 35) n += `<div class="note warn"><strong>Prontezza media (${r.ready}/100).</strong> Il potenziamento effettivo scende a ${r.effAug} da ${r.aug}. Decidi se investire in formazione o andare direttamente su un agente.</div>`;
    else n += `<div class="note bad"><strong>Prontezza bassa (${r.ready}/100): spinge verso gli agenti.</strong> Imporre strumenti a chi resiste non funziona. Il potenziamento effettivo scende a ${r.effAug} da ${r.aug}. ${r.outcome === 'hitl' || r.outcome === 'autonomous' ? 'Un agente aggira la resistenza.' : 'Se fosse automatizzabile, un agente sarebbe la strada migliore.'}</div>`;
  }
  return n;
}

export function resultHtml(r: ScoreResult): string {
  return scoresHtml(r) + recommendationHtml(r) + notesHtml(r);
}

// ------------------------------------------------------------- insieme dei processi

export function statsHtml(rows: readonly ReportRow[]): string {
  const counts = new Map<string, number>();
  for (const x of rows) counts.set(x.r.outcome, (counts.get(x.r.outcome) ?? 0) + 1);
  return `<div class="dashboard-stats">${OUTCOME_ORDER.filter((k) => counts.get(k)).map((k) => `<div class="dashboard-stat"><div class="stat-dot" style="background:${GROUP_COLOR[OUTCOMES[k].group]}"></div><span class="stat-count">${counts.get(k)}</span> ${OUTCOMES[k].title}</div>`).join('')}</div>`;
}

function sortRows(rows: readonly ReportRow[], s: SortState): ReportRow[] {
  const key = (x: ReportRow): string | number => {
    if (s.col === 'name') return x.name.toLowerCase();
    if (s.col === 'owner') return x.owner.toLowerCase();
    if (s.col === 'rec') return OUTCOME_ORDER.indexOf(x.r.outcome);
    return x.r[s.col] ?? -1;
  };
  return [...rows].sort((a, b) => { const va = key(a), vb = key(b); return va < vb ? -s.dir : va > vb ? s.dir : 0; });
}

/** withOwner: colonna «Compilato da» (vista facilitatore). Le righe hanno data-row per il clic. */
export function tableHtml(rows: readonly ReportRow[], sort: SortState, withOwner: boolean): string {
  const cols: { key: SortCol; label: string }[] = [
    { key: 'name', label: 'Processo' }, ...(withOwner ? [{ key: 'owner' as const, label: 'Compilato da' }] : []),
    { key: 'value', label: 'Valore' }, { key: 'cost', label: 'Costo' }, { key: 'revenue', label: 'Ricavi' },
    { key: 'feas', label: 'Agente' }, { key: 'effAug', label: 'Potenz.' }, { key: 'ready', label: 'Pront.' },
    { key: 'payback', label: 'Rientro' }, { key: 'priority', label: 'Priorità' }, { key: 'rec', label: 'Raccomandazione' },
  ];
  let h = '<table class="activity-table"><thead><tr>';
  for (const c of cols) h += `<th data-sort="${c.key}">${c.label}<span class="sort-arrow">${sort.col === c.key ? (sort.dir === 1 ? '▲' : '▼') : ''}</span></th>`;
  h += '</tr></thead><tbody>';
  for (const a of sortRows(rows, sort)) {
    const r = a.r;
    h += `<tr data-row="${esc(a.id)}">
      <td><div class="td-name">${esc(a.name)}</div><div class="td-sub">${esc(a.sub)}</div></td>
      ${withOwner ? `<td><div class="td-sub">${esc(a.owner || '—')}${a.ownerFunction ? '<br>' + esc(a.ownerFunction) : ''}</div></td>` : ''}
      <td class="td-score" style="color:var(--c-value)">${r.value ?? '--'}</td>
      <td class="td-score">${r.cost ?? '--'}</td>
      <td class="td-score">${r.revenue ?? '--'}</td>
      <td class="td-score" style="color:var(--c-auto)">${r.feas ?? '--'}</td>
      <td class="td-score" style="color:var(--c-aug)">${r.effAug ?? '--'}</td>
      <td class="td-score" style="color:var(--c-ready)">${r.ready ?? '--'}</td>
      <td class="td-score">${isAgentLike(r) && r.payback != null ? r.payback.toLocaleString('it-IT') + ' mesi' : '—'}</td>
      <td class="td-score">${r.priority ?? '--'}</td>
      <td><span class="rec-badge ${r.outcome}">${OUTCOMES[r.outcome].title}</span>${timingBadge(r)}</td>
    </tr>`;
  }
  return h + '</tbody></table>';
}

const LABEL_LIMIT = 12;

export function matrixHtml(rows: readonly ReportRow[], clickable: boolean): string {
  const pts = rows.filter((x) => x.r.value != null && x.r.ease != null);
  let h = `<div class="matrix-outer"><span class="axis-y">Valore</span><div class="matrix">
    <span class="quad-label" style="top:0;left:0">Grandi scommesse</span><span class="quad-label" style="top:0;right:0">Quick win</span>
    <span class="quad-label" style="bottom:0;left:0">Non ora</span><span class="quad-label" style="bottom:0;right:0">Riempitivi</span>`;
  for (const a of pts) {
    const x = Math.max(2, Math.min(98, a.r.ease as number));
    const y = Math.max(2, Math.min(98, 100 - (a.r.value as number)));
    const g = OUTCOMES[a.r.outcome].group;
    const tip = `${esc(a.name)}${a.owner ? ' · ' + esc(a.owner) : ''}<br>${OUTCOMES[a.r.outcome].title}${a.r.timing ? ' · ' + TIMING_LABEL[a.r.timing] : ''}<br>Valore ${a.r.value} · Facilità ${a.r.ease}`;
    h += `<div class="dot" style="left:${x}%;top:${y}%;background:${GROUP_HEX[g]}" data-tip="${esc(tip)}" ${clickable ? `data-row="${esc(a.id)}"` : ''}></div>`;
    if (pts.length <= LABEL_LIMIT) h += `<span class="dot-label${x > 75 ? ' left' : ''}" style="left:${x}%;top:${y}%">${esc(short(a.name, 22))}</span>`;
  }
  h += `</div><div class="axis-x">Facilità del percorso consigliato</div></div>
    <div class="legend"><span><i style="background:${GROUP_HEX.agent}"></i>Agente</span><span><i style="background:${GROUP_HEX.augment}"></i>Potenziamento</span><span><i style="background:${GROUP_HEX.progressive}"></i>Progressivo</span><span><i style="background:${GROUP_HEX.script}"></i>Automazione classica</span><span><i style="background:${GROUP_HEX.other}"></i>Semplifica / lascia</span></div>`;
  return h;
}
