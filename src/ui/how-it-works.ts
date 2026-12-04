// Pannello «Come funziona»: il metodo (Map, Assess, Re-Engineer) e le regole del sito di Antonio, in italiano.

export function howItWorksHtml(): string {
  return `
<details class="panel how">
  <summary class="panel-toggle">Come funziona</summary>
  <div class="panel-content open">
    <h3>Il metodo in tre fasi</h3>
    <ol>
      <li><strong>Mappa.</strong> Descrivi ogni processo com’è oggi: chi lo fa, cosa fa, in che ordine, con quali strumenti.</li>
      <li><strong>Valuta.</strong> Dai un punteggio da 1 a 5 a 13 fattori in quattro famiglie: impatto economico, automatizzabilità, potenziamento con AI, prontezza organizzativa.</li>
      <li><strong>Ridisegna.</strong> Per ogni processo decidi cosa tenere, cosa togliere e cosa affidare all’AI. Se ne parla in aula partendo dalla raccomandazione.</li>
    </ol>

    <h3>Come si usa</h3>
    <ol>
      <li>Scrivi una volta sola chi compila: da solo, oppure il gruppo (una compilazione per gruppo).</li>
      <li>Per ogni processo compila la scheda di mappatura. La valutazione si apre quando la scheda è completa.</li>
      <li>Valuta i 13 fattori sullo stesso processo. Sotto F1 c’è il calcolatore se conosci persone, ore e frequenza.</li>
      <li>Leggi la raccomandazione e i motivi. Se non sei d’accordo, è il momento di discuterne.</li>
      <li>Alla fine scarica il file e mandalo per mail al facilitatore.</li>
    </ol>

    <h3>Gli esiti possibili</h3>
    <div class="rec-legend">
      <div class="rec-legend-item"><div class="rec-dot" style="background:var(--o-leave)"></div><div><strong>Lascia com’è</strong> — il valore in gioco oggi non giustifica un intervento.</div></div>
      <div class="rec-legend-item"><div class="rec-dot" style="background:var(--o-simplify)"></div><div><strong>Prima semplifica</strong> — l’attività vale molto ma il processo è troppo caotico. Standardizzalo, poi rivaluta.</div></div>
      <div class="rec-legend-item"><div class="rec-dot" style="background:var(--o-script)"></div><div><strong>Automazione classica</strong> — identica ogni volta, senza giudizio, sistemi con API: uno script costa meno ed è più affidabile dell’AI.</div></div>
      <div class="rec-legend-item"><div class="rec-dot" style="background:var(--o-augment)"></div><div><strong>Potenzia con strumenti AI</strong> — le stesse persone, con strumenti AI e formazione, la fanno meglio e più in fretta.</div></div>
      <div class="rec-legend-item"><div class="rec-dot" style="background:var(--o-progressive)"></div><div><strong>Percorso progressivo</strong> — potenzia subito; costruisci l’agente quando il processo è standardizzato.</div></div>
      <div class="rec-legend-item"><div class="rec-dot" style="background:var(--o-agent)"></div><div><strong>Agente con human in the loop</strong> — un agente fa il lavoro, una persona rivede o approva prima che qualcosa esca.</div></div>
      <div class="rec-legend-item"><div class="rec-dot" style="background:var(--o-agent)"></div><div><strong>Agente autonomo</strong> — standardizzato, tollerante agli errori, senza vincoli normativi: l’agente lavora dall’inizio alla fine.</div></div>
    </div>

    <h3>I quattro punteggi (0–100)</h3>
    <div class="scores-legend">
      <div class="score-legend-item" style="border-color:var(--c-value)"><strong>Valore</strong> — metà costo risparmiato (F1), metà potenziale di ricavo (F2–F4).</div>
      <div class="score-legend-item" style="border-color:var(--c-auto)"><strong>Fattibilità dell’agente</strong> — F5–F9. Il fattore più debole abbassa il punteggio: gli agenti cedono sull’anello più debole.</div>
      <div class="score-legend-item" style="border-color:var(--c-aug)"><strong>Potenziamento</strong> — quanto aiutano gli strumenti AI e se la qualità migliora (F10–F11), corretto dalla prontezza.</div>
      <div class="score-legend-item" style="border-color:var(--c-ready)"><strong>Prontezza</strong> — uso attuale e atteggiamento verso l’AI (F12–F13). Una prontezza bassa riduce il potenziamento effettivo e spinge verso gli agenti.</div>
    </div>

    <h3>Come si calcola la raccomandazione</h3>
    <ol>
      <li><strong>Nessuna AI necessaria.</strong> F5 = 5, F6 = 5, F9 ≥ 4 (e un costo, F1 ≥ 2) → <em>Automazione classica</em>.</li>
      <li><strong>Valore.</strong> Costo risparmiato = F1. Potenziale di ricavo = media di F2–F4 con la leva più forte contata due volte. Valore = 50% costo + 50% ricavo. Se Valore &lt; 25 → <em>Lascia com’è</em>.</li>
      <li><strong>Vincoli bloccanti.</strong> F8 = 1 o F7 = 1 → niente agente, al massimo potenziamento. F7 = 2 → human in the loop obbligatorio.</li>
      <li><strong>Troppo caotico.</strong> F5 ≤ 2 con poco giudizio (F6 ≥ 4) e Valore ≥ 40 → <em>Prima semplifica</em>.</li>
      <li><strong>Fattibilità dell’agente</strong> = 65% media pesata di F5–F9 + 35% fattore più debole. Agente praticabile se ≥ 55, F6 ≥ 3 e F9 ≥ 2.</li>
      <li><strong>Potenziamento</strong> = F10 (60%) + F11 (40%), moltiplicato per un fattore di prontezza tra 0,4 e 1,0. Strumenti praticabili se ≥ 50.</li>
      <li><strong>Scelta.</strong> Entrambi praticabili e F5 ≥ 4 → agente. Entrambi e F5 = 3 → <em>Percorso progressivo</em>. Solo agente → agente. Solo strumenti → <em>Potenzia</em>. Nessuno → <em>Lascia com’è</em>, o <em>Prima semplifica</em> se Valore ≥ 60.</li>
      <li><strong>Autonomo o human in the loop.</strong> Autonomo solo se F5, F6, F7 e F8 sono tutti ≥ 4.</li>
      <li><strong>Rientro dell’investimento</strong> (solo agenti). Costo indicativo del primo anno da F9 e F5 (da circa 10.000 € per un agente semplice a circa 90.000 € con sistemi legacy, più 20% di manutenzione). Se il rientro sui soli risparmi supera 12 mesi e il potenziale di ricavo è sotto 60, l’agente scende a percorso progressivo o potenziamento.</li>
      <li><strong>Tempistica.</strong> Subito = fattibile e di valore oggi. Dopo = da fare dopo la prima ondata.</li>
    </ol>
  </div>
</details>`;
}
