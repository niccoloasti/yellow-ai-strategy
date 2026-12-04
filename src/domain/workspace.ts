// Aggiornamenti dello stato del partecipante. Funzioni pure: ricevono uno stato e ne restituiscono uno nuovo.

import { generateId } from './io';
import { emptyMapping, emptyStep } from './mapping';
import { EMPTY_CALC, type Calc, type Compiler, type FactorId, type Level, type Mapping, type Process, type Step, type Workspace } from './types';

export const EMPTY_WORKSPACE: Workspace = { compiler: { mode: 'singolo', names: [''], function: '' }, processes: [] };

export function compiledByDefault(c: Compiler): string {
  return c.names.map((n) => n.trim()).filter(Boolean).join(', ');
}

export function setCompiler(ws: Workspace, patch: Partial<Compiler>): Workspace {
  const compiler = { ...ws.compiler, ...patch };
  const names = compiler.mode === 'singolo' ? compiler.names.slice(0, 1) : compiler.names;
  return { ...ws, compiler: { ...compiler, names: names.length ? names : [''] } };
}

export function addProcess(ws: Workspace, today: string, now: Date): { ws: Workspace; id: string } {
  const id = generateId();
  const p: Process = {
    id,
    mapping: emptyMapping(ws.compiler.function, compiledByDefault(ws.compiler), today),
    factors: {},
    calc: EMPTY_CALC,
    updatedAt: now.toISOString(),
  };
  return { ws: { ...ws, processes: [...ws.processes, p] }, id };
}

function updateProcess(ws: Workspace, id: string, fn: (p: Process) => Process): Workspace {
  return { ...ws, processes: ws.processes.map((p) => (p.id === id ? { ...fn(p), updatedAt: new Date().toISOString() } : p)) };
}

export function removeProcess(ws: Workspace, id: string): Workspace {
  return { ...ws, processes: ws.processes.filter((p) => p.id !== id) };
}

export function updateMapping(ws: Workspace, id: string, patch: Partial<Omit<Mapping, 'steps'>>): Workspace {
  return updateProcess(ws, id, (p) => ({ ...p, mapping: { ...p.mapping, ...patch } }));
}

export function updateStep(ws: Workspace, id: string, index: number, patch: Partial<Step>): Workspace {
  return updateProcess(ws, id, (p) => ({
    ...p, mapping: { ...p.mapping, steps: p.mapping.steps.map((s, i) => (i === index ? { ...s, ...patch } : s)) },
  }));
}

export function addStep(ws: Workspace, id: string): Workspace {
  return updateProcess(ws, id, (p) => ({ ...p, mapping: { ...p.mapping, steps: [...p.mapping.steps, emptyStep()] } }));
}

export function removeStep(ws: Workspace, id: string, index: number): Workspace {
  return updateProcess(ws, id, (p) => ({ ...p, mapping: { ...p.mapping, steps: p.mapping.steps.filter((_, i) => i !== index) } }));
}

export function moveStep(ws: Workspace, id: string, index: number, delta: -1 | 1): Workspace {
  return updateProcess(ws, id, (p) => {
    const steps = [...p.mapping.steps];
    const j = index + delta;
    if (j < 0 || j >= steps.length) return p;
    [steps[index], steps[j]] = [steps[j]!, steps[index]!];
    return { ...p, mapping: { ...p.mapping, steps } };
  });
}

export function setFactor(ws: Workspace, id: string, factor: FactorId, level: Level): Workspace {
  return updateProcess(ws, id, (p) => ({ ...p, factors: { ...p.factors, [factor]: level } }));
}

export function setCalc(ws: Workspace, id: string, calc: Calc): Workspace {
  return updateProcess(ws, id, (p) => ({ ...p, calc }));
}

/** Sostituisce o aggiunge processi letti da un file salvato in precedenza dallo stesso partecipante. */
export function restoreFromFile(ws: Workspace, compiler: Compiler, processes: readonly Process[]): Workspace {
  const byId = new Map(ws.processes.map((p) => [p.id, p] as const));
  for (const p of processes) byId.set(p.id, p);
  const hasCompiler = compiledByDefault(ws.compiler) !== '';
  return { compiler: hasCompiler ? ws.compiler : compiler, processes: [...byId.values()] };
}
