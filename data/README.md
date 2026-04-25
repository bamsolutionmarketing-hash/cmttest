# VFPilot Data Layer

## Question Bank: `vfpilot_questions.csv`

**689 unique questions** across 4 domains (A/B/C/D) mapped to 6 CMT sections (S1–S6).

### CSV Columns

| Column | Required | Description |
|--------|----------|-------------|
| `ID` | Yes | Unique integer (auto-assigned by converter) |
| `Module` | Yes | Module name (e.g., "Market Mechanics") |
| `Domain` | Yes | A, B, C, or D — used by Full CMT Simulation |
| `Exam_Set` | Yes | Set ID (e.g., A1, B3, C5) |
| `CMT_Section` | Yes | S1–S6 — used by Mini CMT Test |
| `Topic` | Yes | Topic ID (e.g., "2.4") — used by Training |
| `Question` | Yes | Question text |
| `Correct_Answer` | Yes | Correct answer text |
| `Distractor_1` | Yes | Wrong option 1 |
| `Distractor_2` | Yes | Wrong option 2 |
| `Distractor_3` | Yes | Wrong option 3 |
| `Difficulty` | Yes | easy, medium, or hard |
| `Is_Math` | Yes | true or false |
| `Explanation` | No | Why the answer is correct (shown in Practice review) |

### Adding Questions

1. Add lines to `data/raw-questions.txt` in format: `DOMAIN|SET|Question text|Answer`
2. Run: `npx tsx scripts/convert-bank.ts`
3. The script auto-generates distractors, assigns difficulty, and rebuilds the CSV.

### Domain → Section Mapping

| Domain | Full Exam | Mini Sections |
|--------|-----------|---------------|
| A (Market Mechanics) | 30 questions | S1 (Market Knowledge) + S5 (Market Structure) |
| B (Technical Literacy) | 40 questions | S2 (Charts & Patterns) + S3 (Indicators) |
| C (Risk Mathematics) | 46 questions | S3 (Quant) + S4 (Risk & Portfolio) |
| D (Professional Conduct) | 16 questions | S1 (Behavioral) + S6 (Ethics) |

---

## Theory Cards: `training/theory-cards.json`

**231 cards** across **30 topics** (5 per module × 6 modules).

### Card Format

```json
{
  "topic_id": {
    "topic_id": "2.4",
    "topic_title": "Candlestick patterns",
    "module_id": "S2",
    "cards": [
      {
        "card_id": "2.4.01",
        "front": "Question or concept title",
        "back": "Detailed answer/explanation",
        "key_point": "1-5 word memory hook"
      }
    ]
  }
}
```

### Topic IDs

```
S1: 1.1-1.5 (Market Knowledge & Behavior)
S2: 2.1-2.5 (Charts, Trends & Patterns)
S3: 3.1-3.5 (Indicators & Quant Methods)
S4: 4.1-4.5 (Risk, Position Sizing & Portfolio)
S5: 5.1-5.5 (Global Market Structure)
S6: 6.1-6.5 (Ethics & Professional Standards)
```

---

## Local Storage: `data/.local-db/` (gitignored)

JSON files replacing Supabase during development:
- `exam_sessions.json` — active + completed exams
- `training_sessions.json` — practice/drill sessions
- `training_progress.json` — per-topic XP and mastery
- `daily_xp.json` — daily XP cap tracking

To reset all data: `DELETE /api/dev/reset` (dev only)
