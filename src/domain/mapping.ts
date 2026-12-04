// Controlli sulla scheda di mappatura. Stessi campi del Word: qui si rendono difficili gli errori
// visti nelle schede compilate in aula (senza nome o data, passi a metà, senza strumenti, obiettivo al posto dell'as-is).

import type { Mapping, Step } from './types';

export const MIN_STEPS = 2;
export const MIN_DESCRIPTION_CHARS = 30;
export const DEFAULT_STEP_ROWS = 4;

export interface MappingIssue {
  readonly field: string;
  readonly message: string;
}

export interface MappingCheck {
  readonly ok: boolean;
  readonly errors: readonly MappingIssue[];
  readonly warnings: readonly MappingIssue[];
}

// Parole tipiche di chi descrive come vorrebbe il processo invece di com'è oggi.
const TO_BE_PATTERN = /\b(automatizz\w*|automazion\w*|intelligenza artificiale|agent[ei]|chatbot|vorremmo|vorrei|si potrebbe|dovrebbe|in futuro)\b|\b(AI|IA)\b/i;

const isBlank = (s: string): boolean => s.trim() === '';

export function emptyStep(): Step {
  return { who: '', activity: '', tools: '' };
}

export function emptyMapping(area: string, compiledBy: string, today: string): Mapping {
  return {
    area, compiledBy, date: today, name: '', description: '',
    steps: Array.from({ length: DEFAULT_STEP_ROWS }, emptyStep),
  };
}

/** Passi in cui almeno un campo è compilato (le righe vuote della tabella si ignorano). */
export function filledSteps(steps: readonly Step[]): Step[] {
  return steps.filter((s) => !isBlank(s.who) || !isBlank(s.activity) || !isBlank(s.tools));
}

function stepIssues(steps: readonly Step[]): MappingIssue[] {
  const issues: MappingIssue[] = [];
  steps.forEach((s, i) => {
    const touched = !isBlank(s.who) || !isBlank(s.activity) || !isBlank(s.tools);
    if (!touched) return;
    const missing = [isBlank(s.who) && 'chi', isBlank(s.activity) && 'attività', isBlank(s.tools) && 'strumenti'].filter(Boolean);
    if (missing.length) issues.push({ field: `step-${i + 1}`, message: `Passo ${i + 1}: manca ${missing.join(', ')}.` });
  });
  return issues;
}

export function validateMapping(m: Mapping): MappingCheck {
  const errors: MappingIssue[] = [];
  const warnings: MappingIssue[] = [];

  if (isBlank(m.area)) errors.push({ field: 'area', message: 'Indica l’area o la funzione.' });
  if (isBlank(m.compiledBy)) errors.push({ field: 'compiledBy', message: 'Indica chi ha compilato la scheda.' });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.date)) errors.push({ field: 'date', message: 'Indica la data.' });
  if (isBlank(m.name)) errors.push({ field: 'name', message: 'Dai un nome al processo.' });
  if (m.description.trim().length < MIN_DESCRIPTION_CHARS) {
    errors.push({ field: 'description', message: `Descrivi il processo e i suoi obiettivi (almeno ${MIN_DESCRIPTION_CHARS} caratteri).` });
  } else if (TO_BE_PATTERN.test(m.description)) {
    warnings.push({ field: 'description', message: 'La descrizione sembra parlare di come vorresti che diventasse il processo. Qui va descritto com’è oggi: chi fa cosa, in che ordine, con quali strumenti. Se il processo usa già l’AI oggi, ignora questo avviso.' });
  }

  errors.push(...stepIssues(m.steps));
  if (filledSteps(m.steps).length < MIN_STEPS) {
    errors.push({ field: 'steps', message: `Elenca almeno ${MIN_STEPS} passi nell’ordine in cui avvengono oggi.` });
  }

  return { ok: errors.length === 0, errors, warnings };
}
