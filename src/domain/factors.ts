// Fattori, famiglie, esiti e costanti del sito di Antonio (ai-assessment-framework).
// Testi tradotti in italiano. Pesi, livelli, soglie e costanti sono identici all'originale:
// il test tests/scoring.parity.test.ts lo verifica contro il codice originale.

import type { FactorId, FamilyId, FreqKey, Level, OutcomeGroup, OutcomeId, RateKey } from './types';

export interface FactorLevel {
  readonly v: Level;
  readonly label: string;
  readonly ex: string;
}

export interface Factor {
  readonly id: FactorId;
  readonly family: FamilyId;
  readonly group?: string;
  readonly name: string;
  readonly weight: number;
  readonly desc: string;
  readonly scale?: string;
  readonly levels: readonly FactorLevel[];
}

const lv = (v: Level, label: string, ex: string): FactorLevel => ({ v, label, ex });

export const FACTORS: readonly Factor[] = [
  // FAMIGLIA 1: IMPATTO ECONOMICO
  { id: 'f1', family: 'value', group: 'Costo', name: 'F1. Costo risparmiato', weight: 1,
    desc: 'Quanto costa oggi questa attività? Persone × tempo per volta × frequenza × costo della persona.',
    scale: 'Costo annuo del tempo dedicato',
    levels: [
      lv(1, 'Meno di 5.000 € l’anno', 'Una persona passa un’ora al mese ad aggiornare un file'),
      lv(2, '5.000–15.000 € l’anno', 'Un’amministrativa riconcilia le fatture per quattro ore ogni mese'),
      lv(3, '15.000–50.000 € l’anno', 'Tre commerciali passano un’ora al giorno a trasformare file di stock in offerte'),
      lv(4, '50.000–150.000 € l’anno', 'Un team di sei persone dedica il 40% del tempo a inserimento dati e controlli'),
      lv(5, 'Oltre 150.000 € l’anno', 'Un intero customer service classifica e risponde ai ticket tutto il giorno'),
    ] },
  { id: 'f2', family: 'value', group: 'Ricavi', name: 'F2. Velocità verso il cliente', weight: 1,
    desc: 'Se avvenisse in minuti invece che in giorni, vinceresti più trattative o terresti più clienti?',
    levels: [
      lv(1, 'La velocità non cambia nulla', 'Un report interno mensile: nessuno lo sta aspettando'),
      lv(2, 'Più comodo, non più ricavi', 'Pratiche di onboarding dei nuovi assunti più rapide'),
      lv(3, 'Qualche trattativa si perde per lentezza', 'Preventivi che richiedono tre giorni: alcuni vanno a concorrenti più rapidi'),
      lv(4, 'La velocità è un fattore di successo noto', 'Rispondere a un lead entro l’ora alza visibilmente la conversione'),
      lv(5, 'La velocità decide la vendita', 'Stock in saldo: chi manda per primo l’offerta vende il lotto'),
    ] },
  { id: 'f3', family: 'value', group: 'Ricavi', name: 'F3. Domanda non servita', weight: 1,
    desc: 'Quanto volume rifiuti, rimandi o devi assumere per gestire, perché manca capacità?',
    levels: [
      lv(1, 'Volumi stabili, nulla rifiutato', 'Paghe: stesso volume ogni mese, sempre puntuali'),
      lv(2, 'Picchi occasionali gestiti con straordinari', 'La chiusura di fine anno richiede qualche sera tardi'),
      lv(3, 'I picchi causano spesso ritardi o ordini persi', 'Lanci di stagione: i file dei fornitori aspettano giorni prima che qualcuno li apra'),
      lv(4, 'Dici spesso di no o assumi per stare al passo', 'Ogni anno di crescita al 30% vuol dire un’assunzione in più in questo team'),
      lv(5, 'Grande domanda lasciata sul tavolo', 'Centinaia di file fornitori mai lavorati, migliaia di clienti dormienti mai contattati'),
    ] },
  { id: 'f4', family: 'value', group: 'Ricavi', name: 'F4. Attività che oggi non fai', weight: 1,
    desc: 'Cosa faresti se non costasse nulla, che oggi non fai perché costa troppo?',
    levels: [
      lv(1, 'Non si farebbe nulla di nuovo', 'L’attività è già fatta per intero e bene'),
      lv(2, 'Piccole aggiunte', 'Report formattati meglio, qualche grafico in più'),
      lv(3, 'Cose utili oggi saltate', 'Follow-up sistematico di ogni preventivo inviato'),
      lv(4, 'Attività di alto valore saltata', 'Ricontattare ogni trimestre tutti i clienti dormienti con un’offerta su misura'),
      lv(5, 'Apre una nuova linea di ricavi', 'Una selezione settimanale personalizzata per ciascuno dei 780 clienti retail'),
    ] },

  // FAMIGLIA 2: AUTOMATIZZABILITÀ
  { id: 'f5', family: 'auto', name: 'F5. Standardizzazione e prevedibilità', weight: 0.20,
    desc: 'Quanto è ripetibile il processo, e quanto è prevedibile quando avviene?',
    levels: [
      lv(1, 'Ogni volta diverso', 'Negoziare con un nuovo fornitore: ogni trattativa è unica'),
      lv(2, 'Simile ma con molte eccezioni', 'Onboarding clienti: stesso schema, mille varianti'),
      lv(3, 'Semi-standard', 'Preparare una presentazione: stessa struttura, contenuti diversi'),
      lv(4, 'Molto standard, poche eccezioni', 'Lavorare ordini d’acquisto con regole fisse'),
      lv(5, 'Identico ogni volta', 'Riconciliazione bancaria mensile: stessi passaggi ogni mese'),
    ] },
  { id: 'f6', family: 'auto', name: 'F6. Giudizio umano richiesto', weight: 0.25,
    desc: 'Quanta creatività, gusto, empatia o relazione richiede? Più alto = meno giudizio necessario.',
    levels: [
      lv(1, 'Essenziale', 'Coaching individuale, una telefonata difficile con un cliente'),
      lv(2, 'Alto', 'Scrivere una proposta commerciale su misura'),
      lv(3, 'Medio', 'Scrivere un post LinkedIn: creatività più dati'),
      lv(4, 'Basso', 'Classificare email in categorie predefinite'),
      lv(5, 'Nessuno', 'Copiare dati da un PDF nell’ERP'),
    ] },
  { id: 'f7', family: 'auto', name: 'F7. Tolleranza all’errore', weight: 0.20,
    desc: 'Quanto possiamo permetterci che l’AI sbagli?',
    levels: [
      lv(1, 'Zero: conseguenze serie', 'Dichiarazioni fiscali, contratti legali, dichiarazioni doganali'),
      lv(2, 'Minima: gli errori costano', 'Fatturazione clienti: un errore vuol dire un reclamo e una nota di credito'),
      lv(3, 'Moderata: errori gestibili', 'Prima bozza di una proposta, rivista prima dell’invio'),
      lv(4, 'Alta: facile correggere', 'Spunti suggeriti per una telefonata'),
      lv(5, 'Molto alta: impatto trascurabile', 'Lead suggeriti da contattare: uno sbagliato si scarta e basta'),
    ] },
  { id: 'f8', family: 'auto', name: 'F8. Vincoli normativi', weight: 0.10,
    desc: 'Ci sono obblighi di legge che richiedono una persona?',
    levels: [
      lv(1, 'Obblighi stringenti', 'Responsabilità legale personale, firme, decisioni ad alto rischio per l’AI Act come le assunzioni'),
      lv(2, 'Vincoli significativi', 'Dati sanitari o altre categorie particolari di dati personali'),
      lv(3, 'Alcuni vincoli gestibili', 'Outreach di marketing: valgono le regole sul consenso, la ricerca è libera'),
      lv(4, 'Vincoli minimi', 'Comunicazioni interne: solo policy aziendale'),
      lv(5, 'Nessun vincolo', 'Ricerca su fonti pubbliche'),
    ] },
  { id: 'f9', family: 'auto', name: 'F9. Fattibilità tecnica', weight: 0.25,
    desc: 'Quanto è facile tecnicamente? Dati, sistemi, API.',
    levels: [
      lv(1, 'Molto complessa', 'Sistemi legacy senza API, dati su carta, nessun accesso'),
      lv(2, 'Difficile', 'Sistemi chiusi con accesso parziale, scansioni di bassa qualità, più sistemi da collegare'),
      lv(3, 'Media', 'Documenti non strutturati in molti formati, email, ERP con API parziali'),
      lv(4, 'Semplice', 'Dati strutturati e API documentate, uno o due sistemi'),
      lv(5, 'Molto semplice', 'Sincronizzare due strumenti SaaS con API REST standard'),
    ] },

  // FAMIGLIA 3: POTENZIAMENTO CON AI
  { id: 'f10', family: 'aug', name: 'F10. Applicabilità degli strumenti AI', weight: 0.60,
    desc: 'Quanto possono aiutare chi fa questa attività gli strumenti AI che esistono già (Claude, Gemini, ChatGPT, Copilot)?',
    levels: [
      lv(1, 'Nessuna', 'Lavoro fisico in magazzino'),
      lv(2, 'Minima', 'Gestire relazioni, mediare conflitti'),
      lv(3, 'Parziale', 'Rivedere contratti: l’AI aiuta, la competenza decide'),
      lv(4, 'Significativa', 'Preparare una presentazione: l’AI fa la bozza, struttura, impagina'),
      lv(5, 'Alta', 'Ricerca e sintesi, stesura di report, analisi dati'),
    ] },
  { id: 'f11', family: 'aug', name: 'F11. Impatto sulla qualità del risultato', weight: 0.40,
    desc: 'Fatto con l’AI, il risultato migliora o peggiora?',
    levels: [
      lv(1, 'Peggiora', 'Una email a un cliente VIP: l’AI la rende generica e fredda'),
      lv(2, 'Rischia di peggiorare', 'Testi di brand: perdono autenticità'),
      lv(3, 'Stessa qualità, più veloce', 'Un report dati: stesso contenuto, meno tempo'),
      lv(4, 'Migliora', 'Ricerca sui concorrenti: più fonti, struttura migliore'),
      lv(5, 'Migliora molto', 'Analisi di mercato: l’AI incrocia più dati di quanto possa fare una persona'),
    ] },

  // FAMIGLIA 4: PRONTEZZA ORGANIZZATIVA
  { id: 'f12', family: 'ready', name: 'F12. Uso attuale dell’AI', weight: 0.40,
    desc: 'Le persone che fanno questa attività usano già l’AI per farla?',
    levels: [
      lv(1, 'Nessuno', 'Nessuno nel team ha provato un assistente AI'),
      lv(2, 'Sperimentale', 'Qualcuno lo prova ogni tanto, senza metodo'),
      lv(3, 'Parziale', 'Alcuni lo usano regolarmente per email e bozze'),
      lv(4, 'Diffuso', 'La maggior parte lo usa per ricerche e prime bozze'),
      lv(5, 'Integrato nel lavoro', 'L’AI è un passaggio standard del processo di tutti'),
    ] },
  { id: 'f13', family: 'ready', name: 'F13. Atteggiamento verso l’AI', weight: 0.60,
    desc: 'Come vivono l’AI nel proprio lavoro le persone che fanno questa attività?',
    levels: [
      lv(1, 'Forte resistenza', '«L’AI ci toglierà il lavoro»: paura e rifiuto attivo'),
      lv(2, 'Scetticismo', '«Dubito che funzioni per il mio lavoro»: poco interesse'),
      lv(3, 'Neutrale', '«Potrebbe servire, ora non ho tempo di impararla»'),
      lv(4, 'Positivo', '«Sono curioso, vorrei usarla meglio»'),
      lv(5, 'Entusiasta', '«Datemi gli strumenti, voglio automatizzare tutto»'),
    ] },
];

