// Copia del codice di calcolo originale di Antonio (ai-assessment-framework/index.html, righe 415-728).
// Serve solo al test di parità: non è usato dalla pagina.
const FACTORS = [
    // FAMILY 1: VALUE
    { id: 'f1', family: 'value', group: 'Cost', name: 'F1. Cost saved', weight: 1,
      desc: 'How much does this activity cost today? People × time per occurrence × frequency × cost of the person.',
      scale: 'Yearly cost of the time spent on it',
      levels: [
        { v: 1, label: 'Under €5k a year', ex: 'One person spends an hour a month updating a file' },
        { v: 2, label: '€5k–15k a year', ex: 'One admin reconciles invoices for four hours every month' },
        { v: 3, label: '€15k–50k a year', ex: 'Three sales people spend an hour a day turning stock files into offers' },
        { v: 4, label: '€50k–150k a year', ex: 'A six-person team spends 40% of its time on data entry and checks' },
        { v: 5, label: 'Over €150k a year', ex: 'A whole customer service team classifies and answers tickets all day' }
      ] },
    { id: 'f2', family: 'value', group: 'Revenue', name: 'F2. Speed to customer', weight: 1,
      desc: 'If it happened in minutes instead of days, would you win more deals or keep more customers?',
      levels: [
        { v: 1, label: 'Speed changes nothing', ex: 'An internal monthly report: nobody is waiting for it' },
        { v: 2, label: 'Nicer, not more revenue', ex: 'Faster onboarding paperwork for new hires' },
        { v: 3, label: 'Some deals are lost to slowness', ex: 'Quotes that take three days lose a few to faster competitors' },
        { v: 4, label: 'Speed is a known win factor', ex: 'Answering a lead within the hour visibly raises conversion' },
        { v: 5, label: 'Speed decides the sale', ex: 'Off-price stock: the first to send the offer sells the lot' }
      ] },
    { id: 'f3', family: 'value', group: 'Revenue', name: 'F3. Unmet demand', weight: 1,
      desc: 'How much volume do you turn away, delay or hire for, because you lack capacity?',
      levels: [
        { v: 1, label: 'Volumes stable, nothing turned away', ex: 'Payroll: same volume every month, always on time' },
        { v: 2, label: 'Occasional peaks handled with overtime', ex: 'Year-end closing takes a few late evenings' },
        { v: 3, label: 'Peaks regularly cause delays or lost orders', ex: 'Season launches: supplier files wait days before anyone opens them' },
        { v: 4, label: 'You routinely say no or hire to keep up', ex: 'Every year of 30% growth means another hire in this team' },
        { v: 5, label: 'Large demand left on the table', ex: 'Hundreds of supplier files never processed, thousands of dormant customers never contacted' }
      ] },
    { id: 'f4', family: 'value', group: 'Revenue', name: 'F4. Activities not done today', weight: 1,
      desc: 'What would you do if this cost nothing, that you do not do now because it is too expensive?',
      levels: [
        { v: 1, label: 'Nothing new would be done', ex: 'The activity is already done fully and well' },
        { v: 2, label: 'Minor extras', ex: 'Better formatted reports, a few more charts' },
        { v: 3, label: 'Useful things skipped today', ex: 'Systematic follow-up of every quote sent' },
        { v: 4, label: 'High-value activity skipped', ex: 'Re-contacting every dormant customer each quarter with a tailored offer' },
        { v: 5, label: 'Opens a new revenue line', ex: 'A personalized weekly selection for each of 780 retail clients' }
      ] },

    // FAMILY 2: AGENT FEASIBILITY
    { id: 'f5', family: 'auto', name: 'F5. Standardization and predictability', weight: 0.20,
      desc: 'How repeatable is the process, and how predictably does it happen?',
      levels: [
        { v: 1, label: 'Every time different', ex: 'Negotiating with a new supplier: every deal is unique' },
        { v: 2, label: 'Similar but many exceptions', ex: 'Customer onboarding: same skeleton, a thousand variants' },
        { v: 3, label: 'Semi-standard', ex: 'Preparing a deck: same structure, different content' },
        { v: 4, label: 'Very standard, few exceptions', ex: 'Processing purchase orders with fixed rules' },
        { v: 5, label: 'Identical every time', ex: 'Monthly bank reconciliation: same steps every month' }
      ] },
    { id: 'f6', family: 'auto', name: 'F6. Human judgment required', weight: 0.25,
      desc: 'How much creativity, taste, empathy or relationship does it need? Higher = less judgment needed.',
      levels: [
        { v: 1, label: 'Essential', ex: 'One-to-one coaching, a difficult customer call' },
        { v: 2, label: 'High', ex: 'Writing a bespoke commercial proposal' },
        { v: 3, label: 'Medium', ex: 'Writing a LinkedIn post: creativity plus data' },
        { v: 4, label: 'Low', ex: 'Classifying emails into predefined categories' },
        { v: 5, label: 'None', ex: 'Copying data from a PDF into the ERP' }
      ] },
    { id: 'f7', family: 'auto', name: 'F7. Error tolerance', weight: 0.20,
      desc: 'How much can we afford the AI to get wrong?',
      levels: [
        { v: 1, label: 'Zero: serious consequences', ex: 'Tax filings, legal contracts, customs declarations' },
        { v: 2, label: 'Minimal: errors are costly', ex: 'Customer invoicing: an error means a complaint and a credit note' },
        { v: 3, label: 'Moderate: errors are manageable', ex: 'First draft of a proposal, reviewed before sending' },
        { v: 4, label: 'High: easy to correct', ex: 'Suggested talking points for a call' },
        { v: 5, label: 'Very high: negligible impact', ex: 'Suggested leads to contact: a wrong one is simply discarded' }
      ] },
    { id: 'f8', family: 'auto', name: 'F8. Regulatory constraints', weight: 0.10,
      desc: 'Are there legal obligations that require a human?',
      levels: [
        { v: 1, label: 'Strict obligations', ex: 'Personal legal liability, signatures, AI Act high-risk decisions such as hiring' },
        { v: 2, label: 'Significant constraints', ex: 'Health or other special-category personal data' },
        { v: 3, label: 'Some manageable constraints', ex: 'Marketing outreach: consent rules apply, research is free' },
        { v: 4, label: 'Minimal constraints', ex: 'Internal communications: company policy only' },
        { v: 5, label: 'No constraints', ex: 'Research on public sources' }
      ] },
    { id: 'f9', family: 'auto', name: 'F9. Technical feasibility', weight: 0.25,
      desc: 'How easy is it technically? Data, systems, APIs.',
      levels: [
        { v: 1, label: 'Very complex', ex: 'Legacy systems without APIs, data on paper, no way in' },
        { v: 2, label: 'Hard', ex: 'Closed systems with partial access, poor-quality scans, several systems to stitch together' },
        { v: 3, label: 'Medium', ex: 'Unstructured documents in many formats, emails, ERP with partial APIs' },
        { v: 4, label: 'Simple', ex: 'Structured data and documented APIs, one or two systems' },
        { v: 5, label: 'Very simple', ex: 'Sync two SaaS tools with standard REST APIs' }
      ] },

    // FAMILY 3: AUGMENTATION
    { id: 'f10', family: 'aug', name: 'F10. Applicability of AI tools', weight: 0.60,
      desc: 'How much can existing AI tools (Claude, Gemini, ChatGPT, Copilot) help the person doing it?',
      levels: [
        { v: 1, label: 'None', ex: 'Physical work in the warehouse' },
        { v: 2, label: 'Minimal', ex: 'Managing relationships, mediating conflicts' },
        { v: 3, label: 'Partial', ex: 'Reviewing contracts: AI helps, expertise decides' },
        { v: 4, label: 'Significant', ex: 'Preparing a deck: AI drafts, structures, formats' },
        { v: 5, label: 'High', ex: 'Research and synthesis, report writing, data analysis' }
      ] },
    { id: 'f11', family: 'aug', name: 'F11. Impact on output quality', weight: 0.40,
      desc: 'Done with AI, does the output get better or worse?',
      levels: [
        { v: 1, label: 'Gets worse', ex: 'An email to a VIP customer: AI makes it generic and cold' },
        { v: 2, label: 'Risks getting worse', ex: 'Brand copy: loses authenticity' },
        { v: 3, label: 'Same quality, faster', ex: 'A data report: same content, less time' },
        { v: 4, label: 'Improves', ex: 'Competitor research: more sources, better structure' },
        { v: 5, label: 'Improves a lot', ex: 'Market analysis: AI crosses more data than a person can' }
      ] },

    // FAMILY 4: READINESS
    { id: 'f12', family: 'ready', name: 'F12. Current AI usage', weight: 0.40,
      desc: 'Do the people who do this already use AI for it?',
      levels: [
        { v: 1, label: 'Nobody', ex: 'Nobody in the team has tried an AI assistant' },
        { v: 2, label: 'Experimental', ex: 'Someone tries it now and then, without method' },
        { v: 3, label: 'Partial', ex: 'A few use it regularly for emails and drafts' },
        { v: 4, label: 'Widespread', ex: 'Most use it for research and first drafts' },
        { v: 5, label: 'Built into the workflow', ex: 'AI is a standard step of everyone’s process' }
      ] },
    { id: 'f13', family: 'ready', name: 'F13. Sentiment toward AI', weight: 0.60,
      desc: 'How do the people who do this feel about AI in their work?',
      levels: [
        { v: 1, label: 'Strong resistance', ex: '“AI will take our jobs”: fear and active refusal' },
        { v: 2, label: 'Skepticism', ex: '“I doubt it works for my job”: little interest' },
        { v: 3, label: 'Neutral', ex: '“Could be useful, no time to learn it now”' },
        { v: 4, label: 'Positive', ex: '“Curious, I would like to use it better”' },
        { v: 5, label: 'Enthusiastic', ex: '“Give me the tools, I want to automate everything”' }
      ] }
];

