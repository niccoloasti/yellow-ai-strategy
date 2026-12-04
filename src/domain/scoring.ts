// Regole di calcolo del sito di Antonio (computeAll / finish), portate in TypeScript senza modifiche.
// L'ordine dei passi e le soglie seguono l'originale riga per riga; i motivi sono tradotti.
// Funzioni pure: nessun accesso al DOM, così il modulo si sposta così com'è in un'altra piattaforma.

import { BUILD_BY_F9, F1_MIDPOINT, FACTORS, FREQ, OUTCOMES, RATES } from './factors';
import { FACTOR_IDS, type Calc, type Factors, type Level, type OutcomeId, type ScoreResult } from './types';

const to100 = (x: number): number => Math.round(((x - 1) / 4) * 100);

export function euroFromCalc(c: Partial<Calc>): number | null {
  const people = parseFloat(c.people ?? '');
  const hours = parseFloat(c.hours ?? '');
  const occ = c.freq === 'custom' ? parseFloat(c.freqCustom ?? '') : c.freq ? FREQ[c.freq] : undefined;
  const rate = (c.rate && RATES[c.rate]) || 35;
  if (!(people > 0) || !(hours > 0) || !(occ !== undefined && occ > 0)) return null;
  return Math.round(people * hours * occ * rate);
}

export function f1LevelFromEuro(e: number): Level {
  return e < 5000 ? 1 : e < 15000 ? 2 : e < 50000 ? 3 : e < 150000 ? 4 : 5;
}

const lower = (id: OutcomeId): string => OUTCOMES[id].title.toLowerCase();

