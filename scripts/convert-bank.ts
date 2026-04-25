// scripts/convert-bank.ts
// Reads data/raw-questions.txt → outputs data/vfpilot_questions.csv
// Auto-generates 3 distractors per question from same-domain answer pool
// Run: npx tsx scripts/convert-bank.ts

import fs from 'fs';
import path from 'path';

// ─── Section & Topic mapping ─────────────────────────────────
const SECTION_MAP: Record<string, string> = {
  'A|A1': 'S1', 'A|A2': 'S5', 'A|A3': 'S1', 'A|A4': 'S5',
  'A|A5': 'S1', 'A|A6': 'S1', 'A|A7': 'S5', 'A|A8': 'S5', 'A|A9': 'S5',
  'B|B1': 'S2', 'B|B2': 'S3', 'B|B3': 'S2', 'B|B4': 'S3',
  'B|B5': 'S2', 'B|B6': 'S2', 'B|B7': 'S2', 'B|B8': 'S3', 'B|B9': 'S3',
  'C|C1': 'S4', 'C|C2': 'S4', 'C|C3': 'S4', 'C|C4': 'S3', 'C|C5': 'S4',
  'C|C6': 'S4',
  'D|D1': 'S1', 'D|D2': 'S6', 'D|D3': 'S6', 'D|D4': 'S6', 'D|D5': 'S6',
  'D|D6': 'S6',
};

const TOPIC_MAP: Record<string, string> = {
  'A1': '1.5', 'A2': '5.2', 'A3': '1.4', 'A4': '5.4',
  'A5': '1.1', 'A6': '1.2', 'A7': '5.1', 'A8': '5.3', 'A9': '5.5',
  'B1': '2.3', 'B2': '3.1', 'B3': '2.5', 'B4': '3.4',
  'B5': '2.1', 'B6': '2.2', 'B7': '2.4', 'B8': '3.2', 'B9': '3.3',
  'C1': '4.1', 'C2': '4.2', 'C3': '4.3', 'C4': '3.5', 'C5': '4.4',
  'C6': '4.5',
  'D1': '1.3', 'D2': '6.4', 'D3': '6.3', 'D4': '6.5', 'D5': '6.2',
  'D6': '6.1',
};

const MODULE_NAMES: Record<string, string> = {
  'A': 'Market Mechanics', 'B': 'Technical Literacy',
  'C': 'Risk Mathematics', 'D': 'Professional Conduct',
};

// ─── Read raw file ───────────────────────────────────────────
const rawPath = path.join(process.cwd(), 'data', 'raw-questions.txt');
const lines = fs.readFileSync(rawPath, 'utf-8')
  .split('\n')
  .map(l => l.trim())
  .filter(l => l.length > 0 && l.includes('|'));

console.log(`Read ${lines.length} raw lines`);

// ─── Parse into structured questions ─────────────────────────
interface RawQ {
  domain: string;
  set: string;
  question: string;
  answer: string;
}

const questions: RawQ[] = [];
const answersByDomain: Record<string, string[]> = { A: [], B: [], C: [], D: [] };

for (const line of lines) {
  const parts = line.split('|');
  if (parts.length < 4) continue;

  const domain = parts[0].trim();
  const set = parts[1].trim();
  const question = parts[2].trim();
  const answer = parts[3].trim();

  if (!domain || !set || !question || !answer) continue;

  questions.push({ domain, set, question, answer });

  if (answersByDomain[domain]) {
    // Only add unique answers
    if (!answersByDomain[domain].includes(answer)) {
      answersByDomain[domain].push(answer);
    }
  }
}

console.log(`Parsed ${questions.length} questions`);
console.log(`Answer pools: A=${answersByDomain.A.length}, B=${answersByDomain.B.length}, C=${answersByDomain.C.length}, D=${answersByDomain.D.length}`);