export interface Family {
  readonly name: string;
  readonly subtitle: string;
  readonly color: string;
}

export const FAMILIES: Readonly<Record<FamilyId, Family>> = {
  value: { name: 'Impatto economico', subtitle: 'Quanto ti costa oggi l’attività, e quanto potrebbe farti guadagnare.', color: 'var(--c-value)' },
  auto: { name: 'Automatizzabilità', subtitle: 'Può farla un agente AI?', color: 'var(--c-auto)' },
  aug: { name: 'Potenziamento con AI', subtitle: 'Le persone possono farla meglio con strumenti AI?', color: 'var(--c-aug)' },
  ready: { name: 'Prontezza organizzativa', subtitle: 'Le persone sono pronte al cambiamento?', color: 'var(--c-ready)' },
};
export const FAMILY_ORDER: readonly FamilyId[] = ['value', 'auto', 'aug', 'ready'];

export interface Outcome {
  readonly title: string;
  readonly group: OutcomeGroup;
  readonly desc: string;
}

export const OUTCOMES: Readonly<Record<OutcomeId, Outcome>> = {
  pending: { title: 'Completa la valutazione', group: 'pending', desc: 'Dai un punteggio a tutti i 13 fattori per avere una raccomandazione.' },
  leave: { title: 'Lascia com’è', group: 'other', desc: 'Il valore in gioco è troppo basso, oppure nessun percorso AI è praticabile. Per ora non fare nulla qui e investi lo sforzo altrove.' },
  simplify: { title: 'Prima semplifica', group: 'other', desc: 'L’attività conta, ma il processo è troppo caotico per essere automatizzato. Standardizzalo, togli le eccezioni che puoi, poi rivaluta.' },
  script: { title: 'Automazione classica', group: 'script', desc: 'Identico ogni volta, nessun giudizio, sistemi accessibili. Uno script o un’integrazione lo fa a meno e in modo più affidabile di qualsiasi AI.' },
  augment: { title: 'Potenzia con strumenti AI', group: 'augment', desc: 'L’attività resta alle persone, che la fanno meglio e più in fretta con strumenti AI. Forma le persone su Claude, Gemini o strumenti specifici per questo compito.' },
  progressive: { title: 'Percorso progressivo', group: 'progressive', desc: 'Entrambi i percorsi sono praticabili. Potenzia subito le persone e costruisci l’agente quando il processo si sarà standardizzato con l’uso.' },
  hitl: { title: 'Agente con human in the loop', group: 'agent', desc: 'Costruisci un agente che fa il lavoro e lo passa a una persona per revisione o approvazione prima che qualcosa esca.' },
  autonomous: { title: 'Agente autonomo', group: 'agent', desc: 'Standardizzato, tollerante agli errori, senza vincoli normativi e tecnicamente accessibile. Costruisci un agente che lavora dall’inizio alla fine, con monitoraggio.' },
};

