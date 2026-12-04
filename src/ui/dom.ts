// Piccoli aiuti per il DOM, condivisi dalle viste.

export function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export const fmt = (n: number): string => Math.round(n).toLocaleString('it-IT');
export const short = (s: string, n: number): string => (s.length > n ? s.slice(0, n - 1) + '…' : s);
export const todayIso = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const formatDate = (iso: string): string => {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
};

export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Elemento mancante: #${id}`);
  return el as T;
}

let toastTimer: number | undefined;
export function showToast(msg: string): void {
  const el = byId('toast');
  el.textContent = msg;
  el.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('visible'), 3600);
}

export function download(name: string, content: string, type: string): void {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 500);
}

export function readFileText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const rd = new FileReader();
    rd.onload = () => resolve(String(rd.result ?? ''));
    rd.onerror = () => reject(new Error(`Impossibile leggere «${file.name}»`));
    rd.readAsText(file);
  });
}

// Tooltip della matrice (contenuto già passato da esc())
export function bindTooltip(root: HTMLElement): void {
  const tip = byId('tooltip');
  root.addEventListener('mousemove', (ev) => {
    const t = (ev.target as HTMLElement).closest<HTMLElement>('[data-tip]');
    if (!t) { tip.style.display = 'none'; return; }
    tip.innerHTML = t.dataset.tip ?? '';
    tip.style.display = 'block';
    tip.style.left = `${ev.pageX + 12}px`;
    tip.style.top = `${ev.pageY - 10}px`;
  });
  root.addEventListener('mouseleave', () => { tip.style.display = 'none'; });
}

/** Attributi per i campi di testo liberi: niente suggerimenti di Chrome né dei gestori di password (Bitwarden, 1Password, LastPass). */
export const NO_FILL = 'autocomplete="off" data-bwignore="true" data-1p-ignore="true" data-lpignore="true" data-form-type="other"';