// ─── Distractor generation ───────────────────────────────────
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getDistractors(correctAnswer: string, domain: string): string[] {
  const pool = answersByDomain[domain] || [];
  const candidates = pool.filter(a => a !== correctAnswer && a.length > 0);
  const shuffled = shuffle(candidates);

  // Take up to 3
  const distractors = shuffled.slice(0, 3);

  // If not enough, add generic fallbacks
  const fallbacks = [
    'None of the above',
    'All of the above',
    'Cannot be determined',
    'Not applicable',
    'Depends on the situation',
    'Only in certain conditions',
  ];
  let fi = 0;
  while (distractors.length < 3 && fi < fallbacks.length) {
    if (!distractors.includes(fallbacks[fi]) && fallbacks[fi] !== correctAnswer) {
      distractors.push(fallbacks[fi]);
    }
    fi++;
  }

  return distractors.slice(0, 3);
}

// ─── Difficulty assignment ───────────────────────────────────
function assignDifficulty(q: string, set: string): string {
  // Math questions are medium/hard
  if (q.includes('$') || q.includes('Lot Size') || q.includes('Expectancy') || q.includes('pips')) {
    return 'medium';
  }
  // First set of each domain = easy
  if (set.endsWith('1')) return 'easy';
  // Last set = hard
  if (set.endsWith('5')) return 'hard';
  // Middle sets
  return 'medium';
}

// ─── Is Math question ────────────────────────────────────────
function isMath(q: string, a: string): boolean {
  return (
    q.includes('$') || q.includes('Lot Size') || q.includes('pips') ||
    q.includes('Risk') && (a.includes('$') || a.includes('%') || a.includes('Lots') || a.includes('0.')) ||
    q.includes('Expectancy') || q.includes('Recovery gain') || q.includes('Win Rate')
  );
}

// ─── Explanation Generator ───────────────────────────────────

