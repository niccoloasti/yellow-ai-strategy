// Stato del partecipante: aggiornamenti immutabili e precompilazione della scheda. Dati inventati.
import { describe, expect, it } from 'vitest';
import { buildExport, readOwnFile } from '../src/domain/io';
import { addProcess, addStep, EMPTY_WORKSPACE, moveStep, removeStep, restoreFromFile, setCompiler, setFactor, updateStep } from '../src/domain/workspace';

const base = setCompiler(EMPTY_WORKSPACE, { mode: 'gruppo', names: ['Anna', 'Luca'], function: 'Acquisti' });

describe('workspace', () => {
  it('precompila area e «compilato da» con chi compila e la data di oggi', () => {
    const { ws, id } = addProcess(base, '2026-12-04', new Date());
    const p = ws.processes.find((x) => x.id === id)!;
    expect(p.mapping.area).toBe('Acquisti');
    expect(p.mapping.compiledBy).toBe('Anna, Luca');
    expect(p.mapping.date).toBe('2026-12-04');
  });

  it('tiene un solo nome quando si passa a «da solo»', () => {
    expect(setCompiler(base, { mode: 'singolo' }).compiler.names).toEqual(['Anna']);
  });

  it('non modifica lo stato di partenza', () => {
    const { ws, id } = addProcess(base, '2026-12-04', new Date());
    const next = setFactor(ws, id, 'f5', 4);
    expect(ws.processes[0]!.factors).toEqual({});
    expect(next.processes[0]!.factors).toEqual({ f5: 4 });
  });

  it('aggiunge, sposta e toglie passi', () => {
    const { ws, id } = addProcess(base, '2026-12-04', new Date());
    let w = updateStep(ws, id, 0, { who: 'A' });
    w = updateStep(w, id, 1, { who: 'B' });
    w = moveStep(w, id, 1, -1);
    expect(w.processes[0]!.mapping.steps.slice(0, 2).map((s) => s.who)).toEqual(['B', 'A']);
    expect(moveStep(w, id, 0, -1).processes[0]!.mapping.steps[0]!.who).toBe('B');
    const n = w.processes[0]!.mapping.steps.length;
    expect(addStep(w, id).processes[0]!.mapping.steps).toHaveLength(n + 1);
    expect(removeStep(w, id, 0).processes[0]!.mapping.steps[0]!.who).toBe('A');
  });

  it('riapre il proprio file senza duplicare i processi', () => {
    const { ws } = addProcess(base, '2026-12-04', new Date());
    const file = readOwnFile(JSON.stringify(buildExport(ws, new Date())), 'mio.json');
    const restored = restoreFromFile(EMPTY_WORKSPACE, file.compiler, file.processes);
    expect(restored.compiler.names).toEqual(['Anna', 'Luca']);
    expect(restoreFromFile(restored, file.compiler, file.processes).processes).toHaveLength(1);
  });
});
