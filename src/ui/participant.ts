// Vista del partecipante: chi compila → scheda di mappatura → valutazione → risultato → file da mandare per mail.

import { csvOf } from '../domain/csv';
import { OUTCOMES } from '../domain/factors';
import { buildExport, exportFileName, ImportError, ownerLabel, readOwnFile, type MergedEntry } from '../domain/io';
import { DEFAULT_STEP_ROWS, emptyStep, validateMapping } from '../domain/mapping';
import { computeAll, euroFromCalc, f1LevelFromEuro } from '../domain/scoring';
import { EMPTY_CALC, FACTOR_IDS, type Calc, type FactorId, type Level, type Process, type Workspace } from '../domain/types';
import * as W from '../domain/workspace';
import { factorsHtml, calcOutText, paintFactor } from './assessment';
import { bindTooltip, byId, download, esc, NO_FILL, readFileText, showToast, todayIso } from './dom';
import { howItWorksHtml } from './how-it-works';
import { descWarningHtml, issuesHtml, mappingFormHtml, mappingSummaryHtml, paintErrors } from './mapping-form';
import { DEFAULT_SORT, matrixHtml, nextSort, resultHtml, statsHtml, tableHtml, type ReportRow, type SortCol, type SortState } from './report';

type Tab = 'mappa' | 'valuta' | 'risultato';
const LS_WS = 'yt-ai-strategy:workspace';
const LS_UI = 'yt-ai-strategy:ui';

interface UiState { selectedId: string | null; tab: Tab; showErrors: boolean; sort: SortState }

let ws: Workspace = W.EMPTY_WORKSPACE;
let ui: UiState = { selectedId: null, tab: 'mappa', showErrors: false, sort: DEFAULT_SORT };
let root: HTMLElement;

// ------------------------------------------------------------- persistenza (solo in questo browser)

function padSteps(p: Process): Process {
  const extra = Math.max(0, DEFAULT_STEP_ROWS - p.mapping.steps.length);
  return extra ? { ...p, mapping: { ...p.mapping, steps: [...p.mapping.steps, ...Array.from({ length: extra }, emptyStep)] } } : p;
}

function load(): void {
  try {
    const raw = localStorage.getItem(LS_WS);
    if (raw) {
      const f = readOwnFile(raw, 'salvataggio locale');
      ws = { compiler: f.compiler.names.length ? f.compiler : W.EMPTY_WORKSPACE.compiler, processes: f.processes.map(padSteps) };
    }
    const u = JSON.parse(localStorage.getItem(LS_UI) ?? 'null') as Partial<UiState> | null;
    if (u) ui = { ...ui, selectedId: typeof u.selectedId === 'string' ? u.selectedId : null, tab: u.tab === 'valuta' || u.tab === 'risultato' ? u.tab : 'mappa' };
  } catch {
    showToast('Non è stato possibile recuperare il lavoro salvato in questo browser.');
  }
  if (!ws.processes.some((p) => p.id === ui.selectedId)) ui = { ...ui, selectedId: ws.processes[0]?.id ?? null, tab: 'mappa' };
}

function save(): void {
  try {
    // Stesso formato del file esportato, ma con le righe vuote dei passi (servono alla tabella)
    localStorage.setItem(LS_WS, JSON.stringify({ ...buildExport(ws, new Date()), processes: ws.processes }));
    localStorage.setItem(LS_UI, JSON.stringify({ selectedId: ui.selectedId, tab: ui.tab }));
  } catch {
    showToast('Il browser non permette di salvare: esporta il file prima di chiudere la pagina.');
  }
}

function commit(next: Workspace): void { ws = next; save(); }

// ------------------------------------------------------------- dati derivati

const selected = (): Process | undefined => ws.processes.find((p) => p.id === ui.selectedId);
const scored = (p: Process): number => FACTOR_IDS.filter((k) => p.factors[k] !== undefined).length;
const rowOf = (p: Process): ReportRow => ({ id: p.id, name: p.mapping.name || 'Processo senza nome', sub: p.mapping.area, owner: '', ownerFunction: '', r: computeAll(p.factors, p.calc) });

// ------------------------------------------------------------- rendering

