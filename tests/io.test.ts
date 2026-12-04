// Esportazione del partecipante e caricamento dal facilitatore, compresi i file del vecchio sito. Dati inventati.
import { describe, expect, it } from 'vitest';
import { buildExport, exportFileName, mergeEntries, parseImportText, parseLegacyLines, ImportError } from '../src/domain/io';
import { EMPTY_CALC, type Workspace } from '../src/domain/types';

const ws: Workspace = {
  compiler: { mode: 'gruppo', names: ['Laura Bianchi', 'Marco Verdi'], function: 'Amministrazione' },
  processes: [{
    id: 'p_1',
    mapping: { area: 'Amministrazione', compiledBy: 'Laura Bianchi, Marco Verdi', date: '2026-12-04', name: 'Fatture passive',
      description: 'Le fatture arrivano via PEC e si registrano a mano nel gestionale.',
      steps: [{ who: 'Segreteria', activity: 'Scarica', tools: 'PEC' }, { who: '', activity: '', tools: '' }] },
    factors: { f1: 3, f2: 2, f13: 5 },
    calc: { ...EMPTY_CALC, people: '2' },
    updatedAt: '2026-12-04T10:00:00.000Z',
  }],
};

// Codifica come encode() del sito originale
function legacyCode(arr: object[]): string {
  const bytes = new TextEncoder().encode(JSON.stringify(arr));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

describe('esportazione', () => {
  it('produce un file che il facilitatore rilegge identico, senza righe vuote', () => {
    const file = buildExport(ws, new Date('2026-12-04T12:00:00Z'));
    const { entries } = parseImportText(JSON.stringify(file), 'x.json');
    expect(entries).toHaveLength(1);
    expect(entries[0]!.owner).toBe('Gruppo: Laura Bianchi, Marco Verdi');
    expect(entries[0]!.ownerFunction).toBe('Amministrazione');
    expect(entries[0]!.process.factors).toEqual({ f1: 3, f2: 2, f13: 5 });
    expect(entries[0]!.process.mapping.steps).toHaveLength(1);
    expect(entries[0]!.source).toBe('ai-strategy');
  });

  it('dà al file un nome con funzione e data', () => {
    expect(exportFileName(ws, new Date('2026-12-04T12:00:00Z'))).toBe('ai-strategy-amministrazione-laura-bianchi-2026-12-04.json');
  });
});

describe('caricamento', () => {
  it('rifiuta un file che non è JSON con un messaggio comprensibile', () => {
    expect(() => parseImportText('ciao', 'a.txt')).toThrow(ImportError);
  });

  it('scarta livelli fuori scala invece di fidarsi del file', () => {
    const file = buildExport(ws, new Date());
    const tampered = JSON.parse(JSON.stringify(file));
    tampered.processes[0].factors = { f1: 9, f2: '3', f3: 2 };
    expect(parseImportText(JSON.stringify(tampered), 'x.json').entries[0]!.process.factors).toEqual({ f3: 2 });
  });

  it('legge l’export JSON del vecchio sito di Antonio', () => {
    const legacy = [{ id: 'a_1', name: 'Offerte', function: 'Vendite', process: 'Gestione offerte', notes: 'Da file stock',
      owner: 'Anna', ownerFunction: 'Sales', factors: { f1: 4 }, calc: {}, updatedAt: '2026-09-07T09:00:00Z' }];
    const { entries } = parseImportText(JSON.stringify(legacy), 'ai-assessment.json');
    expect(entries[0]!.source).toBe('legacy');
    expect(entries[0]!.process.mapping.name).toBe('Offerte');
    expect(entries[0]!.process.mapping.area).toBe('Vendite');
    expect(entries[0]!.owner).toBe('Anna');
  });

  it('legge link e codici del vecchio sito, contando le righe illeggibili', () => {
    const code = legacyCode([{ i: 'a_2', n: 'Ticket', f: 'Assistenza', o: 'Paolo', x: { f5: 3 } }]);
    const { entries, bad } = parseLegacyLines(`https://example.org/#s=${code}\n${code}\nnon-valido!!`);
    expect(entries).toHaveLength(2);
    expect(entries[0]!.process.mapping.name).toBe('Ticket');
    expect(bad).toBe(1);
  });
});

describe('unione', () => {
  it('sostituisce lo stesso processo caricato due volte invece di duplicarlo', () => {
    const { entries } = parseImportText(JSON.stringify(buildExport(ws, new Date())), 'x.json');
    const once = mergeEntries([], entries);
    const twice = mergeEntries(once, entries);
    expect(twice).toHaveLength(1);
    expect(once).not.toBe(twice);
  });
});
