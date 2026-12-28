# BaZi Calculator (八字排盘)

A full-stack BaZi (Four Pillars of Destiny, 四柱八字) chart calculator and interpreter — a portfolio project combining Chinese metaphysics with real computer science: calendar algorithms, astronomical solar terms, and a rule-based interpretation engine.

**Live demo:** https://bazi-calculator-demo.vercel.app (no sign in needed)

Enter a birth date, time, and birthplace → get the complete four-pillar chart (year 年柱, month 月柱, day 日柱, hour 时柱) with hidden stems, Ten Gods (十神), Five Element (五行) analysis, luck pillars (大运), and the current annual pillar (流年) with its twelve monthly pillars (流月) and a daily pillar (流日) picker.

## Monorepo layout

```
bazi-calculator/
├── packages/
│   └── engine/          # @bazi/engine — pure TypeScript calculation engine (no dependencies)
│       ├── src/
│       │   ├── data.ts        # Stems, branches, hidden stems, elements
│       │   ├── cycle.ts       # Sexagenary cycle (六十甲子) math
│       │   ├── elements.ts    # Five-element generating/controlling cycles
│       │   ├── tenGods.ts     # Ten Gods (十神) relations vs. the Day Master
│       │   ├── nayin.ts       # NaYin (纳音) elemental sounds of the 60 pairs
│       │   ├── solarTerms.ts  # Astronomical solar-term instants (sun's ecliptic longitude)
│       │   ├── pillars.ts     # Year/month/day/hour pillar calculation
│       │   ├── luckPillars.ts # Luck pillars (大运) + annual/monthly/daily pillars (流年/流月/流日)
│       │   ├── reading.ts     # Chart readings: Ten Gods, NaYin, hidden-stem gods
│       │   ├── rules.ts       # Structural rules (合/冲/刑/害/破) with evidence + classical sources
│       │   ├── strength.ts    # Day Master strength (旺衰) scoring with evidence
│       │   ├── favorable.ts   # Favorable elements (喜用神/忌神) + seasonal 调候
│       │   ├── personality.ts # Top Ten God temperaments, modulated by strength
│       │   ├── share.ts       # Share-link encode/decode with validation
│       │   └── index.ts       # Public API
│       └── tests/
└── apps/
    └── web/             # @bazi/web — Next.js chart UI (imports @bazi/engine)
```

## Run the engine tests

```bash
npm test   # node --test packages/engine/tests/*.test.ts
```

No dependencies, no build step — Node 22+ runs the TypeScript directly via type stripping.

## API usage

```ts
import { calculateBaZi, readChart, luckPillars } from './packages/engine/src/index.ts';

// Four pillars (throws on impossible dates like 2023-02-29 or times like 25:00)
const chart = calculateBaZi({ date: '2024-01-01', time: '12:00', longitude: 116 });
// → { year: '癸卯', month: '甲子', day: '甲子', hour: '庚午', dayMaster: 0 }

// Same chart with each stem's Ten God (十神) resolved against the Day Master,
// plus NaYin (纳音) and hidden-stem (藏干) Ten Gods per pillar
const reading = readChart({ date: '2024-01-01', time: '12:00' });
// → year: 癸卯 (正印, 金箔金, 藏干[劫财]), month: 甲子 (比肩, 海中金, 藏干[正印]),
//   day: 甲子 (比肩, 海中金, 藏干[正印]), hour: 庚午 (七杀, 路旁土, 藏干[伤官, 正财])

// Structural rules (合/冲/害): each hit keeps its evidence and classical source
import { evaluateRules } from './packages/engine/src/index.ts';
const hits = evaluateRules(chart);
// → [{ rule: 'triple-combination', pattern: '申子辰合水局',
//      pillars: ['year','month','day'], factors: ['年支申','月支子','日支辰'],
//      source: '《三命通会》' }, …]

// Luck pillars (大运), direction from year-stem polarity × gender
const lucks = luckPillars({ date: '2024-01-01', time: '12:00', gender: 'male' });

// Monthly pillars (流月) of a BaZi year, 寅月 (from Lichun) through 丑月
import { monthlyPillars } from './packages/engine/src/index.ts';
const months2024 = monthlyPillars(2024);
// → 丙寅 丁卯 戊辰 己巳 庚午 辛未 壬申 癸酉 甲戌 乙亥 丙子 丁丑

// Daily pillar (流日) of a calendar date, in the continuous 60 day cycle
import { dailyPillar } from './packages/engine/src/index.ts';
dailyPillar('2024-06-15').hanzi; // → '庚戌'

// Day Master strength (旺衰): 得令/得地/得势 scoring with evidence
import { dayMasterStrength, favorableElements } from './packages/engine/src/index.ts';
const strength = dayMasterStrength(chart);
// → { dayMasterHanzi: '甲', element: 'Wood', score: 5.5, verdictHanzi: '身旺', … }

// Favorable elements (喜用神/忌神) + seasonal 调候, from the strength verdict
const fav = favorableElements(chart);
// → { verdictHanzi: '身旺', favorable: [火(食伤泄秀), 金(官杀制身), 土(财星耗身)],
//     unfavorable: [水(印), 木(比劫)], seasonal: { element: null, … } }

// Personality mapping: top Ten God temperaments, counted across pillar
// stems and hidden stems, with the strength verdict modulating expression
import { personalityTraits } from './packages/engine/src/index.ts';
const traits = personalityTraits(reading, strength.verdict);
// → [{ god: '正印', count: 3, keywords: ['kind','patient','traditional'], … },
//    { god: '比肩', count: 2, … }, { god: '七杀', count: 1, … }]
```