function compilerHtml(): string {
  const c = ws.compiler;
  const names = c.names.map((n, i) => `
    <div class="name-row"><input type="text" ${NO_FILL} data-bind="compiler.name" data-i="${i}" value="${esc(n)}" placeholder="Nome e cognome" aria-label="Nome ${i + 1}">
    ${c.mode === 'gruppo' && c.names.length > 1 ? `<button class="icon-btn delete" data-action="remove-name" data-i="${i}" aria-label="Togli il nome ${i + 1}">✕</button>` : ''}</div>`).join('');
  return `<div class="card"><div class="card-header"><h2>Chi compila</h2><span class="subtitle">Compare in ogni scheda e nel file che mandi al facilitatore.</span></div>
    <div class="card-body">
      <div class="segmented" role="radiogroup" aria-label="Modalità">
        <label><input type="radio" name="mode" ${NO_FILL} data-bind="compiler.mode" value="singolo" ${c.mode === 'singolo' ? 'checked' : ''}> Da solo</label>
        <label><input type="radio" name="mode" ${NO_FILL} data-bind="compiler.mode" value="gruppo" ${c.mode === 'gruppo' ? 'checked' : ''}> In gruppo</label>
      </div>
      ${c.mode === 'gruppo' ? '<p class="hint">In gruppo si fa una sola compilazione per tutto il gruppo: scrivi i nomi di tutti.</p>' : ''}
      <div class="form-row two">
        <div class="form-group"><label>${c.mode === 'gruppo' ? 'Nomi' : 'Nome'}</label>${names}
          ${c.mode === 'gruppo' ? '<button class="link-btn" data-action="add-name">+ aggiungi un nome</button>' : ''}</div>
        <div class="form-group"><label for="c-fn">Funzione</label><input id="c-fn" type="text" ${NO_FILL} data-bind="compiler.function" value="${esc(c.function)}" placeholder="es. Amministrazione e finanza"></div>
      </div>
    </div></div>`;
}

function statusOf(p: Process): string {
  const check = validateMapping(p.mapping);
  const r = computeAll(p.factors, p.calc);
  const map = check.ok ? '<span class="chip ok">Scheda ✓</span>' : '<span class="chip">Scheda da completare</span>';
  const ass = r.complete ? `<span class="rec-badge ${r.outcome}">${OUTCOMES[r.outcome].title}</span>` : `<span class="chip">Valutazione ${scored(p)}/13</span>`;
  return map + ass;
}

function listHtml(): string {
  const items = ws.processes.map((p) => `
    <li class="proc-item${p.id === ui.selectedId ? ' active' : ''}" data-action="select" data-id="${esc(p.id)}">
      <div class="proc-name">${esc(p.mapping.name || 'Processo senza nome')}</div>
      <div class="proc-status" data-status="${esc(p.id)}">${statusOf(p)}</div>
      <button class="icon-btn delete" data-action="delete-process" data-id="${esc(p.id)}" aria-label="Elimina il processo">✕</button>
    </li>`).join('');
  return `<div class="card"><div class="card-header"><h2>I tuoi processi</h2><span class="subtitle">Una scheda e una valutazione per ogni processo.</span></div>
    <div class="card-body">${items
      ? `<ul class="proc-list">${items}</ul><button class="btn btn-primary" data-action="new-process">+ Nuovo processo</button>`
      : '<div class="empty-state"><p>Nessun processo ancora. Inizia dal primo.</p><button class="btn btn-primary" data-action="new-process">+ Nuovo processo</button></div>'}
    </div></div>`;
}

function tabsHtml(p: Process): string {
  const ok = validateMapping(p.mapping).ok;
  const r = computeAll(p.factors, p.calc);
  const tab = (id: Tab, label: string, enabled: boolean): string =>
    `<button class="tab${ui.tab === id ? ' active' : ''}" data-action="tab" data-tab="${id}" ${enabled ? '' : 'disabled'}>${label}</button>`;
  return `<div class="tabs" id="p-tabs">${tab('mappa', `1 · Mappatura${ok ? ' ✓' : ''}`, true)}${tab('valuta', `2 · Valutazione (${scored(p)}/13)`, true)}${tab('risultato', '3 · Risultato', ok && r.complete)}</div>`;
}