export function computeAll(f: Factors, c: Partial<Calc>): ScoreResult {
  const complete = FACTOR_IDS.every((k) => f[k] !== undefined && f[k] !== null);
  const r: ScoreResult = {
    complete, outcome: 'pending', timing: null, why: [], flags: [],
    cost: null, revenue: null, value: null, feas: null, feasAvg: null, feasMin: null, ready: null, aug: null, effAug: null,
    euro: null, euroUsed: null, euroIsEstimate: true, cost1: null, payback: null, ease: null, priority: null,
  };

  // Valore
  const cost = f.f1 != null ? to100(f.f1) : null;
  let revenue: number | null = null;
  if (f.f2 != null && f.f3 != null && f.f4 != null) {
    const mx = Math.max(f.f2, f.f3, f.f4);
    revenue = to100((f.f2 + f.f3 + f.f4 + mx) / 4);
  }
  const value = cost != null && revenue != null ? Math.round(0.5 * cost + 0.5 * revenue) : null;

  // Fattibilità dell'agente: media pesata + anello più debole
  let feas: number | null = null, feasAvg: number | null = null, feasMin: number | null = null;
  if (f.f5 != null && f.f6 != null && f.f7 != null && f.f8 != null && f.f9 != null) {
    let raw = 0;
    for (const x of FACTORS) if (x.family === 'auto') raw += (f[x.id] as number) * x.weight;
    feasAvg = to100(raw);
    feasMin = to100(Math.min(f.f5, f.f6, f.f7, f.f8, f.f9));
    feas = Math.round(0.65 * feasAvg + 0.35 * feasMin);
  }
  // Prontezza
  const ready = f.f12 != null && f.f13 != null ? to100(0.4 * f.f12 + 0.6 * f.f13) : null;
  // Potenziamento
  const aug = f.f10 != null && f.f11 != null ? to100(0.6 * f.f10 + 0.4 * f.f11) : null;
  const readyFactor = ready != null ? 0.4 + (0.6 * ready) / 100 : 0.7;
  const effAug = aug != null ? Math.round(aug * readyFactor) : null;

  // Economia
  const euro = euroFromCalc(c);
  const euroUsed = euro ?? (f.f1 != null ? F1_MIDPOINT[f.f1] : null);
  let cost1: number | null = null, payback: number | null = null;
  if (f.f9 != null && f.f5 != null) {
    cost1 = Math.round(BUILD_BY_F9[f.f9] * (1 + (5 - f.f5) * 0.1) * 1.2);
    if (euroUsed) payback = Math.round((cost1 / (euroUsed / 12)) * 10) / 10;
  }

  Object.assign(r, { cost, revenue, value, feas, feasAvg, feasMin, ready, aug, effAug, euro, euroUsed, euroIsEstimate: euro == null, cost1, payback });
  if (!complete) return r;

  // Da qui tutti i fattori ci sono: valori non nulli garantiti da `complete`.
  const F = f as Required<Factors>;
  const V = value as number, FE = feas as number, EA = effAug as number, AU = aug as number, RV = revenue as number;

  // 0. Nessuna AI necessaria
  if (F.f5 === 5 && F.f6 === 5 && F.f9 >= 4 && F.f8 > 1 && F.f1 >= 2) {
    r.outcome = 'script'; r.timing = 'now';
    r.why.push('F5 = 5, F6 = 5, F9 ≥ 4: identico ogni volta, nessun giudizio, sistemi accessibili. Qui il software classico batte l’AI.');
    return finish(r);
  }
  // 1. Soglia di valore
  if (V < 25) {
    r.outcome = 'leave'; r.timing = null;
    r.why.push(`Valore ${V}/100: sia il costo risparmiato (${cost}) sia il potenziale di ricavo (${revenue}) sono bassi.`);
    return finish(r);
  }
  // 2. Vincoli bloccanti
  const noAgentLegal = F.f8 === 1, noAgentRisk = F.f7 === 1, hitlMandatory = F.f7 === 2;
  if (noAgentLegal) r.why.push('F8 = 1: obblighi di legge stringenti. Nessun agente può farsene carico; al massimo potenziamento.');
  if (noAgentRisk) r.why.push('F7 = 1: tolleranza all’errore nulla. Il limite di rischio esclude gli agenti; al massimo potenziamento.');
  // 4. Troppo caotico
  if (F.f5 <= 2 && F.f6 >= 4 && V >= 40) {
    r.outcome = 'simplify'; r.timing = 'next';
    r.why.push(`F5 = ${F.f5} con poco giudizio (F6 = ${F.f6}): il caos è organizzativo, non intellettuale. Standardizza prima di automatizzare.`);
    if (EA >= 50) r.why.push(`Nel frattempo gli strumenti AI possono aiutare (potenziamento effettivo ${EA}).`);
    return finish(r);
  }
  // 5-6. Praticabilità
  const agentViable = !noAgentLegal && !noAgentRisk && FE >= 55 && F.f6 >= 3 && F.f9 >= 2;
  const toolViable = EA >= 50 && F.f10 >= 3;
  r.why.push(`Fattibilità dell’agente ${FE}/100 (media pesata ${feasAvg}, fattore più debole ${feasMin}).`);
  r.why.push(`Potenziamento effettivo ${EA}/100 (${AU} prima della prontezza × ${readyFactor.toFixed(2)}).`);
  if (!agentViable && !noAgentLegal && !noAgentRisk) {
    const reasons: string[] = [];
    if (FE < 55) reasons.push('punteggio sotto 55');
    if (F.f6 < 3) reasons.push('troppo giudizio umano (F6 < 3)');
    if (F.f9 < 2) reasons.push('tecnicamente fuori portata (F9 = 1)');
    r.why.push('Agente non praticabile: ' + reasons.join(', ') + '.');
  }
  if (!toolViable) r.why.push(F.f10 < 3 ? 'Gli strumenti AI si applicano poco (F10 < 3).' : 'Potenziamento effettivo sotto 50: gli strumenti non verrebbero adottati abbastanza.');

  // 7. Scelta ('agent' come nell'originale: diventa autonomo o human in the loop al passo 8)
  let outcome: OutcomeId | 'agent';
  let timing: ScoreResult['timing'] = null;
  if (agentViable && toolViable) {
    if (F.f5 >= 4) { outcome = 'agent'; r.why.push('Entrambi i percorsi praticabili e il processo è già standard (F5 ≥ 4): direttamente all’agente.'); }
    else { outcome = 'progressive'; r.why.push('Entrambi i percorsi praticabili ma il processo è semi-standard (F5 = 3): strumenti subito, agente quando sarà standardizzato.'); }
  } else if (agentViable) outcome = 'agent';
  else if (toolViable) outcome = 'augment';
  else if (V >= 60) { outcome = 'simplify'; r.why.push(`Valore alto (${V}) ma oggi nessun percorso praticabile: ridisegna il processo per togliere giudizio ed eccezioni, o aspetta la tecnologia. Rivaluta tra sei mesi.`); }
  else outcome = 'leave';

  // 8. Autonomo o con human in the loop
  let chosen: OutcomeId;
  if (outcome === 'agent') {
    const autonomous = !hitlMandatory && F.f5 >= 4 && F.f6 >= 4 && F.f7 >= 4 && F.f8 >= 4;
    chosen = autonomous ? 'autonomous' : 'hitl';
    if (hitlMandatory) r.why.push('F7 = 2: gli errori costano, una persona deve approvare prima che qualcosa esca.');
    else if (!autonomous) r.why.push('Human in the loop: almeno uno tra F5, F6, F7, F8 è sotto 4.');
    else r.why.push('F5, F6, F7, F8 tutti ≥ 4: l’agente può lavorare dall’inizio alla fine.');
  } else chosen = outcome;

  // 9. Verifica del rientro dell'investimento
  if ((chosen === 'hitl' || chosen === 'autonomous') && payback != null) {
    const src = euro != null ? 'dal tuo calcolatore' : 'stimato dal livello di F1';
    if (payback > 12) {
      if (RV >= 60) {
        r.flags.push(`Il rientro sui soli risparmi è di ${payback} mesi (${src}), sopra la soglia di 12 mesi. L’agente resta perché il potenziale di ricavo è ${RV}/100, ma il business case poggia sui ricavi: validalo con dati prima di partire.`);
      } else {
        const down: OutcomeId = toolViable ? 'progressive' : EA >= 40 ? 'augment' : 'leave';
        r.flags.push(`Il rientro sui soli risparmi è di ${payback} mesi (${src}), sopra 12, e il potenziale di ricavo è solo ${RV}/100. Declassato da agente a ${lower(down)}.`);
        if (down === 'leave') r.flags.push('Neanche gli strumenti sono un’opzione forte: lascia com’è finché volumi o ricavi non lo giustificano.');
        chosen = down;
      }
    } else {
      r.why.push(`Rientro in ${payback} mesi sui soli risparmi (${src}): entro la soglia di 12 mesi.`);
    }
  }

  // 10. Tempistica (un "simplify" arrivato dal passo 7 resta senza tempistica, come nell'originale)
  if (chosen === 'autonomous' || chosen === 'hitl') timing = FE >= 70 && V >= 50 ? 'now' : 'next';
  else if (chosen === 'augment' || chosen === 'progressive') timing = 'now';
  r.outcome = chosen; r.timing = timing;
  return finish(r);
}

function finish(r: ScoreResult): ScoreResult {
  const g = OUTCOMES[r.outcome].group;
  r.ease = g === 'augment' ? r.effAug : g === 'progressive' ? Math.round(((r.feas as number) + (r.effAug as number)) / 2) : r.feas;
  r.priority = r.value != null && r.ease != null ? Math.round(0.6 * r.value + 0.4 * r.ease) : null;
  return r;
}