## Run the web app

```bash
cd apps/web
npm install
npm run dev    # → http://localhost:3000
```

## Share links

A chart can be shared as a plain link — the web UI reads the birth inputs from
the URL query string on load, pre-fills the form, and runs the chart:

```
/?date=2000-12-01&time=07:30&tz=-5&lon=-73.9&gender=female&lang=en
```

`encodeShareParams` / `decodeShareParams` in `packages/engine/src/share.ts` build
and validate the query string (bad values decode to `null` and the link is
ignored). The "Copy share link" button in the UI generates the link from the
current form inputs.

## Calculation highlights

- **Year pillar** changes at the astronomical instant of Lichun (立春 ≈ Feb 4), not Jan 1 or Lunar New Year — the classic beginner trap, handled to the minute.
- **Month pillar** follows the 12 Jie (节) solar terms via the Five Tigers rule (五虎遁), not lunar months.
- **Solar terms** are computed astronomically: the sun's apparent ecliptic longitude (Meeus-style low-precision coordinates + aberration/nutation) solved for each 15° crossing with Newton iteration.
- **Day pillar** is a continuous 60-day cycle anchored to a verified reference: 2024-01-01 = 甲子日 (cross-checked against published perpetual calendars).
- **Hour pillar** uses the Five Rats rule (五鼠遁), with true-solar-time correction from birthplace longitude — longitude offset (1° = 4 min) plus the equation of time (Meeus ch. 28, ±16 min seasonal; verified against published anchors) — and the late-子时 rule (23:00–24:00 belongs to the next day).
- **NaYin (纳音)**: the elemental sound of each pillar's stem-branch pair (e.g. 癸卯 = 金箔金), included in chart readings.
- **Hidden stems (藏干)**: each branch's hidden stems resolved to Ten Gods vs. the Day Master, main qi first.
- **Day Master strength (旺衰)** and **favorable elements (喜用神/忌神)**: `dayMasterStrength()` scores the classical 得令/得地/得势 criteria with evidence factors; `favorableElements()` derives a first-order 扶抑 recommendation (身弱喜印比、身旺喜食伤官杀财) plus the birth season's 调候 need (cold months → Fire, hot months → Water). Both are shown in the web UI.
- **Personality mapping (性格)**: `personalityTraits()` tallies the most frequent Ten Gods across the four pillar stems and every hidden stem, with keyword temperaments from the `TEN_GOD_INFO` table; the Day Master strength verdict modulates expression (身旺 → 外放, 身弱 → 内敛, 中和 → 平和). Shown in the web UI.
- **Structural rules (合/冲/刑/害/破)**: `evaluateRules()` detects 天干五合, 天干相冲, 地支六合, 三合局, 三会方, 半合局 (the 生旺/旺墓 branch pairs of a 三合局, e.g. 申子/子辰半合水局 — a complete triple suppresses its pairs, and a 生/墓 pair without the 旺 branch is not counted), 六冲, 六害, 六破 (子酉破 etc.), and 三刑 (寅巳申/丑戌未 triple punishments, 子卯相刑, 辰午酉亥自刑) across the four pillars; every hit records its evidence (triggering pillars, human-readable factors) and the classical source (《三命通会》), keeping interpretation separate from calculation.
- **Luck pillars (大运)**: direction from year-stem polarity × gender (阳男/阴女顺行, 阴男/阳女逆行); start age from birth-to-neighboring-Jie days ÷ 3 (三天折合一岁), fractional. Shown in the web UI alongside each pillar's Ten God and NaYin.
- **Annual pillar (流年)**, **monthly pillars (流月)**, and **daily pillar (流日)**: the flowing year's ganzhi (the BaZi year begins at Lichun), its twelve month pillars from 寅月 through 丑月 with stems by the Five Tigers rule, and any calendar date's ganzhi in the continuous 60 day cycle. The web UI shows the current year by default and lets you pick any year to inspect its pillar, Ten God, NaYin, hidden stems, and monthly pillars with their Ten Gods, plus any date for its daily pillar (date only, so no late 子时 rollover).