const FAMILIES = {
    value: { name: 'Economic impact',          subtitle: 'What the activity costs you today, and what it could earn you.', color: 'var(--c-value)' },
    auto:  { name: 'Automatability',           subtitle: 'Can an AI agent do it?',                                         color: 'var(--c-auto)' },
    aug:   { name: 'AI augmentation',          subtitle: 'Can the people do it better with AI tools?',                     color: 'var(--c-aug)' },
    ready: { name: 'Organizational readiness', subtitle: 'Are the people ready for the change?',                           color: 'var(--c-ready)' }
};
const FAMILY_ORDER = ['value', 'auto', 'aug', 'ready'];

const OUTCOMES = {
    pending:     { title: 'Complete the assessment', group: 'pending', desc: 'Score all 13 factors to get a recommendation.' },
    leave:       { title: 'Leave as is', group: 'other', desc: 'The value at stake is too low, or no AI path is viable. Do nothing here for now and spend the effort elsewhere.' },
    simplify:    { title: 'Simplify first', group: 'other', desc: 'The activity matters, but the process is too chaotic to automate. Standardize it, remove the exceptions you can, then reassess.' },
    script:      { title: 'Classic automation', group: 'script', desc: 'Identical every time, no judgment, accessible systems. A script or an integration does this more cheaply and reliably than any AI.' },
    augment:     { title: 'Augment with AI tools', group: 'augment', desc: 'The activity stays with the people, who do it better and faster with AI tools. Train them on Claude, Gemini or specific tools for this task.' },
    progressive: { title: 'Progressive path', group: 'progressive', desc: 'Both paths are viable. Augment the people now and build the agent once the process has been standardized through use.' },
    hitl:        { title: 'Agent with human in the loop', group: 'agent', desc: 'Build an agent that does the work and hands it to a person for review or approval before anything leaves.' },
    autonomous:  { title: 'Autonomous agent', group: 'agent', desc: 'Standardized, error-tolerant, unregulated and technically accessible. Build an agent that runs end to end, with monitoring.' }
};
const GROUP_COLOR = { agent: 'var(--o-agent)', augment: 'var(--o-augment)', progressive: 'var(--o-progressive)', script: 'var(--o-script)', other: 'var(--o-simplify)', pending: 'var(--o-leave)' };
const GROUP_HEX = { agent: '#059669', augment: '#2563EB', progressive: '#EA580C', script: '#CC9300', other: '#6B7280' };

