/**
 * Engine tests. Date expectations were verified against published perpetual
 * calendars (万年历): 2024-01-01 = 癸卯年 甲子月 甲子日.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateBaZi, dayPillarIndex, makePillar } from '../src/pillars.ts';
import { ganzhiHanzi } from '../src/cycle.ts';
import { tenGod } from '../src/tenGods.ts';

describe('four pillars', () => {
  it('2024-01-01 12:00 → 癸卯年 甲子月 甲子日 庚午时', () => {
    const c = calculateBaZi({ date: '2024-01-01', time: '12:00' });
    assert.equal(c.year.hanzi, '癸卯');
    assert.equal(c.month.hanzi, '甲子');
    assert.equal(c.day.hanzi, '甲子');
    assert.equal(c.hour.hanzi, '庚午');
    assert.equal(c.dayMaster, 0); // 甲
  });

  it('advances the day pillar through the 60-day cycle', () => {
    assert.equal(ganzhiHanzi(dayPillarIndex(2024, 1, 2)), '乙丑');
    assert.equal(ganzhiHanzi(dayPillarIndex(2024, 1, 10)), '癸酉');
    assert.equal(ganzhiHanzi(dayPillarIndex(2023, 12, 31)), '癸亥');
  });

  it('switches year and month pillars at Lichun (立春 ≈ Feb 4)', () => {
    const before = calculateBaZi({ date: '2024-02-03', time: '12:00' });
    assert.equal(before.year.hanzi, '癸卯');
    assert.equal(before.month.hanzi, '乙丑');
    const after = calculateBaZi({ date: '2024-02-10', time: '12:00' });
    assert.equal(after.year.hanzi, '甲辰');
    assert.equal(after.month.hanzi, '丙寅');
  });

  it('switches year and month pillars at the exact Lichun instant (2024-02-04 16:27 Beijing)', () => {
    // Published Lichun 2024: 16:27 Beijing time. 16:00 is still 癸卯年/乙丑月…
    const before = calculateBaZi({ date: '2024-02-04', time: '16:00' });
    assert.equal(before.year.hanzi, '癸卯');
    assert.equal(before.month.hanzi, '乙丑');
    // …17:00 has crossed into 甲辰年/丙寅月.
    const after = calculateBaZi({ date: '2024-02-04', time: '17:00' });
    assert.equal(after.year.hanzi, '甲辰');
    assert.equal(after.month.hanzi, '丙寅');
  });

  it('steps month stems through the five tigers rule for a yi year', () => {
    // BaZi year 2025 is 乙巳, so the five tigers rule starts the year at
    // 戊寅 and steps one stem per month: 戊寅 己卯 庚辰 辛巳 壬午 癸未
    // 甲申 乙酉 丙戌 丁亥 戊子 己丑. Mid-month dates keep every sample
    // clear of the jie boundaries.
    const expected = [
      ['2025-02-15', '戊寅'], ['2025-03-15', '己卯'], ['2025-04-15', '庚辰'],
      ['2025-05-15', '辛巳'], ['2025-06-15', '壬午'], ['2025-07-15', '癸未'],
      ['2025-08-15', '甲申'], ['2025-09-15', '乙酉'], ['2025-10-15', '丙戌'],
      ['2025-11-15', '丁亥'], ['2025-12-15', '戊子'], ['2026-01-15', '己丑'],
    ];
    for (const [date, month] of expected) {
      const c = calculateBaZi({ date, time: '12:00', utcOffsetMinutes: 0 });
      assert.equal(c.year.hanzi, '乙巳', date);
      assert.equal(c.month.hanzi, month, date);
    }
  });

  it('starts the five tigers rule at the right stem for every year stem group', () => {
    // The 寅月 stem depends only on the year stem group (五虎遁):
    // 甲/己 → 丙寅, 乙/庚 → 戊寅, 丙/辛 → 庚寅, 丁/壬 → 壬寅,
    // 戊/癸 → 甲寅. One mid February sample per year stem, 2024–2033,
    // covers all ten stems and all five groups.
    const expected = [
      ['2024-02-15', '甲辰', '丙寅'], ['2025-02-15', '乙巳', '戊寅'],
      ['2026-02-15', '丙午', '庚寅'], ['2027-02-15', '丁未', '壬寅'],
      ['2028-02-15', '戊申', '甲寅'], ['2029-02-15', '己酉', '丙寅'],
      ['2030-02-15', '庚戌', '戊寅'], ['2031-02-15', '辛亥', '庚寅'],
      ['2032-02-15', '壬子', '壬寅'], ['2033-02-15', '癸丑', '甲寅'],
    ];
    for (const [date, year, month] of expected) {
      const c = calculateBaZi({ date, time: '12:00', utcOffsetMinutes: 0 });
      assert.equal(c.year.hanzi, year, date);
      assert.equal(c.month.hanzi, month, date);
    }
  });

  it('steps the five tigers rule one stem on into the mao month for every year stem group', () => {
    // The 卯月 stem is the 寅月 stem stepped one on (五虎遁): 甲/己 →
    // 丁卯, 乙/庚 → 己卯, 丙/辛 → 辛卯, 丁/壬 → 癸卯, 戊/癸 → 乙卯.
    // One mid March sample per year stem, 2024–2033, covers all ten
    // stems and checks the month order stepping, not just the start.
    const expected = [
      ['2024-03-15', '甲辰', '丁卯'], ['2025-03-15', '乙巳', '己卯'],
      ['2026-03-15', '丙午', '辛卯'], ['2027-03-15', '丁未', '癸卯'],
      ['2028-03-15', '戊申', '乙卯'], ['2029-03-15', '己酉', '丁卯'],
      ['2030-03-15', '庚戌', '己卯'], ['2031-03-15', '辛亥', '辛卯'],
      ['2032-03-15', '壬子', '癸卯'], ['2033-03-15', '癸丑', '乙卯'],
    ];
    for (const [date, year, month] of expected) {
      const c = calculateBaZi({ date, time: '12:00', utcOffsetMinutes: 0 });
      assert.equal(c.year.hanzi, year, date);
      assert.equal(c.month.hanzi, month, date);
    }
  });

  it('rolls the day over at 23:00 (late 子时 belongs to the next day)', () => {
    const c = calculateBaZi({ date: '2024-01-01', time: '23:30' });
    assert.equal(c.day.hanzi, '乙丑');
    assert.equal(c.hour.hanzi, '丙子');
  });

  it('keeps early 子时 (00:00–01:00) on the same day', () => {
    const c = calculateBaZi({ date: '2024-01-01', time: '00:30' });
    assert.equal(c.day.hanzi, '甲子');
    assert.equal(c.hour.hanzi, '甲子');
  });

  it('applies true-solar-time correction from longitude', () => {
    // 01:05 at 116°E on the 120°E meridian → solar 00:49 → 子时, not 丑时
    const c = calculateBaZi({ date: '2024-01-01', time: '01:05', longitude: 116, meridian: 120 });
    assert.equal(c.hour.hanzi, '甲子');
  });
});

describe('ten gods', () => {
  it('computes all ten relations against day master 甲', () => {
    const cases: Array<[number, string]> = [
      [0, '比肩'], [1, '劫财'],
      [2, '食神'], [3, '伤官'],
      [4, '偏财'], [5, '正财'],
      [6, '七杀'], [7, '正官'],
      [8, '偏印'], [9, '正印'],
    ];
    for (const [stem, expected] of cases) {
      assert.equal(tenGod(0, stem), expected);
    }
  });

  it('rejects out of range stem indexes with a clear error', () => {
    // These used to crash on STEMS[stem].polarity with a TypeError.
    for (const bad of [-1, 10, 0.5, NaN]) {
      assert.throws(() => tenGod(bad, 0), /Invalid day master/, String(bad));
      assert.throws(() => tenGod(0, bad), /Invalid stem/, String(bad));
    }
  });
});

describe('input validation', () => {
  it('rejects impossible calendar dates', () => {
    for (const date of ['2024-13-01', '2024-00-10', '2023-02-29', '2024-02-30', '2024-04-31']) {
      assert.throws(() => calculateBaZi({ date, time: '12:00' }), /Invalid date/);
    }
  });

  it('rejects malformed date/time strings', () => {
    assert.throws(() => calculateBaZi({ date: '2024-1-1', time: '12:00' }), /Invalid date/);
    assert.throws(() => calculateBaZi({ date: 'not-a-date', time: '12:00' }), /Invalid date/);
    assert.throws(() => calculateBaZi({ date: '2024-01-01', time: '9:00' }), /Invalid time/);
    assert.throws(() => calculateBaZi({ date: '2024-01-01', time: '25:00' }), /Invalid time/);
    assert.throws(() => calculateBaZi({ date: '2024-01-01', time: '12:60' }), /Invalid time/);
  });

  it('accepts Feb 29 on leap years', () => {
    const c = calculateBaZi({ date: '2024-02-29', time: '12:00' });
    assert.equal(c.day.hanzi, '癸亥');
  });

  it('rejects out-of-range pillar indexes with a clear error', () => {
    // makePillar used to crash on `STEMS[stem].hanzi` with
    // "Cannot read properties of undefined (reading 'hanzi')".
    for (const [stem, branch] of [[10, 0], [-1, 0], [1.5, 0]] as const) {
      assert.throws(() => makePillar(stem, branch), /Invalid stem/);
    }
    for (const [stem, branch] of [[0, 12], [0, -1], [0, 2.5]] as const) {
      assert.throws(() => makePillar(stem, branch), /Invalid branch/);
    }
  });
});

describe('chart reading', () => {
  it('annotates each pillar stem with its ten god vs the day master', async () => {
    const { readChart } = await import('../src/reading.ts');
    // 2024-01-01 12:00 → 癸卯年 甲子月 甲子日 庚午时, day master 甲
    const r = readChart({ date: '2024-01-01', time: '12:00' });
    assert.equal(r.dayMasterHanzi, '甲');
    assert.equal(r.year.hanzi, '癸卯');
    assert.equal(r.year.tenGod, '正印'); // 癸水生甲木,异性 → 正印
    assert.equal(r.day.tenGod, '比肩'); // 甲见甲 → 比肩
    assert.equal(r.hour.hanzi, '庚午');
    assert.equal(r.hour.tenGod, '七杀'); // 庚金克甲木,同性 → 七杀
  });

  it('annotates hidden stems (藏干) with ten gods vs the day master', async () => {
    const { readChart } = await import('../src/reading.ts');
    // 2024-01-01 12:00, day master 甲:
    // 卯藏乙 → 劫财; 子藏癸 → 正印; 午藏丁己 → 伤官, 正财
    const r = readChart({ date: '2024-01-01', time: '12:00' });
    assert.deepEqual(r.year.hiddenGods, ['劫财']); // 癸卯
    assert.deepEqual(r.month.hiddenGods, ['正印']); // 甲子
    assert.deepEqual(r.day.hiddenGods, ['正印']); // 甲子
    assert.deepEqual(r.hour.hiddenGods, ['伤官', '正财']); // 庚午
  });
});