/** Ordine degli esiti come nel sito originale (usato per ordinare la tabella). */
export const OUTCOME_ORDER: readonly OutcomeId[] = ['pending', 'leave', 'simplify', 'script', 'augment', 'progressive', 'hitl', 'autonomous'];

export const TIMING_LABEL: Readonly<Record<'now' | 'next', string>> = { now: 'subito', next: 'dopo' };

export const GROUP_COLOR: Readonly<Record<OutcomeGroup, string>> = {
  agent: 'var(--o-agent)', augment: 'var(--o-augment)', progressive: 'var(--o-progressive)',
  script: 'var(--o-script)', other: 'var(--o-simplify)', pending: 'var(--o-leave)',
};
export const GROUP_HEX: Readonly<Record<OutcomeGroup, string>> = {
  // Colori del brand lontani fra loro: indaco, blu notte, azzurro, giallo, grigio
  agent: '#2C1AE2', progressive: '#0A1628', augment: '#6C8BFF', script: '#FFEB5F', other: '#8896A6', pending: '#C2D0FA',
};

// Ancore Yellow Tech (invariate)
export const RATES: Readonly<Record<RateKey, number>> = { junior: 25, mid: 35, senior: 50, manager: 70, director: 100 };
export const RATE_LABELS: Readonly<Record<RateKey, string>> = {
  junior: 'Junior (25 €/h)', mid: 'Middle (35 €/h)', senior: 'Senior (50 €/h)', manager: 'Manager (70 €/h)', director: 'Direttore / C-level (100 €/h)',
};
export const FREQ: Readonly<Record<Exclude<FreqKey, 'custom'>, number>> = { daily: 230, weekly: 46, monthly: 11, quarterly: 4, yearly: 1 };
export const FREQ_LABELS: Readonly<Record<Exclude<FreqKey, 'custom'>, string>> = {
  daily: 'Ogni giorno', weekly: 'Ogni settimana', monthly: 'Ogni mese', quarterly: 'Ogni trimestre', yearly: 'Ogni anno',
};
export const BUILD_BY_F9: Readonly<Record<Level, number>> = { 1: 90000, 2: 50000, 3: 30000, 4: 18000, 5: 10000 };
export const F1_MIDPOINT: Readonly<Record<Level, number>> = { 1: 3000, 2: 10000, 3: 30000, 4: 90000, 5: 200000 };

export function factorById(id: FactorId): Factor {
  const f = FACTORS.find((x) => x.id === id);
  if (!f) throw new Error(`Fattore sconosciuto: ${id}`);
  return f;
}