// Yellow Tech anchors
const RATES = { junior: 25, mid: 35, senior: 50, manager: 70, director: 100 };
const RATE_LABELS = { junior: 'Junior (€25/h)', mid: 'Mid-level (€35/h)', senior: 'Senior (€50/h)', manager: 'Manager (€70/h)', director: 'Director / C-level (€100/h)' };
const FREQ = { daily: 230, weekly: 46, monthly: 11, quarterly: 4, yearly: 1 };
const BUILD_BY_F9 = { 1: 90000, 2: 50000, 3: 30000, 4: 18000, 5: 10000 };
const F1_MIDPOINT = { 1: 3000, 2: 10000, 3: 30000, 4: 90000, 5: 200000 };
function to100(x) { return Math.round(((x - 1) / 4) * 100); }
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

function euroFromCalc(c) {
    const people = parseFloat(c.people), hours = parseFloat(c.hours);
    const occ = c.freq === 'custom' ? parseFloat(c.freqCustom) : FREQ[c.freq];
    const rate = RATES[c.rate] || 35;
    if (!(people > 0) || !(hours > 0) || !(occ > 0)) return null;
    return Math.round(people * hours * occ * rate);
}
function f1LevelFromEuro(e) { return e < 5000 ? 1 : e < 15000 ? 2 : e < 50000 ? 3 : e < 150000 ? 4 : 5; }

