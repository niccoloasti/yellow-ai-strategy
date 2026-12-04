# AI Strategy — Yellow Tech

Una pagina sola per l'esercizio della formazione AI Leadership: unisce la scheda di mappatura (Word) e il sito di valutazione di Antonio, con gli stessi campi, gli stessi 13 fattori e la stessa matrice.

- **Compila** (`#/`): chi compila (da solo o in gruppo), una scheda di mappatura as-is per ogni processo, i 13 fattori sullo stesso processo, raccomandazione con motivi e matrice. Alla fine si scarica un file JSON da mandare per mail.
- **Facilitatore** (`#/facilitatore`): si caricano tutti i file ricevuti (anche gli export JSON e i link o codici `#s=` del vecchio sito) e si vede la matrice di gruppo, con tabella, dettaglio ed export CSV o JSON.

Nessun server, niente account: tutto resta nel browser (localStorage come comodità). I file importati sono trattati come non affidabili e ricostruiti campo per campo.

## Riservatezza

La pagina è pubblica. **I file del cliente restano su Drive**: i loro dati si usano solo per provarla nel browser, mai dentro il codice, i test o gli esempi. I test usano solo dati inventati.

## Comandi

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest: compreso il test di parità con il sito di Antonio
npm run build      # typecheck + build in dist/
```

## Pubblicazione

`vite.config.ts` usa `base: './'`, quindi `dist/` funziona in qualsiasi sottocartella.

La pagina è online su **https://niccoloasti.github.io/yellow-ai-strategy/**, pubblicata dal ramo `gh-pages`.

Per pubblicare una nuova versione: fai commit e push di `main`, poi lancia

```bash
npm run deploy
```

Lo script (`scripts/deploy-pages.sh`) esegue i test, costruisce `dist/` e lo carica sul ramo `gh-pages` (con `.nojekyll`). GitHub aggiorna la pagina in un paio di minuti.

In alternativa funziona anche su Vercel (framework Vite, build `npm run build`, output `dist`) o su qualunque hosting statico.

## Struttura

```
src/domain/   logica pura, senza DOM (portabile nella piattaforma interna)
  types.ts      tipi: Process, Mapping, Step, Factors, Compiler, ScoreResult
  factors.ts    13 fattori, famiglie ed esiti (testi in italiano, pesi invariati)
  scoring.ts    calcolo della raccomandazione, porta fedele del sito di Antonio
  mapping.ts    controlli della scheda (nome, data, passi completi, descrizione as-is)
  workspace.ts  aggiornamenti immutabili dello stato del partecipante
  io.ts         file da mandare per mail, import del vecchio sito, unione senza duplicati
  csv.ts        export CSV (con protezione dalle formule)
src/ui/       viste in TypeScript senza framework
src/styles/   base.css = grafica Yellow Tech (brand book, come gli handout) con i nomi di classe del sito di Antonio; app.css = classi nuove
src/assets/   loghi Yellow Tech in SVG (fondo scuro e fondo chiaro)
tests/        test di dominio; fixtures/anto-scoring.js = codice originale per la parità
```

## Formato del file

```json
{ "format": "yt-ai-strategy", "version": 1, "exportedAt": "…",
  "compiler": { "mode": "singolo|gruppo", "names": ["…"], "function": "…" },
  "processes": [{ "id": "p_…", "mapping": { "area", "compiledBy", "date", "name", "description", "steps": [{ "who", "activity", "tools" }] },
                  "factors": { "f1": 1-5, … }, "calc": { … }, "updatedAt": "…" }] }
```

## Verso la piattaforma interna

`src/domain` non dipende dal browser: si può riusare così com'è in un backend o in un'altra interfaccia. Le viste si montano su un elemento (`mountParticipant(el)`, `mountFacilitator(el)`). Il file JSON è già il contratto dati: un archivio online potrà salvare gli stessi oggetti `Process`.
