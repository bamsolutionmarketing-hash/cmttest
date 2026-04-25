// scripts/validate-csv.ts
// Run: npx tsx scripts/validate-csv.ts
// Validates the question bank CSV meets all requirements

import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

const csvPath = path.join(process.cwd(), 'data', 'vfpilot_questions.csv');
const content = fs.readFileSync(csvPath, 'utf-8');
const records = parse(content, { columns: true, skip_empty_lines: true, trim: true });

let errors = 0;
let warnings = 0;

function err(msg: string) { console.log(`  ❌ ${msg}`); errors++; }
function warn(msg: string) { console.log(`  ⚠️  ${msg}`); warnings++; }
function ok(msg: string) { console.log(`  ✅ ${msg}`); }

console.log(`\n=== VFPilot CSV Validation ===\n`);
console.log(`File: ${csvPath}`);
console.log(`Total rows: ${records.length}\n`);

// 1. Check required columns
const REQUIRED = ['ID','Module','Domain','Exam_Set','CMT_Section','Topic','Question','Correct_Answer','Distractor_1','Distractor_2','Distractor_3','Difficulty','Is_Math','Explanation'];
const headers = Object.keys(records[0] || {});
const missing = REQUIRED.filter(h => !headers.includes(h));
if (missing.length > 0) err(`Missing columns: ${missing.join(', ')}`);
else ok(`All ${REQUIRED.length} columns present`);

// 2. Check each row
const ids = new Set<string>();
const domains: Record<string, number> = {};
const sections: Record<string, number> = {};
const topics: Record<string, number> = {};
const difficulties: Record<string, number> = {};
let emptyAnswers = 0;
let emptyDistractors = 0;
let duplicateIds = 0;

for (const row of records) {
  // Duplicate IDs
  if (ids.has(row.ID)) { duplicateIds++; }
  ids.add(row.ID);

  // Empty correct answer
  if (!row.Correct_Answer || row.Correct_Answer.trim() === '') emptyAnswers++;

  // Empty distractors
  const dCount = [row.Distractor_1, row.Distractor_2, row.Distractor_3].filter(d => d && d.trim()).length;
  if (dCount < 2) emptyDistractors++;

  // Domain validation
  if (!['A','B','C','D'].includes(row.Domain)) err(`Row ${row.ID}: Invalid Domain "${row.Domain}"`);
  domains[row.Domain] = (domains[row.Domain] || 0) + 1;

  // Section validation
  if (!['S1','S2','S3','S4','S5','S6'].includes(row.CMT_Section)) err(`Row ${row.ID}: Invalid CMT_Section "${row.CMT_Section}"`);
  sections[row.CMT_Section] = (sections[row.CMT_Section] || 0) + 1;

  // Topic validation
  if (!row.Topic || !/^\d+\.\d+$/.test(row.Topic)) warn(`Row ${row.ID}: Topic "${row.Topic}" doesn't match X.Y pattern`);
  topics[row.Topic] = (topics[row.Topic] || 0) + 1;

  // Difficulty validation
  if (!['easy','medium','hard'].includes(row.Difficulty)) warn(`Row ${row.ID}: Invalid Difficulty "${row.Difficulty}"`);
  difficulties[row.Difficulty] = (difficulties[row.Difficulty] || 0) + 1;
}

if (duplicateIds > 0) err(`${duplicateIds} duplicate IDs found`);
else ok(`All IDs unique`);

if (emptyAnswers > 0) err(`${emptyAnswers} rows with empty Correct_Answer`);
else ok(`All rows have correct answers`);

if (emptyDistractors > 0) warn(`${emptyDistractors} rows with fewer than 2 distractors`);
else ok(`All rows have adequate distractors`);

// 3. Domain minimums (Full Exam)
console.log(`\n--- Domain Counts (Full Exam needs: A≥30, B≥40, C≥46, D≥16) ---`);
const domainNeeds: Record<string, number> = { A: 30, B: 40, C: 46, D: 16 };
for (const [d, need] of Object.entries(domainNeeds)) {
  const have = domains[d] || 0;
  if (have >= need) ok(`Domain ${d}: ${have} questions (need ${need})`);
  else err(`Domain ${d}: ${have} questions (need ${need}) — SHORT BY ${need - have}`);
}

// 4. Section minimums (Mini Exam)
console.log(`\n--- Section Counts (Mini Exam needs: S1≥12, S2≥18, S3≥10, S4≥8, S5≥6, S6≥6) ---`);
const sectionNeeds: Record<string, number> = { S1: 12, S2: 18, S3: 10, S4: 8, S5: 6, S6: 6 };
for (const [s, need] of Object.entries(sectionNeeds)) {
  const have = sections[s] || 0;
  if (have >= need) ok(`Section ${s}: ${have} questions (need ${need})`);
  else err(`Section ${s}: ${have} questions (need ${need}) — SHORT BY ${need - have}`);
}

// 5. Topic coverage
console.log(`\n--- Topic Coverage ---`);
const expectedTopics = ['1.1','1.2','1.3','1.4','1.5','2.1','2.2','2.3','2.4','2.5','3.1','3.2','3.3','3.4','3.5','4.1','4.2','4.3','4.4','4.5','5.1','5.2','5.3','5.4','5.5','6.1','6.2','6.3','6.4','6.5'];
const coveredTopics = expectedTopics.filter(t => (topics[t] || 0) > 0);
const missingTopics = expectedTopics.filter(t => (topics[t] || 0) === 0);
const thinTopics = expectedTopics.filter(t => (topics[t] || 0) > 0 && (topics[t] || 0) < 10);

ok(`${coveredTopics.length}/30 topics have questions`);
if (missingTopics.length > 0) warn(`Missing topics: ${missingTopics.join(', ')}`);
if (thinTopics.length > 0) warn(`Thin topics (<10 questions): ${thinTopics.map(t => `${t}(${topics[t]})`).join(', ')}`);

// 6. Difficulty distribution
console.log(`\n--- Difficulty Distribution ---`);
for (const [d, count] of Object.entries(difficulties)) {
  const pct = Math.round((count / records.length) * 100);
  ok(`${d}: ${count} (${pct}%)`);
}

// Summary
console.log(`\n=== SUMMARY ===`);
console.log(`Total: ${records.length} questions`);
console.log(`Errors: ${errors}`);
console.log(`Warnings: ${warnings}`);
if (errors === 0) console.log(`\n✅ CSV is VALID — ready for both Mini and Full exam modes.\n`);
else console.log(`\n❌ CSV has ${errors} errors that must be fixed.\n`);

process.exit(errors > 0 ? 1 : 0);
