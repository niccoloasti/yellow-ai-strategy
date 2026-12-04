// La scheda di mappatura: stessi campi e stesso ordine del Word.

import { filledSteps, type MappingCheck } from '../domain/mapping';
import type { Mapping, Process } from '../domain/types';
import { esc, formatDate, NO_FILL } from './dom';

const err = (check: MappingCheck, field: string): string => (check.errors.some((e) => e.field === field) ? ' has-error' : '');

export function mappingFormHtml(p: Process, check: MappingCheck, showErrors: boolean): string {
  const m = p.mapping;
  const e = (field: string): string => (showErrors ? err(check, field) : '');
  const rows = m.steps.map((s, i) => `
    <tr class="${e(`step-${i + 1}`)}">
      <td class="step-n"><span class="step-n-dot">${i + 1}</span></td>
      <td><input type="text" ${NO_FILL} data-bind="step" data-i="${i}" data-k="who" value="${esc(s.who)}" placeholder="Ruolo o ufficio" aria-label="Passo ${i + 1}: chi"></td>
      <td><textarea rows="2" ${NO_FILL} data-bind="step" data-i="${i}" data-k="activity" placeholder="Cosa fa, in concreto" aria-label="Passo ${i + 1}: descrizione attività">${esc(s.activity)}</textarea></td>
      <td><input type="text" ${NO_FILL} data-bind="step" data-i="${i}" data-k="tools" value="${esc(s.tools)}" placeholder="Excel, email, gestionale… o «nessuno»" aria-label="Passo ${i + 1}: strumenti"></td>
      <td class="step-actions">
        <button class="icon-btn" data-action="step-up" data-i="${i}" title="Sposta su" aria-label="Sposta su il passo ${i + 1}" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button class="icon-btn" data-action="step-down" data-i="${i}" title="Sposta giù" aria-label="Sposta giù il passo ${i + 1}" ${i === m.steps.length - 1 ? 'disabled' : ''}>↓</button>
        <button class="icon-btn delete" data-action="remove-step" data-i="${i}" title="Togli il passo" aria-label="Togli il passo ${i + 1}">✕</button>
      </td>
    </tr>`).join('');

  return `
  <div class="sheet">
    <p class="sheet-intro">Compila una scheda per ogni processo che vuoi analizzare. Descrivilo <strong>così com’è oggi (as-is)</strong>: chi fa cosa, in quale ordine e con quali strumenti.</p>
    <div class="form-row">
      <div class="form-group${e('area')}"><label for="m-area">Area / Funzione</label><input id="m-area" type="text" ${NO_FILL} data-bind="mapping.area" value="${esc(m.area)}"></div>
      <div class="form-group${e('compiledBy')}"><label for="m-by">Compilato da</label><input id="m-by" type="text" ${NO_FILL} data-bind="mapping.compiledBy" value="${esc(m.compiledBy)}"></div>
      <div class="form-group${e('date')}"><label for="m-date">Data</label><input id="m-date" type="date" ${NO_FILL} data-bind="mapping.date" value="${esc(m.date)}"></div>
    </div>
    <div class="form-group${e('name')}"><label for="m-name">Nome del processo</label><input id="m-name" type="text" ${NO_FILL} data-bind="mapping.name" value="${esc(m.name)}" placeholder="es. Registrazione delle fatture passive"></div>
    <div class="form-group${e('description')}"><label for="m-desc">Descrizione e obiettivi</label>
      <textarea id="m-desc" rows="3" ${NO_FILL} data-bind="mapping.description" placeholder="A cosa serve il processo e come funziona oggi. Non come vorresti che diventasse.">${esc(m.description)}</textarea>
      <div id="m-desc-warn">${descWarningHtml(check)}</div></div>
    <div class="steps-head"><label>Passi del processo</label><span class="hint">Elenca i passi nell’ordine in cui avvengono oggi. Le righe vuote non contano.</span></div>
    <div class="table-wrap"><table class="steps-table${e('steps')}">
      <thead><tr><th>N.</th><th>Chi</th><th>Descrizione attività</th><th>Strumenti</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <button class="btn btn-secondary btn-sm" data-action="add-step">+ Aggiungi un passo</button>
  </div>`;
}

const FIELD_IDS: Record<string, string> = { area: 'm-area', compiledBy: 'm-by', date: 'm-date', name: 'm-name', description: 'm-desc' };

/** Aggiorna i bordi rossi mentre si scrive, senza ridisegnare la scheda (il fuoco resta dov'è). */
export function paintErrors(root: HTMLElement, check: MappingCheck, showErrors: boolean): void {
  const has = (field: string): boolean => showErrors && check.errors.some((x) => x.field === field);
  for (const [field, id] of Object.entries(FIELD_IDS)) {
    root.querySelector(`#${id}`)?.closest('.form-group')?.classList.toggle('has-error', has(field));
  }
  root.querySelector('.steps-table')?.classList.toggle('has-error', has('steps'));
  root.querySelectorAll('.steps-table tbody tr').forEach((tr, i) => tr.classList.toggle('has-error', has(`step-${i + 1}`)));
}

/** Avviso sulla descrizione (as-is), mostrato subito sotto il campo mentre si scrive. */
export function descWarningHtml(check: MappingCheck): string {
  return check.warnings.filter((w) => w.field === 'description').map((w) => `<div class="note warn field-warn">${esc(w.message)}</div>`).join('');
}

export function issuesHtml(check: MappingCheck, showErrors: boolean): string {
  // Gli avvisi sui singoli campi stanno accanto al campo; qui solo gli altri
  const warnings = check.warnings.filter((w) => w.field !== 'description').map((w) => `<div class="note warn">${esc(w.message)}</div>`).join('');
  if (check.ok) return warnings + '<div class="note good"><strong>Scheda completa.</strong> Puoi passare alla valutazione.</div>';
  const list = showErrors
    ? `<ul class="issue-list">${check.errors.map((x) => `<li>${esc(x.message)}</li>`).join('')}</ul>`
    : `<span>Mancano ancora ${check.errors.length} ${check.errors.length === 1 ? 'cosa' : 'cose'} per passare alla valutazione.</span>`;
  return warnings + `<div class="note info">${list}</div>`;
}

/** Riepilogo in sola lettura della scheda, mostrato sopra la valutazione: il processo non si riscrive. */
export function mappingSummaryHtml(m: Mapping): string {
  const steps = filledSteps(m.steps);
  return `
  <div class="map-summary">
    <div class="map-summary-head">
      <div><div class="map-summary-name">${esc(m.name)}</div>
      <div class="td-sub">${esc(m.area)} · ${esc(m.compiledBy)} · ${esc(formatDate(m.date))}</div></div>
      <button class="link-btn" data-action="tab" data-tab="mappa">Modifica la scheda</button>
    </div>
    <p class="map-summary-desc">${esc(m.description)}</p>
    <ol class="map-summary-steps">${steps.map((s) => `<li><strong>${esc(s.who)}</strong>: ${esc(s.activity)} <span class="td-sub">[${esc(s.tools)}]</span></li>`).join('')}</ol>
  </div>`;
}
