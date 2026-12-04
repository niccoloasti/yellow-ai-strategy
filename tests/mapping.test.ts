// Controlli della scheda di mappatura: rendono difficili gli errori visti nelle schede Word compilate in aula.
// Dati inventati.
import { describe, expect, it } from 'vitest';
import { filledSteps, validateMapping } from '../src/domain/mapping';
import type { Mapping } from '../src/domain/types';

const good: Mapping = {
  area: 'Amministrazione',
  compiledBy: 'Laura Bianchi',
  date: '2026-12-04',
  name: 'Registrazione fatture passive',
  description: 'Le fatture arrivano via PEC, vengono controllate contro l’ordine e registrate nel gestionale entro fine mese.',
  steps: [
    { who: 'Segreteria', activity: 'Scarica le fatture dalla PEC', tools: 'PEC, cartella condivisa' },
    { who: 'Contabilità', activity: 'Confronta fattura e ordine', tools: 'Gestionale' },
    { who: '', activity: '', tools: '' },
  ],
};

const codes = (m: Mapping, kind: 'errors' | 'warnings'): string[] => validateMapping(m)[kind].map((i) => i.field);

describe('validateMapping', () => {
  it('accetta una scheda completa e ignora le righe vuote', () => {
    const v = validateMapping(good);
    expect(v.ok).toBe(true);
    expect(v.errors).toEqual([]);
    expect(filledSteps(good.steps)).toHaveLength(2);
  });

  it('segnala nome e data mancanti (schede senza nome né data)', () => {
    expect(codes({ ...good, compiledBy: ' ', date: '' }, 'errors')).toEqual(expect.arrayContaining(['compiledBy', 'date']));
  });

  it('segnala un passo compilato a metà indicando cosa manca', () => {
    const m = { ...good, steps: [good.steps[0]!, { who: 'Contabilità', activity: '', tools: '' }] };
    const err = validateMapping(m).errors.find((e) => e.field === 'step-2');
    expect(err?.message).toContain('attività');
    expect(err?.message).toContain('strumenti');
  });

  it('segnala i passi senza strumenti', () => {
    const m = { ...good, steps: good.steps.map((s) => ({ ...s, tools: '' })) };
    expect(codes(m, 'errors')).toEqual(expect.arrayContaining(['step-1', 'step-2']));
  });

  it('chiede almeno due passi', () => {
    expect(codes({ ...good, steps: [good.steps[0]!] }, 'errors')).toContain('steps');
  });

  it('avvisa quando la descrizione parla dell’obiettivo e non del processo di oggi', () => {
    const m = { ...good, description: 'Automatizzare la raccolta degli ordini con un agente AI per ridurre i tempi.' };
    const v = validateMapping(m);
    expect(v.ok).toBe(true); // è un avviso, non un blocco
    expect(v.warnings.map((w) => w.field)).toContain('description');
  });

  it('non avvisa per una descrizione as-is', () => {
    expect(codes(good, 'warnings')).toEqual([]);
  });

  it('rifiuta una descrizione troppo corta', () => {
    expect(codes({ ...good, description: 'Fatture.' }, 'errors')).toContain('description');
  });
});