function editorHtml(p: Process): string {
  const check = validateMapping(p.mapping);
  const r = computeAll(p.factors, p.calc);
  let body = '';
  if (ui.tab === 'mappa') {
    // Messaggi e pulsante stanno dentro la scheda: appartengono a lei, non al riquadro dell'export sotto
    body = `<div class="card"><div class="card-body">${mappingFormHtml(p, check, ui.showErrors)}
      <div id="p-issues" class="sheet-footer">${issuesHtml(check, ui.showErrors)}</div>
      <div class="actions-row"><button class="btn btn-primary" data-action="go-valuta">Vai alla valutazione →</button></div></div></div>`;
  } else if (ui.tab === 'valuta') {
    body = `<div class="card"><div class="card-body">${mappingSummaryHtml(p.mapping)}</div></div>${factorsHtml(p)}
      <div class="card"><div class="card-body"><div class="actions-row step-nav"><span class="progress-text" id="p-progress">${scored(p)}/13 fattori valutati</span><span class="spacer"></span>
      <button class="btn btn-primary" data-action="tab" data-tab="risultato" id="p-go-result" ${r.complete ? '' : 'disabled'}>Vedi il risultato →</button></div></div></div>`;
  } else {
    body = `<div class="results-card has-result"><div class="results-header"><h2>Risultato: ${esc(p.mapping.name)}</h2></div>
      <div class="results-body">${resultHtml(r)}<div class="actions-row">
      <button class="btn btn-secondary" data-action="tab" data-tab="valuta">← Torna alla valutazione</button>
      <button class="btn btn-primary" data-action="new-process">+ Nuovo processo</button></div></div></div>`;
  }
  return `<div id="p-editor-inner">${tabsHtml(p)}${body}</div>`;
}

/** Riepilogo di tutti i processi: solo nella linguetta Risultato, come nel sito di Antonio compariva solo dopo una valutazione. */
function summaryHtml(): string {
  if (ui.tab !== 'risultato' || !selected()) return '';
  const rows = ws.processes.map(rowOf);
  if (!rows.length) return '';
  return `<div class="card"><div class="dashboard-header"><h2>Riepilogo</h2>${statsHtml(rows)}</div>
    <div class="table-wrap">${tableHtml(rows, ui.sort, false)}</div>
    <div class="matrix-wrap"><div class="matrix-title">Matrice valore / facilità</div>
    <div class="matrix-sub">In verticale il valore, in orizzontale la facilità del percorso consigliato. Compaiono i processi con la valutazione completa. Clicca un punto per aprirlo.</div>
    ${matrixHtml(rows, true)}</div></div>`;
}

function exportHtml(): string {
  return `<div class="card"><div class="card-header"><h2>Manda il lavoro al facilitatore</h2></div><div class="card-body">
    <p>Scarica il file e mandalo per mail al facilitatore. Contiene schede e valutazioni di tutti i tuoi processi. Il lavoro resta anche in questo browser.</p>
    <div class="actions-row">
      <button class="btn btn-cta" data-action="export-json">Scarica il file da mandare</button>
      <button class="btn btn-secondary btn-sm" data-action="export-csv">Scarica anche in Excel (CSV)</button>
      <label class="btn btn-secondary btn-sm file-btn">Riapri un file salvato<input type="file" accept=".json,application/json" data-action="import-own" hidden></label>
    </div></div></div>`;
}

function renderAll(): void {
  const p = selected();
  root.innerHTML = `${howItWorksHtml()}<div id="p-compiler">${compilerHtml()}</div><div id="p-list">${listHtml()}</div>
    <div id="p-editor">${p ? editorHtml(p) : ''}</div><div id="p-summary">${summaryHtml()}</div><div id="p-export">${exportHtml()}</div>`;
}

const renderPart = (id: string, html: string): void => { byId(id).innerHTML = html; };
function renderEditor(): void {
  const p = selected();
  renderPart('p-editor', p ? editorHtml(p) : '');
  renderPart('p-summary', summaryHtml()); // il riepilogo dipende dalla linguetta aperta
}

/** Dopo una modifica di testo: aggiorna solo le parti che dipendono dal valore, lasciando il fuoco dove si scrive. */
function refreshLight(p: Process): void {
  const status = root.querySelector(`[data-status="${CSS.escape(p.id)}"]`);
  if (status) status.innerHTML = statusOf(p);
  const nameEl = status?.parentElement?.querySelector('.proc-name');
  if (nameEl) nameEl.textContent = p.mapping.name || 'Processo senza nome';
  const tabs = root.querySelector('#p-tabs');
  if (tabs) tabs.outerHTML = tabsHtml(p);
  const issues = root.querySelector('#p-issues');
  if (issues) {
    const check = validateMapping(p.mapping);
    issues.innerHTML = issuesHtml(check, ui.showErrors);
    paintErrors(root, check, ui.showErrors);
    const warn = root.querySelector('#m-desc-warn');
    if (warn) warn.innerHTML = descWarningHtml(check);
  }
  const prog = root.querySelector('#p-progress');
  if (prog) prog.textContent = `${scored(p)}/13 fattori valutati`;
  const go = root.querySelector<HTMLButtonElement>('#p-go-result');
  if (go) go.disabled = !computeAll(p.factors, p.calc).complete;
  renderPart('p-summary', summaryHtml());
}

