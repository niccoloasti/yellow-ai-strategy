// Vista del facilitatore: carica i file di tutti e mostra la matrice di tutti i processi insieme
// (come la sezione «Facilitator: merge» del sito di Antonio). Tutto resta in questo browser.

import { csvOf } from '../domain/csv';
import { ImportError, mergeEntries, parseImportText, parseLegacyLines, readEntries, type MergedEntry } from '../domain/io';
import { filledSteps } from '../domain/mapping';
import { computeAll } from '../domain/scoring';
import { bindTooltip, byId, download, esc, fmt, formatDate, NO_FILL, readFileText, showToast } from './dom';
import { DEFAULT_SORT, matrixHtml, nextSort, resultHtml, statsHtml, tableHtml, type ReportRow, type SortCol, type SortState } from './report';

const LS_FAC = 'yt-ai-strategy:facilitator';
/** «1 processo caricato», «3 processi caricati»: nome e participio concordano col numero. */
const processi = (n: number, participio: string): string => (n === 1 ? `1 processo ${participio}o` : `${n} processi ${participio}i`);

let entries: MergedEntry[] = [];
let sort: SortState = DEFAULT_SORT;
let openId: string | null = null;
let root: HTMLElement;

function load(): void {
  try {
    const raw = localStorage.getItem(LS_FAC);
    if (raw) entries = readEntries(raw);
  } catch {
    showToast('Non è stato possibile recuperare i file caricati in precedenza.');
  }
}
function save(): void {
  try { localStorage.setItem(LS_FAC, JSON.stringify(entries)); } catch { showToast('Il browser non permette di salvare: esporta prima di chiudere.'); }
}

const rowOf = (e: MergedEntry): ReportRow => ({
  id: e.process.id, name: e.process.mapping.name || 'Processo senza nome',
  sub: [e.process.mapping.area, e.source === 'legacy' ? 'vecchio sito' : ''].filter(Boolean).join(' · '),
  owner: e.owner, ownerFunction: e.ownerFunction, r: computeAll(e.process.factors, e.process.calc),
});

function loaderHtml(): string {
  return `<div class="card"><div class="card-header"><h2>Facilitatore: unisci i risultati di tutti</h2></div><div class="card-body">
    <p>Carica i file che i partecipanti ti hanno mandato per mail. Puoi selezionarne molti insieme o trascinarli qui sotto. Nulla viene caricato online: l’unione avviene in questo browser.</p>
    <label class="dropzone" id="f-drop">
      <input type="file" accept=".json,application/json" multiple data-action="files" hidden>
      <strong>Scegli i file</strong> oppure trascinali qui
    </label>
    <details class="legacy-box"><summary>Hai anche risultati fatti sul vecchio sito? Incolla link o codici</summary>
      <textarea class="fac-textarea" id="f-legacy" ${NO_FILL} placeholder="https://…#s=…   oppure il codice, uno per riga"></textarea>
      <button class="btn btn-secondary btn-sm" data-action="legacy">Aggiungi</button>
    </details>
  </div></div>`;
}

function detailHtml(e: MergedEntry): string {
  const m = e.process.mapping;
  const steps = filledSteps(m.steps);
  const r = computeAll(e.process.factors, e.process.calc);
  return `<div class="card detail" id="f-detail"><div class="card-header"><h2>${esc(m.name || 'Processo senza nome')}</h2>
    <button class="link-btn" data-action="close-detail">chiudi</button></div><div class="card-body">
    <div class="td-sub">${esc(m.area)} · compilato da ${esc(m.compiledBy || e.owner)} · ${esc(formatDate(m.date))}</div>
    <h3>Descrizione e obiettivi</h3><p>${esc(m.description) || '<em>Non indicata</em>'}</p>
    <h3>Passi del processo</h3>
    ${steps.length ? `<div class="table-wrap"><table class="steps-table readonly"><thead><tr><th>N.</th><th>Chi</th><th>Descrizione attività</th><th>Strumenti</th></tr></thead><tbody>
      ${steps.map((s, i) => `<tr><td class="step-n"><span class="step-n-dot">${i + 1}</span></td><td>${esc(s.who)}</td><td>${esc(s.activity)}</td><td>${esc(s.tools)}</td></tr>`).join('')}</tbody></table></div>`
      : `<p class="hint">${e.source === 'legacy' ? 'Valutato sul vecchio sito: la scheda di mappatura non c’è.' : 'Nessun passo indicato.'}</p>`}
    <h3>Valutazione</h3>${resultHtml(r)}
  </div></div>`;
}