function generateExplanation(question: string, answer: string, domain: string): string {
  const q = question.toLowerCase();
  const a = answer;

  // === MATH: Position sizing ===
  if (q.includes('lot size') && q.includes('risk') && q.includes('stop')) {
    const accountMatch = q.match(/\$?([\d,]+)/);
    const riskMatch = q.match(/(\d+(?:\.\d+)?)\s*%/);
    const stopMatch = q.match(/(\d+)\s*pip/);
    if (accountMatch && riskMatch && stopMatch) {
      const acct = accountMatch[1].replace(/,/g, '');
      const risk = riskMatch[1];
      const stop = stopMatch[1];
      const dollarRisk = (parseFloat(acct) * parseFloat(risk) / 100).toFixed(0);
      return `Risk = $${acct} x ${risk}% = $${dollarRisk}. Value per pip = $${dollarRisk} / ${stop} pips. Lot size = value per pip / $10 (standard pip value) = ${a}.`;
    }
  }

  // === MATH: Risk dollar amount ===
  if (q.includes('risk') && q.includes('%') && q.includes('$') && !q.includes('lot') && !q.includes('stop') && !q.includes('reward')) {
    const accountMatch = q.match(/\$?([\d,]+)/);
    const riskMatch = q.match(/(\d+(?:\.\d+)?)\s*%/);
    if (accountMatch && riskMatch) {
      return `$${accountMatch[1].replace(/,/g, '')} x ${riskMatch[1]}% = ${a}. This is the maximum you should risk on a single trade.`;
    }
  }

  // === MATH: Value per pip ===
  if (q.includes('value per pip') || (q.includes('risk') && q.includes('stop') && q.includes('pip') && !q.includes('lot'))) {
    const riskMatch = q.match(/\$(\d+)/);
    const stopMatch = q.match(/(\d+)\s*pip/);
    if (riskMatch && stopMatch) {
      return `Value per pip = Dollar risk / Stop distance = $${riskMatch[1]} / ${stopMatch[1]} pips = ${a}.`;
    }
  }

  // === MATH: R:R ratio ===
  if (q.includes('r:r') || q.includes('risk:reward') || (q.includes('risk') && q.includes('make') && q.includes('$'))) {
    const nums = q.match(/\$(\d+)/g);
    if (nums && nums.length >= 2) {
      return `Risk:Reward compares what you risk vs what you stand to gain. ${nums[0]} risk to ${nums[1]} reward = ${a}.`;
    }
  }

  // === MATH: Expectancy ===
  if (q.includes('expectancy') && q.includes('win rate')) {
    const wrMatch = q.match(/(\d+)\s*%/);
    const winMatch = q.match(/win\s*\$(\d+)/i) || q.match(/avg\s*win\s*\$(\d+)/i);
    const lossMatch = q.match(/loss\s*\$(\d+)/i) || q.match(/avg\s*loss\s*\$(\d+)/i);
    if (wrMatch && winMatch && lossMatch) {
      const wr = parseInt(wrMatch[1]);
      return `E = (${wr}% x $${winMatch[1]}) - (${100 - wr}% x $${lossMatch[1]}) = ${a}. ${a.includes('-') ? 'Negative expectancy means the system loses money over time.' : a.includes('0') ? 'Break even — no edge.' : 'Positive expectancy means the system is profitable over many trades.'}`;
    }
  }

  // === MATH: Recovery ===
  if (q.includes('recovery gain') || (q.includes('loses') && q.includes('%') && q.includes('needed'))) {
    const pctMatch = q.match(/(\d+)\s*%/);
    if (pctMatch) {
      const loss = parseInt(pctMatch[1]);
      return `After a ${loss}% loss, you have ${100-loss}% of capital left. To recover: ${loss}/${100-loss} x 100 = ${a}. The deeper the drawdown, the exponentially harder the recovery.`;
    }
  }

  // === MATH: Consecutive losses ===
  if (q.includes('consecutive losses') && q.includes('50%')) {
    return `Using compound loss formula: (1 - risk%)^N = 0.50. Solving for N gives approximately ${a} consecutive losses to halve the account. Smaller risk % = many more losses needed = safer.`;
  }

  // === MATH: Break even win rate ===
  if (q.includes('break even') || (q.includes('win rate') && (q.includes('above') || q.includes('higher than')))) {
    return `Break-even win rate = 1 / (1 + R:R). With the given R:R, you need a win rate above ${a} to be profitable. Higher R:R allows lower win rates.`;
  }

  // === MATH: Pip movement ===
  if (q.includes('how many pips') || q.includes('moved') && q.includes('pip')) {
    return `Calculate the difference between the two prices. For most pairs, each 0.0001 movement = 1 pip. For JPY pairs, each 0.01 = 1 pip. The answer is ${a}.`;
  }

  // === DEFINITIONS: "What is X" / "X stands for" / "X is" ===
  if (q.startsWith('what is') || q.startsWith('what does') || q.startsWith('what are')) {
    const subject = question.replace(/^(what is |what does |what are |what is a |what is an |what is the )/i, '').replace(/\?$/, '').replace(/\:$/, '');
    return `${subject.charAt(0).toUpperCase() + subject.slice(1)} refers to ${a.toLowerCase().startsWith('the ') || a.toLowerCase().startsWith('a ') ? a.charAt(0).toLowerCase() + a.slice(1) : a}. This is a fundamental concept in ${domain === 'A' ? 'market mechanics' : domain === 'B' ? 'technical analysis' : domain === 'C' ? 'risk management' : 'professional trading'}.`;
  }

  if (q.includes('stands for') || q.includes('stand for')) {
    const acronym = question.match(/^(\w+)/)?.[1] || 'This';
    return `${acronym} = ${a}. Knowing standard abbreviations is essential for professional communication in financial markets.`;
  }

  // === SPECIFIC PATTERNS ===

  // "X appears at" (candle patterns)
  if (q.includes('appears at')) {
    const pattern = question.match(/^(\w[\w\s]+?)\s+appears/i)?.[1] || 'This pattern';
    return `${pattern} is a candlestick pattern that appears at ${a.toLowerCase()}. Location context is critical — the same shape at a different location has a different meaning.`;
  }

  // "X signals / indicates"
  if (q.includes('signals') || q.includes('indicates') || q.includes('suggests')) {
    return `The correct answer is ${a}. In technical analysis, this signal helps traders identify potential trading opportunities or warnings about changing market conditions.`;
  }

  // "X is typically / is usually" (chart patterns)
  if (q.includes('typically') || q.includes('usually')) {
    return `${a}. While not guaranteed, this tendency has been observed consistently across many markets and timeframes. Always confirm with additional analysis.`;
  }

  // "X consists of / has ___ components"
  if (q.includes('consists of') || q.includes('components') || q.includes('parts')) {
    return `The components are: ${a}. Understanding the individual parts helps you correctly identify and interpret this tool or pattern.`;
  }

  // Central bank questions
  if (q.includes('central bank') || q.includes('manages the')) {
    return `${a} is responsible for monetary policy, interest rate decisions, and currency management. Central bank decisions are among the most impactful market-moving events.`;
  }

  // "Which pair is nicknamed"
  if (q.includes('nicknamed')) {
    return `${a} carries this nickname from historical trading tradition. Knowing pair nicknames helps with professional communication and market commentary.`;
  }

  // Policy questions (hawkish/dovish)
  if (q.includes('hawkish') || q.includes('dovish') || q.includes('policy means')) {
    return `${a}. Understanding monetary policy stance is essential because it directly influences currency strength, interest rates, and market direction.`;
  }

  // "Higher/Lower X results in"
  if (q.includes('results in') || q.includes('leads to')) {
    return `${a}. This cause-and-effect relationship is fundamental to understanding market dynamics and risk management.`;
  }

  // "X is placed ___ current price" (order types)
  if (q.includes('placed') && q.includes('price')) {
    return `${a} the current price. Understanding where each order type sits relative to price is essential for correct trade execution and order management.`;
  }

  // Bias questions
  if (q.includes('bias') || q.includes('fallacy') || q.includes('effect') || q.includes('heuristic')) {
    const biasName = question.match(/^["']?(\w[\w\s]+?)\s+(is|means|leads|makes|causes)/i)?.[1] || 'This cognitive bias';
    return `${biasName}: ${a}. Recognizing this bias in yourself is the first step to preventing it from damaging your trading decisions. Keep a journal to track when it occurs.`;
  }

  // Fear/emotion questions
  if (q.includes('fomo') || q.includes('revenge') || q.includes('tilt') || q.includes('fear') || q.includes('greed')) {
    return `${a}. Emotional management is critical in trading. Having a written plan and strict risk rules helps override emotional impulses in the heat of the moment.`;
  }

  // Ethics/regulation
  if (q.includes('insider') || q.includes('churning') || q.includes('ponzi') || q.includes('manipulation') || q.includes('spoofing') || q.includes('illegal')) {
    return `${a}. This practice is illegal and unethical. Understanding market integrity rules protects both you and the broader market ecosystem.`;
  }

  // "X measures" questions
  if (q.includes('measures')) {
    return `${a}. This metric quantifies a specific aspect of market behavior or trading performance, helping traders make data-driven decisions.`;
  }

  // "X is used for" questions
  if (q.includes('used for') || q.includes('used by') || q.includes('used to')) {
    return `${a}. Understanding the proper application of each tool or concept ensures you use it in the right context for maximum effectiveness.`;
  }

  // "X is a _____ indicator/pattern/signal"
  if (q.includes('indicator') || q.includes('pattern') || q.includes('signal')) {
    return `${a}. Correctly classifying tools and patterns helps you apply them in the right market conditions and avoid misinterpretation.`;
  }

  // "X should be" / "must be"
  if (q.includes('should be') || q.includes('must be') || q.includes('should include')) {
    return `${a}. Following this professional standard ensures disciplined, consistent trading and protects against common mistakes.`;
  }

  // "When / If" scenario questions
  if (q.includes('scenario') || q.startsWith('if') || q.includes('when') && q.includes('you should')) {
    return `${a}. This is the disciplined, professional response. Following a structured decision-making process prevents emotional reactions that lead to larger losses.`;
  }

  // "X protects / prevents / ensures"
  if (q.includes('protects') || q.includes('prevents') || q.includes('ensures') || q.includes('reduces')) {
    return `${a}. This protective mechanism is a key part of professional risk management and market structure.`;
  }

  // "Correlation / Diversification"
  if (q.includes('correlation') || q.includes('diversif')) {
    return `${a}. Understanding how assets relate to each other is fundamental to portfolio construction and risk management. Correlated positions multiply risk; diversification reduces it.`;
  }

  // Volume questions
  if (q.includes('volume') && !q.includes('stands for')) {
    return `${a}. Volume analysis confirms price action. High volume validates moves; low volume suggests weakness. Volume is the fuel that drives price.`;
  }

  // Fibonacci questions
  if (q.includes('fibonacci') || q.includes('golden ratio')) {
    return `${a}. Fibonacci levels are derived from the mathematical sequence found in nature. They work in markets because many traders watch these levels, creating self-fulfilling support and resistance.`;
  }

  // Dow Theory questions
  if (q.includes('dow theory') || q.includes('dow phase')) {
    return `${a}. Dow Theory is the foundation of modern technical analysis. These principles, developed over 100 years ago, remain relevant because they describe universal market psychology.`;
  }

  // Elliott Wave
  if (q.includes('elliott') || q.includes('wave')) {
    return `${a}. Elliott Wave Theory describes the fractal nature of market movements. While complex, it provides a framework for understanding trend structure.`;
  }

  // Prop firm questions
  if (q.includes('prop') && (q.includes('firm') || q.includes('trading'))) {
    return `${a}. Prop firms provide capital to skilled traders. Understanding their rules (especially drawdown limits) is essential for keeping funded accounts.`;
  }

  // Timeframe questions
  if (q.includes('timeframe') || q.includes('time frame')) {
    return `${a}. Choosing the right timeframe depends on your trading style, available time, and psychological comfort with holding periods.`;
  }

  // === FILL-IN-BLANK: "X is _____" / "X means _____" ===
  if (q.includes('_____') || q.includes('___')) {
    const cleanQ = question.replace(/_+/g, '___').replace(/\:$/, '');
    return `The blank is filled with: ${a}. ${cleanQ.replace('___', a)}.`;
  }

  // === GENERIC FALLBACK ===
  // Create a natural explanation from the Q&A
  const cleanQuestion = question.replace(/[:?]$/, '').replace(/\.$/, '');

  // If answer is short (likely a definition or term)
  if (a.length < 50) {
    return `The answer is ${a}. This is a key concept in ${domain === 'A' ? 'market mechanics and structure' : domain === 'B' ? 'technical analysis and charting' : domain === 'C' ? 'risk mathematics and money management' : 'professional conduct and trading psychology'} that every trader should understand.`;
  }

  // Longer answer — use it directly as the explanation
  return `${a}. Understanding this concept helps build a solid foundation for making informed, disciplined trading decisions.`;
}

// ─── Build CSV ───────────────────────────────────────────────
function esc(s: string): string {
  return `"${s.replace(/"/g, '""')}"`;
}

const HEADERS = 'ID,Module,Domain,Exam_Set,CMT_Section,Topic,Question,Correct_Answer,Distractor_1,Distractor_2,Distractor_3,Difficulty,Is_Math,Explanation';

const csvRows: string[] = [HEADERS];
const seen = new Set<string>(); // deduplicate by question text

let id = 1;
let dupeCount = 0;

for (const q of questions) {
  // Deduplicate
  const key = q.question.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (seen.has(key)) {
    dupeCount++;
    continue;
  }
  seen.add(key);

  const sectionKey = `${q.domain}|${q.set}`;
  const section = SECTION_MAP[sectionKey] || 'S1';
  const topic = TOPIC_MAP[q.set] || '1.1';
  const module = MODULE_NAMES[q.domain] || 'General';
  const diff = assignDifficulty(q.question, q.set);
  const math = isMath(q.question, q.answer);
  const distractors = getDistractors(q.answer, q.domain);

  const row = [
    id,
    esc(module),
    q.domain,
    q.set,
    section,
    topic,
    esc(q.question),
    esc(q.answer),
    esc(distractors[0] || ''),
    esc(distractors[1] || ''),
    esc(distractors[2] || ''),
    diff,
    math ? 'true' : 'false',
    esc(generateExplanation(q.question, q.answer, q.domain)),
  ].join(',');

  csvRows.push(row);
  id++;
}

// ─── Write CSV ───────────────────────────────────────────────
const csvPath = path.join(process.cwd(), 'data', 'vfpilot_questions.csv');
fs.writeFileSync(csvPath, csvRows.join('\n'), 'utf-8');

console.log(`\n✅ CSV generated: ${csvPath}`);
console.log(`   Total unique questions: ${id - 1}`);
console.log(`   Duplicates removed: ${dupeCount}`);
console.log(`   Domain A: ${csvRows.filter(r => r.includes(',A,')).length}`);
console.log(`   Domain B: ${csvRows.filter(r => r.includes(',B,')).length}`);
console.log(`   Domain C: ${csvRows.filter(r => r.includes(',C,')).length}`);
console.log(`   Domain D: ${csvRows.filter(r => r.includes(',D,')).length}`);

// ─── Verify minimum requirements ─────────────────────────────
const sectionCounts: Record<string, number> = {};
for (const row of csvRows.slice(1)) {
  const match = row.match(/,S[1-6],/);
  if (match) {
    const s = match[0].replace(/,/g, '');
    sectionCounts[s] = (sectionCounts[s] || 0) + 1;
  }
}
console.log(`\n   Section counts:`, sectionCounts);

const needed = { S1: 12, S2: 18, S3: 10, S4: 8, S5: 6, S6: 6 };
let allGood = true;
for (const [s, n] of Object.entries(needed)) {
  const have = sectionCounts[s] || 0;
  if (have < n) {
    console.log(`   ⚠️ ${s} needs ${n} for mini but has ${have}`);
    allGood = false;
  }
}

const domainNeeded = { A: 30, B: 40, C: 46, D: 16 };
for (const [d, n] of Object.entries(domainNeeded)) {
  const have = csvRows.filter(r => {
    const parts = r.split(',');
    return parts[2] === d;
  }).length;
  if (have < n) {
    console.log(`   ⚠️ Domain ${d} needs ${n} for full but has ${have}`);
    allGood = false;
  }
}

if (allGood) {
  console.log(`\n   ✅ All minimums met for both Mini and Full exam modes!`);
} else {
  console.log(`\n   ⚠️ Some sections need more questions. Add to raw-questions.txt and re-run.`);
}

// Explanation coverage check
const dataRows = csvRows.slice(1);
const withExplanation = dataRows.filter(r => {
  // Last field (Explanation) — check if it has content beyond empty quotes
  const parts = r.split(',');
  const lastField = parts[parts.length - 1];
  return lastField && lastField !== '""' && lastField.length > 4;
}).length;
const total = dataRows.length;
console.log(`\n   Explanations: ${withExplanation}/${total} (${Math.round(withExplanation / total * 100)}% coverage)`);

// Sample 5 explanations
console.log(`\n   Sample explanations:`);
const samples = dataRows.filter(r => r.split(',').pop()!.length > 10).slice(0, 5);
for (const s of samples) {
  const fields = s.match(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g) || [];
  const question = (fields[6] || '').replace(/^,?"?|"?$/g, '').substring(0, 50);
  const explanation = (fields[fields.length - 1] || '').replace(/^,?"?|"?$/g, '').substring(0, 80);
  console.log(`   Q: ${question}...`);
  console.log(`   E: ${explanation}...`);
  console.log('');
}