## Accuracy notes (honest)

- Solar-term instants are computed astronomically and validated against the National Astronomical Observatory of Japan's published almanac: all 24 terms of 2024 land within 8 minutes of the published instants (typical error 1–6 minutes); 2025 Lichun is within 2 minutes. The 2026 Lichun instant (the current year's year-pillar boundary) lands within 7 minutes of the published Skyfield table value (2026-02-03 20:02 UTC). The 2028 Lichun instant lands within 1 minute of the published value (2028-02-04 07:31 UTC, 15:31 Beijing time per the Hong Kong Observatory almanac). The 2029 Lichun instant lands within 1 minute of the published value (2029-02-03 13:20 UTC, 21:20 Beijing time per the Hong Kong Observatory sourced calendar). The 2030 Lichun instant lands within 2 minutes of the published value (2030-02-03 19:08 UTC, 03:08 Beijing time per the Hong Kong Observatory sourced calendar). The 2031 Lichun instant lands within 2 minutes of the published value (2031-02-04 00:58 UTC, 08:58 Beijing time per the Astronomy Engine solar term table). The 2032 Lichun instant lands within 2 minutes of the published value (2032-02-04 06:49 UTC, 14:49 Beijing time per the Wikipedia Lichun table). The 2033 Lichun instant lands within 1 minute of the published value (2033-02-03 12:42 UTC, 20:42 Beijing time per the Wikipedia Lichun table; some almanacs list 20:41). The 2034 Lichun instant lands within 8 minutes of the published value (2034-02-03 18:41 UTC, 02:41 Beijing time per the Wikipedia Lichun table; some almanacs list 02:40). The 2035 Lichun instant lands within 6 minutes of the published value (2035-02-04 00:31 UTC, 08:31 Beijing time per the Wikipedia Lichun table; some almanacs list 08:32). The 2036 Lichun instant lands within 3 minutes of the published value (2036-02-04 06:19 UTC, 14:19 Beijing time per the Wikipedia Lichun table; some almanacs list 14:20). The 2037 Lichun instant lands within 3 minutes of the published value (2037-02-03 12:11 UTC, 20:11 Beijing time per the selfgazer 2037 calendar; other almanacs agree to the minute). The 2038 Lichun instant lands within 5 minutes of the published value (2038-02-03 18:03 UTC, 02:03 Beijing time per the selfgazer 2038 calendar; other almanacs agree to the minute). The 2039 Lichun instant lands within 4 minutes of the published value (2039-02-03 23:52 UTC, 07:52 Beijing time Feb 4 per the selfgazer 2039 calendar; other almanacs agree to the minute). The 2040 Lichun instant lands within 2 minutes of the published value (2040-02-04 05:39 UTC, 13:39 Beijing time per FateBook; fengshui-hacks lists 1:39 PM, thezodiaclore estimates about 13:40). Births within ~10 minutes of a term boundary should still be double-checked.
- True solar time corrects for longitude (1° = 4 min) and the equation of time (full Meeus ch. 28, < 0.01 min error; checked against published anchors Feb 11 −14.2, May 14 +3.7, Jul 26 −6.4, Nov 3 +16.4 min). Correction applies when a birthplace longitude is supplied; without one, clock time is used as-is.

## Roadmap

- [x] Calculation engine scaffold (pillars, ten gods, elements) with verified tests
- [x] Astronomical solar-term calculation
- [x] True solar time: longitude correction + equation of time
- [x] NaYin (纳音) + hidden-stem Ten Gods in chart readings
- [x] Structural rule evaluation (合/冲/刑/害/破) with evidence factors + classical citations
- [x] Luck pillars (大运), annual pillars (流年), monthly pillars (流月), daily pillars (流日)
- [x] Interpretation engine: Day Master strength (得令/得地/得势 scoring in `packages/engine/src/strength.ts`), favorable elements (喜用神/忌神 + 调候 in `packages/engine/src/favorable.ts`), personality mapping (top Ten God temperaments in `packages/engine/src/personality.ts`) — all shown in the web UI
- [x] Next.js web app: chart UI, element-balance visualizations (English UI with hanzi/pinyin labels)
- [x] Bilingual EN/中文 UI toggle: full STR dictionary in `apps/web/app/page.tsx` covers headings, form labels, and all card body text
- [x] Shareable chart links: birth inputs encoded as URL query params (`encodeShareParams`/`decodeShareParams` in `packages/engine/src/share.ts` with validation tests), pre-filled + auto-run on load, "Copy share link" button in the web UI
- [x] Annual pillar year picker in the web UI: inspect any year's 流年 pillar, Ten God, NaYin, hidden stems, and twelve 流月 monthly pillars (defaults to the current BaZi year), plus a 流日 daily pillar date picker (defaults to today)