function resultsHtml(): string {
  if (!entries.length) return '<p class="hint">Ancora nessun file caricato.</p>';
  const rows = entries.map(rowOf);
  const owners = new Set(rows.map((x) => x.owner || '—')).size;
  const agents = rows.filter((x) => x.r.outcome === 'hitl' || x.r.outcome === 'autonomous').length;
  const euro = rows.reduce((s, x) => s + (x.r.euroUsed ?? 0), 0);
  const incomplete = rows.filter((x) => !x.r.complete).length;
  const open = entries.find((e) => e.process.id === openId);
  return `<div class="card"><div class="card-body">
    <div class="fac-summary">
      <div class="kpi"><div class="k">Processi</div><div class="v">${rows.length}</div></div>
      <div class="kpi"><div class="k">Partecipanti o gruppi</div><div class="v">${owners}</div></div>
      <div class="kpi"><div class="k">Candidati ad agente</div><div class="v">${agents}</div></div>
      <div class="kpi"><div class="k">Costo del tempo individuato</div><div class="v">${fmt(euro)} €<span class="kpi-unit">/anno</span></div></div>
    </div>
    ${statsHtml(rows)}
    ${incomplete ? `<div class="note warn">${incomplete === 1 ? '1 processo ha la valutazione incompleta: è in tabella' : `${incomplete} processi hanno la valutazione incompleta: sono in tabella`} ma non nella matrice.</div>` : ''}
    <div class="matrix-wrap"><div class="matrix-title">Matrice valore / facilità di tutti i processi</div>
      <div class="matrix-sub">Un punto per processo, tutti i partecipanti. Colore = gruppo di esito. Clicca un punto o una riga per vedere scheda e motivi.</div>
      ${matrixHtml(rows, true)}</div>
    <div class="table-wrap">${tableHtml(rows, sort, true)}</div>
    <div class="actions-row">
      <button class="btn btn-secondary btn-sm" data-action="export-csv">Esporta tutto in CSV</button>
      <button class="btn btn-secondary btn-sm" data-action="export-json">Esporta tutto in JSON</button>
      <span class="spacer"></span>
      <button class="btn btn-danger btn-sm" data-action="clear">Svuota</button>
    </div>
  </div></div>${open ? detailHtml(open) : ''}`;
}

function render(): void { byId('f-results').innerHTML = resultsHtml(); }

async function loadFiles(files: FileList | File[]): Promise<void> {
  let added = 0;
  const problems: string[] = [];
  for (const file of Array.from(files)) {
    try {
      const res = parseImportText(await readFileText(file), file.name);
      entries = mergeEntries(entries, res.entries);
      added += res.entries.length;
    } catch (e) {
      problems.push(e instanceof ImportError ? e.message : `«${file.name}»: errore di lettura.`);
    }
  }
  save(); render();
  showToast(`${processi(added, 'caricat')}${problems.length ? `. Non letti: ${problems.join(' ')}` : '.'}`);
}

function onClick(ev: MouseEvent): void {
  const t = (ev.target as HTMLElement).closest<HTMLElement>('[data-action], [data-sort], [data-row]');
  if (!t) return;
  if (t.dataset.sort) { sort = nextSort(sort, t.dataset.sort as SortCol); render(); return; }
  if (t.dataset.row && !t.dataset.action) {
    openId = t.dataset.row; render();
    root.querySelector('#f-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  switch (t.dataset.action) {
    case 'legacy': {
      const box = byId<HTMLTextAreaElement>('f-legacy');
      const { entries: got, bad } = parseLegacyLines(box.value);
      entries = mergeEntries(entries, got); save(); render();
      box.value = '';
      showToast(`${processi(got.length, 'aggiunt')}${bad ? `, ${bad} ${bad === 1 ? 'riga non leggibile' : 'righe non leggibili'}` : ''}.`);
      break;
    }
    case 'close-detail': openId = null; render(); break;
    case 'export-csv': download(`ai-strategy-gruppo-${new Date().toISOString().slice(0, 10)}.csv`, csvOf(entries), 'text/csv;charset=utf-8'); break;
    case 'export-json': download(`ai-strategy-gruppo-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(entries, null, 2), 'application/json'); break;
    case 'clear':
      if (!window.confirm(`Togliere tutti i ${entries.length} processi caricati da questo browser? I file dei partecipanti non vengono toccati.`)) return;
      entries = []; openId = null; save(); render(); break;
  }
}

export function mountFacilitator(el: HTMLElement): void {
  root = el;
  load();
  root.innerHTML = `${loaderHtml()}<div id="f-results"></div>`;
  render();
  root.addEventListener('click', onClick);
  root.addEventListener('change', (ev) => {
    const t = ev.target as HTMLInputElement;
    if (t.dataset.action === 'files' && t.files) { void loadFiles(t.files).then(() => { t.value = ''; }); }
  });
  const drop = byId('f-drop');
  drop.addEventListener('dragover', (ev) => { ev.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (ev) => {
    ev.preventDefault(); drop.classList.remove('over');
    if (ev.dataTransfer?.files.length) void loadFiles(ev.dataTransfer.files);
  });
  bindTooltip(root);
}