function computeAll(f, c) {
    const need = ['f1','f2','f3','f4','f5','f6','f7','f8','f9','f10','f11','f12','f13'];
    const complete = need.every(k => f[k] !== undefined && f[k] !== null);
    const r = { complete, outcome: 'pending', timing: null, why: [], flags: [] };

    // Value
    const cost = f.f1 != null ? to100(f.f1) : null;
    let revenue = null;
    if (f.f2 != null && f.f3 != null && f.f4 != null) {
        const arr = [f.f2, f.f3, f.f4]; const mx = Math.max(...arr);
        revenue = to100((arr[0] + arr[1] + arr[2] + mx) / 4);
    }
    const value = (cost != null && revenue != null) ? Math.round(0.5 * cost + 0.5 * revenue) : null;

    // Agent feasibility: weighted average + weakest link
    let feas = null, feasAvg = null, feasMin = null;
    if (['f5','f6','f7','f8','f9'].every(k => f[k] != null)) {
        const fam = FACTORS.filter(x => x.family === 'auto');
        let raw = 0; fam.forEach(x => raw += f[x.id] * x.weight);
        feasAvg = to100(raw); feasMin = to100(Math.min(f.f5, f.f6, f.f7, f.f8, f.f9));
        feas = Math.round(0.65 * feasAvg + 0.35 * feasMin);
    }
    // Readiness
    const ready = (f.f12 != null && f.f13 != null) ? to100(0.4 * f.f12 + 0.6 * f.f13) : null;
    // Augmentation
    const aug = (f.f10 != null && f.f11 != null) ? to100(0.6 * f.f10 + 0.4 * f.f11) : null;
    const readyFactor = ready != null ? (0.4 + 0.6 * ready / 100) : 0.7;
    const effAug = aug != null ? Math.round(aug * readyFactor) : null;

    // Economics
    const euro = euroFromCalc(c);
    const euroUsed = euro ?? (f.f1 != null ? F1_MIDPOINT[f.f1] : null);
    let cost1 = null, payback = null;
    if (f.f9 != null && f.f5 != null) {
        cost1 = Math.round(BUILD_BY_F9[f.f9] * (1 + (5 - f.f5) * 0.10) * 1.2);
        if (euroUsed) payback = Math.round((cost1 / (euroUsed / 12)) * 10) / 10;
    }

    Object.assign(r, { cost, revenue, value, feas, feasAvg, feasMin, ready, aug, effAug, euro, euroUsed, euroIsEstimate: euro == null, cost1, payback });
    if (!complete) return r;

    // 0. No AI needed (cheap enough to recommend even at modest value)
    if (f.f5 === 5 && f.f6 === 5 && f.f9 >= 4 && f.f8 > 1 && f.f1 >= 2) {
        r.outcome = 'script'; r.timing = 'now';
        r.why.push('F5 = 5, F6 = 5, F9 ≥ 4: identical every time, no judgment, accessible systems. Deterministic software beats AI here.');
        return finish(r);
    }
    // 1. Value gate
    if (value < 25) {
        r.outcome = 'leave'; r.timing = null;
        r.why.push(`Value ${value}/100: both cost saved (${cost}) and revenue upside (${revenue}) are low.`);
        return finish(r);
    }
    // 2. Hard gates
    const noAgentLegal = f.f8 === 1, noAgentRisk = f.f7 === 1, hitlMandatory = f.f7 === 2;
    if (noAgentLegal) r.why.push('F8 = 1: strict legal obligations. No agent can take this over; augmentation at most.');
    if (noAgentRisk) r.why.push('F7 = 1: zero error tolerance. The risk cap excludes agents; augmentation at most.');
    // 4. Too chaotic
    if (f.f5 <= 2 && f.f6 >= 4 && value >= 40) {
        r.outcome = 'simplify'; r.timing = 'next';
        r.why.push(`F5 = ${f.f5} with low judgment (F6 = ${f.f6}): the chaos is organizational, not intellectual. Standardize before automating.`);
        if (effAug >= 50) r.why.push(`Meanwhile AI tools can help (effective augmentation ${effAug}).`);
        return finish(r);
    }
    // 5-6. Viability
    const agentViable = !noAgentLegal && !noAgentRisk && feas >= 55 && f.f6 >= 3 && f.f9 >= 2;
    const toolViable = effAug >= 50 && f.f10 >= 3;
    r.why.push(`Agent feasibility ${feas}/100 (weighted ${feasAvg}, weakest factor ${feasMin}).`);
    r.why.push(`Effective augmentation ${effAug}/100 (${aug} before readiness × ${readyFactor.toFixed(2)}).`);
    if (!agentViable && !noAgentLegal && !noAgentRisk) {
        const reasons = [];
        if (feas < 55) reasons.push('score below 55');
        if (f.f6 < 3) reasons.push('too much human judgment (F6 < 3)');
        if (f.f9 < 2) reasons.push('technically out of reach (F9 = 1)');
        r.why.push('Agent not viable: ' + reasons.join(', ') + '.');
    }
    if (!toolViable) r.why.push(f.f10 < 3 ? 'AI tools barely apply (F10 < 3).' : 'Effective augmentation below 50: tools would not be adopted well enough.');

    // 7. Choice
    let outcome, timing;
    if (agentViable && toolViable) {
        if (f.f5 >= 4) { outcome = 'agent'; r.why.push('Both paths viable and the process is already standard (F5 ≥ 4): go straight to the agent.'); }
        else { outcome = 'progressive'; r.why.push('Both paths viable but the process is semi-standard (F5 = 3): tools now, agent when standardized.'); }
    } else if (agentViable) outcome = 'agent';
    else if (toolViable) outcome = 'augment';
    else if (value >= 60) { outcome = 'simplify'; r.why.push(`High value (${value}) but no viable path today: redesign the process to remove judgment and exceptions, or wait for the technology. Reassess in six months.`); }
    else outcome = 'leave';

    // 8. Autonomous or HITL
    if (outcome === 'agent') {
        const autonomous = !hitlMandatory && f.f5 >= 4 && f.f6 >= 4 && f.f7 >= 4 && f.f8 >= 4;
        outcome = autonomous ? 'autonomous' : 'hitl';
        if (hitlMandatory) r.why.push('F7 = 2: errors are costly, a human must approve before anything leaves.');
        else if (!autonomous) r.why.push('Human in the loop: at least one of F5, F6, F7, F8 is below 4.');
        else r.why.push('F5, F6, F7, F8 all ≥ 4: the agent can run end to end.');
    }

    // 9. Payback check
    if ((outcome === 'hitl' || outcome === 'autonomous') && payback != null) {
        const src = euro != null ? 'from your calculator' : 'estimated from the F1 level';
        if (payback > 12) {
            if (revenue >= 60) {
                r.flags.push(`Payback on cost savings alone is ${payback} months (${src}), above the 12-month threshold. The agent stands because revenue upside is ${revenue}/100, but the business case rests on revenue: validate it with data before starting.`);
            } else {
                const down = toolViable ? 'progressive' : (effAug >= 40 ? 'augment' : 'leave');
                r.flags.push(`Payback on cost savings alone is ${payback} months (${src}), above 12, and revenue upside is only ${revenue}/100. Downgraded from agent to ${OUTCOMES[down].title.toLowerCase()}.`);
                if (down === 'leave') r.flags.push('Tools are not a strong option either: leave as is until volumes or revenue justify it.');
                outcome = down;
            }
        } else {
            r.why.push(`Payback ${payback} months on cost savings alone (${src}): within the 12-month threshold.`);
        }
    }

    // 10. Timing
    if (outcome === 'autonomous' || outcome === 'hitl') timing = (feas >= 70 && value >= 50) ? 'now' : 'next';
    else if (outcome === 'augment') timing = 'now';
    else if (outcome === 'progressive') timing = 'now';
    else if (outcome === 'leave') timing = null;
    r.outcome = outcome; r.timing = timing;
    return finish(r);
}

function finish(r) {
    const g = OUTCOMES[r.outcome].group;
    r.ease = (g === 'augment') ? r.effAug : (g === 'progressive' ? Math.round((r.feas + r.effAug) / 2) : r.feas);
    r.priority = (r.value != null && r.ease != null) ? Math.round(0.6 * r.value + 0.4 * r.ease) : null;
    return r;
}
export { computeAll, euroFromCalc, f1LevelFromEuro };