// ------------------------------------------------------------- azioni

function select(id: string, tab: Tab = 'mappa'): void {
  ui = { ...ui, selectedId: id, tab, showErrors: false };
  save(); renderPart('p-list', listHtml()); renderEditor();
  byId('p-editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function newProcess(): void {
  const res = W.addProcess(ws, todayIso(), new Date());
  commit(res.ws);
  select(res.id);
}

/** La valutazione si apre solo con la scheda completa: è lo stesso processo, non si riscrive. */
function goValuta(p: Process): void {
  if (!validateMapping(p.mapping).ok) {
    ui = { ...ui, tab: 'mappa', showErrors: true };
    renderEditor();
    showToast('Completa la scheda: i campi da sistemare sono evidenziati.');
    return;
  }
  ui = { ...ui, tab: 'valuta' }; save(); renderEditor();
  byId('p-editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function onCalc(p: Process, calc: Calc): void {
  let next = W.setCalc(ws, p.id, calc);
  const e = euroFromCalc(calc);
  if (e != null) next = W.setFactor(next, p.id, 'f1', f1LevelFromEuro(e)); // come onCalc() nell'originale
  commit(next);
  const cur = selected()!;
  paintFactor(root, 'f1', cur);
  const out = root.querySelector('#calc-out');
  if (out) out.innerHTML = calcOutText(cur.calc);
  const custom = root.querySelector<HTMLInputElement>('[data-bind="calc.freqCustom"]');
  if (custom) custom.style.display = cur.calc.freq === 'custom' ? 'block' : 'none';
  refreshLight(cur);
}

function exportJson(): void {
  if (!W.compiledByDefault(ws.compiler) || !ws.compiler.function.trim()) {
    showToast('Prima di scaricare il file scrivi nome e funzione in «Chi compila».');
    byId('p-compiler').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  if (!ws.processes.length) { showToast('Non ci sono processi da mandare.'); return; }
  const incomplete = ws.processes.filter((p) => !validateMapping(p.mapping).ok || !computeAll(p.factors, p.calc).complete);
  if (incomplete.length && !window.confirm(`${incomplete.length} processi non sono completi (${incomplete.map((p) => p.mapping.name || 'senza nome').join(', ')}). Il facilitatore li vedrà ma non compariranno nella matrice. Scaricare comunque?`)) return;
  const now = new Date();
  download(exportFileName(ws, now), JSON.stringify(buildExport(ws, now), null, 2), 'application/json');
  showToast('File scaricato: allegalo alla mail per il facilitatore.');
}

function exportCsv(): void {
  const owner = ownerLabel(ws.compiler);
  const entries: MergedEntry[] = ws.processes.map((p) => ({ process: p, owner, ownerFunction: ws.compiler.function, source: 'ai-strategy' }));
  download(exportFileName(ws, new Date()).replace(/\.json$/, '.csv'), csvOf(entries), 'text/csv;charset=utf-8');
}

async function importOwn(input: HTMLInputElement): Promise<void> {
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    const f = readOwnFile(await readFileText(file), file.name);
    commit(W.restoreFromFile(ws, f.compiler, f.processes.map(padSteps)));
    if (!selected()) ui = { ...ui, selectedId: ws.processes[0]?.id ?? null, tab: 'mappa' };
    renderAll();
    showToast(f.processes.length === 1 ? '1 processo riaperto dal file.' : `${f.processes.length} processi riaperti dal file.`);
  } catch (e) {
    showToast(e instanceof ImportError ? e.message : 'Non è stato possibile leggere il file.');
  }
}

function deleteProcess(id: string | undefined): void {
  const victim = ws.processes.find((x) => x.id === id);
  if (!victim || !window.confirm(`Eliminare «${victim.mapping.name || 'processo senza nome'}» da questo browser?`)) return;
  commit(W.removeProcess(ws, victim.id));
  if (ui.selectedId === victim.id) ui = { ...ui, selectedId: ws.processes[0]?.id ?? null, tab: 'mappa' };
  save(); renderAll();
}

function openRow(id: string): void {
  const p = ws.processes.find((x) => x.id === id);
  if (!p) return;
  select(id, validateMapping(p.mapping).ok && computeAll(p.factors, p.calc).complete ? 'risultato' : 'mappa');
}

function onClick(ev: MouseEvent): void {
  const t = (ev.target as HTMLElement).closest<HTMLElement>('[data-action], [data-sort], [data-row]');
  if (!t || t.hasAttribute('disabled')) return;
  const p = selected();
  const i = Number(t.dataset.i);
  if (t.dataset.sort) { ui = { ...ui, sort: nextSort(ui.sort, t.dataset.sort as SortCol) }; renderPart('p-summary', summaryHtml()); return; }
  if (t.dataset.row && !t.dataset.action) { openRow(t.dataset.row); return; }
  switch (t.dataset.action) {
    case 'add-name': commit(W.setCompiler(ws, { names: [...ws.compiler.names, ''] })); renderPart('p-compiler', compilerHtml()); break;
    case 'remove-name': commit(W.setCompiler(ws, { names: ws.compiler.names.filter((_, j) => j !== i) })); renderPart('p-compiler', compilerHtml()); break;
    case 'new-process': newProcess(); break;
    case 'select': if (t.dataset.id) select(t.dataset.id); break;
    case 'delete-process': ev.stopPropagation(); deleteProcess(t.dataset.id); break;
    case 'tab': if (p) {
      const tab = t.dataset.tab as Tab;
      if (tab === 'valuta') goValuta(p); else { ui = { ...ui, tab }; save(); renderEditor(); }
    } break;
    case 'go-valuta': if (p) goValuta(p); break;
    case 'add-step': if (p) { commit(W.addStep(ws, p.id)); renderEditor(); } break;
    case 'remove-step': if (p) { commit(W.removeStep(ws, p.id, i)); renderEditor(); } break;
    case 'step-up': if (p) { commit(W.moveStep(ws, p.id, i, -1)); renderEditor(); } break;
    case 'step-down': if (p) { commit(W.moveStep(ws, p.id, i, 1)); renderEditor(); } break;
    case 'factor': if (p) {
      const f = t.dataset.f as FactorId;
      commit(W.setFactor(ws, p.id, f, Number(t.dataset.v) as Level));
      paintFactor(root, f, selected()!); refreshLight(selected()!);
    } break;
    case 'clear-calc': if (p) { onCalc(p, EMPTY_CALC); renderEditor(); } break;
    case 'export-json': exportJson(); break;
    case 'export-csv': exportCsv(); break;
  }
}

function onInput(ev: Event): void {
  const el = ev.target as HTMLInputElement;
  const bind = el.dataset.bind;
  if (!bind) return;
  const p = selected();
  const i = Number(el.dataset.i);
  if (bind === 'compiler.function') { commit(W.setCompiler(ws, { function: el.value })); return; }
  if (bind === 'compiler.name') { commit(W.setCompiler(ws, { names: ws.compiler.names.map((n, j) => (j === i ? el.value : n)) })); return; }
  if (bind === 'compiler.mode') { commit(W.setCompiler(ws, { mode: el.value === 'gruppo' ? 'gruppo' : 'singolo' })); renderPart('p-compiler', compilerHtml()); return; }
  if (!p) return;
  if (bind.startsWith('mapping.')) {
    const field = bind.slice(8) as 'area' | 'compiledBy' | 'date' | 'name' | 'description';
    commit(W.updateMapping(ws, p.id, { [field]: el.value }));
  } else if (bind === 'step') {
    commit(W.updateStep(ws, p.id, i, { [el.dataset.k as 'who' | 'activity' | 'tools']: el.value }));
  } else if (bind.startsWith('calc.')) {
    onCalc(p, { ...p.calc, [bind.slice(5)]: el.value } as Calc);
    return;
  }
  refreshLight(selected()!);
}

export function mountParticipant(el: HTMLElement): void {
  root = el;
  load();
  renderAll();
  root.addEventListener('click', onClick);
  // "input" scatta anche per radio e select: basta un solo ascoltatore
  root.addEventListener('input', onInput);
  root.addEventListener('change', (ev) => {
    const t = ev.target as HTMLInputElement;
    if (t.dataset.action === 'import-own') void importOwn(t);
  });
  bindTooltip(root);
}
