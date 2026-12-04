// I 13 fattori e il calcolatore di F1: stessa struttura del sito di Antonio (renderFactors, renderCalc).

import { FACTORS, FAMILIES, FAMILY_ORDER, FREQ, FREQ_LABELS, RATES, RATE_LABELS } from '../domain/factors';
import { euroFromCalc, f1LevelFromEuro } from '../domain/scoring';
import type { Calc, FactorId, Process } from '../domain/types';
import { esc, fmt, NO_FILL } from './dom';

function exampleText(id: FactorId, p: Process): string {
  const v = p.factors[id];
  const lvl = v ? FACTORS.find((f) => f.id === id)?.levels.find((l) => l.v === v) : undefined;
  return lvl ? `${lvl.label}. Esempio: ${lvl.ex}` : '';
}

export function calcOutText(c: Calc): string {
  const e = euroFromCalc(c);
  if (e == null) return 'Compila i quattro campi per stimare il costo annuo di questa attività.';
  return `≈ <strong>${fmt(e)} €</strong> l’anno di tempo dedicato → F1 livello ${f1LevelFromEuro(e)}`;
}

function calcHtml(c: Calc): string {
  const freqKeys = Object.keys(FREQ) as (keyof typeof FREQ)[];
  const freqOpts = freqKeys.map((k) => `<option value="${k}" ${c.freq === k ? 'selected' : ''}>${FREQ_LABELS[k]} (${FREQ[k]} volte l’anno)</option>`).join('')
    + `<option value="custom" ${c.freq === 'custom' ? 'selected' : ''}>Altro (volte l’anno)</option>`;
  const rateKeys = Object.keys(RATES) as (keyof typeof RATES)[];
  const rateOpts = rateKeys.map((k) => `<option value="${k}" ${c.rate === k ? 'selected' : ''}>${RATE_LABELS[k]}</option>`).join('');
  return `<div class="calc"><div class="calc-title">Calcolatore (facoltativo): compila F1 per te</div>
    <div class="calc-row">
      <div class="form-group"><label for="c-people">Persone</label><input id="c-people" type="number" min="0" step="1" ${NO_FILL} data-bind="calc.people" value="${esc(c.people)}" placeholder="es. 3"></div>
      <div class="form-group"><label for="c-hours">Ore ogni volta</label><input id="c-hours" type="number" min="0" step="0.25" ${NO_FILL} data-bind="calc.hours" value="${esc(c.hours)}" placeholder="es. 1,5"></div>
      <div class="form-group"><label for="c-freq">Frequenza</label><select id="c-freq" ${NO_FILL} data-bind="calc.freq">${freqOpts}</select>
        <input type="number" min="0" step="1" ${NO_FILL} data-bind="calc.freqCustom" value="${esc(c.freqCustom)}" placeholder="volte l’anno" aria-label="Volte l’anno" style="display:${c.freq === 'custom' ? 'block' : 'none'};margin-top:6px"></div>
      <div class="form-group"><label for="c-rate">Chi la fa</label><select id="c-rate" ${NO_FILL} data-bind="calc.rate">${rateOpts}</select></div>
    </div>
    <div class="calc-result"><span id="calc-out">${calcOutText(c)}</span><button class="link-btn" data-action="clear-calc">svuota il calcolatore</button></div>
  </div>`;
}

export function factorsHtml(p: Process): string {
  let h = '';
  for (const familyId of FAMILY_ORDER) {
    const fam = FAMILIES[familyId];
    h += `<div class="card"><div class="card-header"><div class="family-badge" style="background:${fam.color}"></div><div><h2>${fam.name}</h2><div class="subtitle">${fam.subtitle}</div></div></div><div class="card-body">`;
    let lastGroup: string | undefined;
    for (const f of FACTORS.filter((x) => x.family === familyId)) {
      if (f.group && f.group !== lastGroup) { h += `<div class="family-tag">${f.group}</div>`; lastGroup = f.group; }
      const ex = exampleText(f.id, p);
      h += `<div class="factor" id="factor-${f.id}"><div class="factor-top"><div class="factor-info"><div class="factor-name">${f.name}</div><div class="factor-desc">${f.desc}</div>${f.scale ? `<div class="factor-scale">${f.scale}</div>` : ''}</div><div class="factor-buttons" role="group" aria-label="${esc(f.name)}">`;
      for (const l of f.levels) {
        const sel = p.factors[f.id] === l.v;
        h += `<button class="factor-btn${sel ? ' selected' : ''}" data-family="${f.family}" data-action="factor" data-f="${f.id}" data-v="${l.v}" title="${esc(l.label)}" aria-pressed="${sel}">${l.v}</button>`;
      }
      h += `</div></div><div class="factor-example${ex ? ' visible' : ''}" id="example-${f.id}">${esc(ex)}</div>`;
      if (f.id === 'f1') h += calcHtml(p.calc);
      h += '</div>';
    }
    h += '</div></div>';
  }
  return h;
}

/** Aggiorna solo i pulsanti e l'esempio di un fattore, senza ridisegnare la pagina. */
export function paintFactor(root: HTMLElement, id: FactorId, p: Process): void {
  root.querySelectorAll<HTMLButtonElement>(`[data-f="${id}"]`).forEach((b) => {
    const sel = Number(b.dataset.v) === p.factors[id];
    b.classList.toggle('selected', sel);
    b.setAttribute('aria-pressed', String(sel));
  });
  const ex = root.querySelector<HTMLElement>(`#example-${id}`);
  if (ex) { const t = exampleText(id, p); ex.textContent = t; ex.classList.toggle('visible', t !== ''); }
}
