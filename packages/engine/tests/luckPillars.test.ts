/**
 * Luck-pillar and annual-pillar tests.
 *
 * Reference solar-term instants are the National Astronomical Observatory
 * of Japan's published 2024 almanac (JST = UTC+9); the start ages below are
 * derived from those instants via the 三天折合一岁 (3 days = 1 year) rule,
 * so tolerances are generous (±0.1 year ≈ ±7 hours of term error).
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  luckDirection,
  luckPillars,
  annualPillar,
  monthlyPillars,
  dailyPillar,
} from '../src/luckPillars.ts';
import { calculateBaZi, baziYearAt, yearPillarAt, monthPillarAt } from '../src/pillars.ts';

describe('luck direction', () => {
  it('阳男/阴女 forward, 阴男/阳女 backward', () => {
    assert.equal(luckDirection(0, 'male'), 'forward'); // 甲 (yang) 男
    assert.equal(luckDirection(0, 'female'), 'backward');
    assert.equal(luckDirection(1, 'female'), 'forward'); // 乙 (yin) 女
    assert.equal(luckDirection(1, 'male'), 'backward');
    assert.equal(luckDirection(8, 'male'), 'forward'); // 壬 (yang) 男
    assert.equal(luckDirection(9, 'female'), 'forward'); // 癸 (yin) 女
  });

  it('rejects a bad year stem or gender instead of guessing a direction', () => {
    // Stem 10 used to wrap to 甲 and any unknown gender read as backward,
    // so a caller bug silently flipped the whole luck pillar sequence.
    for (const stem of [-1, 10, 1.5, NaN]) {
      assert.throws(() => luckDirection(stem, 'male'), /Invalid year stem/, String(stem));
    }
    assert.throws(
      () => luckDirection(0, 'x' as never),
      /Invalid gender/,
    );
    assert.throws(
      () => luckPillars({ date: '2024-06-01', time: '12:00', gender: 'x' as never }),
      /Invalid gender/,
    );
  });
});

describe('luck pillars', () => {
  // Male born 2024-06-01 12:00 Beijing (UTC+8): 甲辰 year (yang) → forward.
  // Month pillar 己巳; next Jie is 芒种 2024-06-05 04:10 UTC →
  // (4d 10m)/3 ≈ 1.34 years.
  const maleInput = { date: '2024-06-01', time: '12:00', gender: 'male' as const };

  it('steps forward from the month pillar for a 阳男', () => {
    const chart = calculateBaZi(maleInput);
    assert.equal(chart.month.hanzi, '己巳');
    const luck = luckPillars(maleInput, 3);
    assert.equal(luck.length, 3);
    assert.equal(luck[0].direction, 'forward');
    assert.equal(luck[0].hanzi, '庚午');
    assert.equal(luck[1].hanzi, '辛未');
    assert.equal(luck[2].hanzi, '壬申');
    assert.ok(Math.abs(luck[0].startAge - 1.34) < 0.1, `startAge=${luck[0].startAge}`);
    assert.ok(Math.abs(luck[1].startAge - 11.34) < 0.1, `startAge=${luck[1].startAge}`);
  });

  it('steps backward from the month pillar for a 阳女', () => {
    // Female, same birth: backward. Previous Jie is 立夏 2024-05-05 00:10 UTC →
    // (27d 3h50m)/3 ≈ 9.05 years.
    const luck = luckPillars({ date: '2024-06-01', time: '12:00', gender: 'female' }, 2);
    assert.equal(luck[0].direction, 'backward');
    assert.equal(luck[0].hanzi, '戊辰');
    assert.equal(luck[1].hanzi, '丁卯');
    assert.ok(Math.abs(luck[0].startAge - 9.05) < 0.1, `startAge=${luck[0].startAge}`);
  });

  it('pins the exact backward start age from the previous jie', () => {
    // Female born 2024-06-15 12:00 UTC: 阳女 → backward, month pillar 庚午.
    // Previous Jie is 芒种 2024-06-05 ~04:06 UTC, so the first pillar starts
    // at (10d 7h54m) / 3 = 3.44 years, pinned exactly, not within tolerance.
    const luck = luckPillars(
      { date: '2024-06-15', time: '12:00', utcOffsetMinutes: 0, gender: 'female' },
      2,
    );
    assert.equal(luck[0].direction, 'backward');
    assert.equal(luck[0].hanzi, '己巳');
    assert.equal(luck[0].startAge, 3.44);
    assert.equal(luck[1].hanzi, '戊辰');
    assert.equal(luck[1].startAge, 13.44);
  });

  it('generates 8 pillars by default with 10-year steps', () => {
    const luck = luckPillars(maleInput);
    assert.equal(luck.length, 8);
    for (let i = 1; i < luck.length; i++) {
      assert.ok(
        Math.abs(luck[i].startAge - luck[i - 1].startAge - 10) < 1e-9,
        'pillars step by 10 years',
      );
    }
  });

  it('rejects invalid counts', () => {
    assert.throws(() => luckPillars(maleInput, 0), /positive integer/);
    assert.throws(() => luckPillars(maleInput, -2), /positive integer/);
    assert.throws(() => luckPillars(maleInput, 2.5), /positive integer/);
  });

  it('start ages stay within the 3 days 1 year scale across the year', () => {
    // The first start age is days-to-neighboring-Jie / 3; neighboring Jies
    // are at most ~31.5 days apart, so it must land in [0, 10.6) for every
    // birthday and direction. A window bug (e.g. picking a Jie a year off)
    // would blow past this bound.
    for (let t = Date.UTC(2024, 0, 1); t < Date.UTC(2025, 0, 1); t += 5 * 86_400_000) {
      const d = new Date(t);
      const date = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
      for (const gender of ['male', 'female'] as const) {
        const luck = luckPillars({ date, time: '12:00', utcOffsetMinutes: 0, gender });
        const first = luck[0].startAge;
        assert.ok(first >= 0 && first < 10.6, `${date} ${gender}: startAge=${first}`);
        for (let i = 1; i < luck.length; i++) {
          assert.ok(
            Math.abs(luck[i].startAge - luck[i - 1].startAge - 10) < 1e-9,
            `${date} ${gender}: pillars step by 10 years`,
          );
        }
      }
    }
  });
});

describe('annual pillars', () => {
  it('returns the ganzhi of a Gregorian year', () => {
    assert.equal(annualPillar(2024).hanzi, '甲辰');
    assert.equal(annualPillar(2025).hanzi, '乙巳');
    assert.equal(annualPillar(2023).hanzi, '癸卯');
    assert.equal(annualPillar(2000).hanzi, '庚辰');
  });

  it('rejects a non integer year', () => {
    assert.throws(() => annualPillar(2024.5), /must be an integer/);
    assert.throws(() => annualPillar(NaN), /must be an integer/);
  });

  it('annualPillar(baziYearAt(t)) always matches the chart year pillar', () => {
    // The web UI renders the flowing year as annualPillar(baziYearAt(now));
    // it must agree with yearPillarAt at every instant, especially around
    // the Lichun boundary where the BaZi year rolls over.
    for (const y of [1999, 2000, 2023, 2024, 2025, 2026, 2027]) {
      for (const d of [`${y}-01-15T00:00:00Z`, `${y}-02-03T12:00:00Z`, `${y}-02-05T00:00:00Z`, `${y}-06-01T00:00:00Z`]) {
        const t = new Date(d);
        assert.equal(
          annualPillar(baziYearAt(t)).hanzi,
          yearPillarAt(t).hanzi,
          `mismatch at ${d}`,
        );
      }
    }
  });
});

describe('monthly pillars', () => {
  it('lays out the twelve flowing months of a BaZi year', () => {
    // 2024 is 甲辰; Five Tigers (五虎遁) starts 甲 years at 丙寅.
    assert.deepEqual(
      monthlyPillars(2024).map((p) => p.hanzi),
      ['丙寅', '丁卯', '戊辰', '己巳', '庚午', '辛未', '壬申', '癸酉', '甲戌', '乙亥', '丙子', '丁丑'],
    );
    // 2025 is 乙巳; 乙 years start at 戊寅 and end at 己丑.
    const months2025 = monthlyPillars(2025);
    assert.equal(months2025.length, 12);
    assert.equal(months2025[0].hanzi, '戊寅');
    assert.equal(months2025[11].hanzi, '己丑');
  });

  it('agrees with monthPillarAt inside the year, lichun to xiaohan', () => {
    // Just after Lichun 2024 the month pillar is the first flowing month;
    // mid January 2025 is still the 2024 BaZi year, in its last month.
    assert.equal(monthPillarAt(new Date('2024-02-10T00:00:00Z')).hanzi, monthlyPillars(2024)[0].hanzi);
    assert.equal(monthPillarAt(new Date('2024-06-15T00:00:00Z')).hanzi, monthlyPillars(2024)[4].hanzi);
    assert.equal(monthPillarAt(new Date('2025-01-15T00:00:00Z')).hanzi, monthlyPillars(2024)[11].hanzi);
  });

  it('years five apart in stem share the same month sequence', () => {
    // 五虎遁 keys off year stem mod 5: 甲 (2024) and 己 (2029) both start 丙寅.
    assert.deepEqual(
      monthlyPillars(2029).map((p) => p.hanzi),
      monthlyPillars(2024).map((p) => p.hanzi),
    );
  });

  it('rejects a non integer year', () => {
    assert.throws(() => monthlyPillars(2024.5), /must be an integer/);
    assert.throws(() => monthlyPillars(NaN), /must be an integer/);
  });
});

describe('daily pillars', () => {
  it('steps through the 60 day cycle from the verified anchor', () => {
    assert.equal(dailyPillar('2024-01-01').hanzi, '甲子');
    assert.equal(dailyPillar('2024-01-02').hanzi, '乙丑');
    assert.equal(dailyPillar('2023-12-31').hanzi, '癸亥');
    // 60 days after the anchor the cycle repeats; in leap year 2024
    // that lands on March 1, so the leap day is counted, not skipped.
    assert.equal(dailyPillar('2024-02-29').hanzi, '癸亥');
    assert.equal(dailyPillar('2024-03-01').hanzi, '甲子');
  });

  it('agrees with the chart day pillar at noon', () => {
    for (const date of ['1999-12-31', '2000-02-29', '2024-06-15', '2026-12-28']) {
      const chart = calculateBaZi({ date, time: '12:00', utcOffsetMinutes: 0 });
      assert.equal(dailyPillar(date).hanzi, chart.day.hanzi, date);
    }
  });

  it('rejects malformed and impossible dates', () => {
    assert.throws(() => dailyPillar('2024/01/01'), /expected YYYY-MM-DD/);
    assert.throws(() => dailyPillar('2023-02-29'), /not a real calendar date/);
    assert.throws(() => dailyPillar('2024-13-01'), /not a real calendar date/);
  });
});
