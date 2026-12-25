/**
 * Boundary edge cases: pillar transitions land exactly on computed
 * astronomical instants (not on calendar dates), and the 60-day cycle
 * stays continuous across leap days.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateBaZi, dayPillarIndex, baziYearAt, yearPillarAt, monthPillarAt, hourPillar } from '../src/pillars.ts';
import { lichunInstant, solarTermInstant, jieBranchAt, jieTermInstants, equationOfTime, equationOfTimeAt } from '../src/solarTerms.ts';

describe('term boundaries', () => {
  it('year pillar switches exactly at the Lichun instant (2024-02-04 08:21 UTC)', () => {
    const instant = lichunInstant(2024);
    assert.ok(instant.toISOString().startsWith('2024-02-04T08:21'));
    // One minute before: still BaZi year 2023 (癸卯年).
    const before = calculateBaZi({
      date: '2024-02-04', time: '08:20', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '癸卯');
    // One minute after the instant's minute: BaZi year 2024 (甲辰年).
    const after = calculateBaZi({
      date: '2024-02-04', time: '08:22', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '甲辰');
  });

  it('year pillar switches exactly at the 2026 Lichun instant (2026-02-03 19:55 UTC)', () => {
    const instant = lichunInstant(2026);
    assert.ok(instant.toISOString().startsWith('2026-02-03T19:55'));
    // One minute before: still BaZi year 2025 (乙巳年).
    const before = calculateBaZi({
      date: '2026-02-03', time: '19:54', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '乙巳');
    // One minute after the instant's minute: BaZi year 2026 (丙午年).
    const after = calculateBaZi({
      date: '2026-02-03', time: '19:56', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '丙午');
  });

  it('year pillar switches exactly at the 2027 Lichun instant (2027-02-04 01:43 UTC)', () => {
    const instant = lichunInstant(2027);
    assert.ok(instant.toISOString().startsWith('2027-02-04T01:43'));
    // One minute before: still BaZi year 2026 (丙午年).
    const before = calculateBaZi({
      date: '2027-02-04', time: '01:42', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '丙午');
    // One minute after the instant's minute: BaZi year 2027 (丁未年).
    const after = calculateBaZi({
      date: '2027-02-04', time: '01:44', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '丁未');
  });

  it('year pillar switches exactly at the 2028 Lichun instant (2028-02-04 07:31 UTC)', () => {
    const instant = lichunInstant(2028);
    assert.ok(instant.toISOString().startsWith('2028-02-04T07:31'));
    // One minute before: still BaZi year 2027 (丁未年).
    const before = calculateBaZi({
      date: '2028-02-04', time: '07:30', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '丁未');
    // One minute after the instant's minute: BaZi year 2028 (戊申年).
    const after = calculateBaZi({
      date: '2028-02-04', time: '07:32', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '戊申');
  });

  it('year pillar switches exactly at the 2029 Lichun instant (2029-02-03 13:20 UTC)', () => {
    const instant = lichunInstant(2029);
    assert.ok(instant.toISOString().startsWith('2029-02-03T13:20'));
    // One minute before: still BaZi year 2028 (戊申年).
    const before = calculateBaZi({
      date: '2029-02-03', time: '13:19', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '戊申');
    // One minute after the instant's minute: BaZi year 2029 (己酉年).
    const after = calculateBaZi({
      date: '2029-02-03', time: '13:21', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '己酉');
  });

  it('year pillar switches exactly at the 2030 Lichun instant (2030-02-03 19:09 UTC)', () => {
    const instant = lichunInstant(2030);
    assert.ok(instant.toISOString().startsWith('2030-02-03T19:09'));
    // One minute before: still BaZi year 2029 (己酉年).
    const before = calculateBaZi({
      date: '2030-02-03', time: '19:08', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '己酉');
    // One minute after the instant's minute: BaZi year 2030 (庚戌年).
    const after = calculateBaZi({
      date: '2030-02-03', time: '19:10', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '庚戌');
  });

  it('year pillar switches exactly at the 2031 Lichun instant (2031-02-04 00:59 UTC)', () => {
    const instant = lichunInstant(2031);
    assert.ok(instant.toISOString().startsWith('2031-02-04T00:59'));
    // One minute before: still BaZi year 2030 (庚戌年).
    const before = calculateBaZi({
      date: '2031-02-04', time: '00:58', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '庚戌');
    // One minute after the instant's minute: BaZi year 2031 (辛亥年).
    const after = calculateBaZi({
      date: '2031-02-04', time: '01:00', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '辛亥');
  });

  it('year pillar switches exactly at the 2032 Lichun instant (2032-02-04 06:50 UTC)', () => {
    const instant = lichunInstant(2032);
    assert.ok(instant.toISOString().startsWith('2032-02-04T06:50'));
    // One minute before: still BaZi year 2031 (辛亥年).
    const before = calculateBaZi({
      date: '2032-02-04', time: '06:49', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '辛亥');
    // One minute after the instant's minute: BaZi year 2032 (壬子年).
    const after = calculateBaZi({
      date: '2032-02-04', time: '06:51', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '壬子');
  });

  it('year pillar switches exactly at the 2033 Lichun instant (2033-02-03 12:41 UTC)', () => {
    const instant = lichunInstant(2033);
    assert.ok(instant.toISOString().startsWith('2033-02-03T12:41'));
    // One minute before: still BaZi year 2032 (壬子年).
    const before = calculateBaZi({
      date: '2033-02-03', time: '12:40', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '壬子');
    // One minute after the instant's minute: BaZi year 2033 (癸丑年).
    const after = calculateBaZi({
      date: '2033-02-03', time: '12:42', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '癸丑');
  });

  it('year pillar switches exactly at the 2034 Lichun instant (2034-02-03 18:33 UTC)', () => {
    const instant = lichunInstant(2034);
    assert.ok(instant.toISOString().startsWith('2034-02-03T18:33'));
    // One minute before: still BaZi year 2033 (癸丑年).
    const before = calculateBaZi({
      date: '2034-02-03', time: '18:32', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '癸丑');
    // One minute after the instant's minute: BaZi year 2034 (甲寅年).
    const after = calculateBaZi({
      date: '2034-02-03', time: '18:34', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '甲寅');
  });

  it('year pillar switches exactly at the 2035 Lichun instant (2035-02-04 00:25 UTC)', () => {
    const instant = lichunInstant(2035);
    assert.ok(instant.toISOString().startsWith('2035-02-04T00:25'));
    // One minute before: still BaZi year 2034 (甲寅年).
    const before = calculateBaZi({
      date: '2035-02-04', time: '00:24', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '甲寅');
    // One minute after the instant's minute: BaZi year 2035 (乙卯年).
    const after = calculateBaZi({
      date: '2035-02-04', time: '00:26', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '乙卯');
  });

  it('year pillar switches exactly at the 2036 Lichun instant (2036-02-04 06:16 UTC)', () => {
    const instant = lichunInstant(2036);
    assert.ok(instant.toISOString().startsWith('2036-02-04T06:16'));
    // One minute before: still BaZi year 2035 (乙卯年).
    const before = calculateBaZi({
      date: '2036-02-04', time: '06:15', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '乙卯');
    // One minute after the instant's minute: BaZi year 2036 (丙辰年).
    const after = calculateBaZi({
      date: '2036-02-04', time: '06:17', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '丙辰');
  });

  it('year pillar switches exactly at the 2037 Lichun instant (2037-02-03 12:08 UTC)', () => {
    const instant = lichunInstant(2037);
    assert.ok(instant.toISOString().startsWith('2037-02-03T12:08'));
    // One minute before: still BaZi year 2036 (丙辰年).
    const before = calculateBaZi({
      date: '2037-02-03', time: '12:07', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '丙辰');
    // One minute after the instant's minute: BaZi year 2037 (丁巳年).
    const after = calculateBaZi({
      date: '2037-02-03', time: '12:09', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '丁巳');
  });

  it('year pillar switches exactly at the 2038 Lichun instant (2038-02-03 17:58 UTC)', () => {
    const instant = lichunInstant(2038);
    assert.ok(instant.toISOString().startsWith('2038-02-03T17:58'));
    // One minute before: still BaZi year 2037 (丁巳年).
    const before = calculateBaZi({
      date: '2038-02-03', time: '17:57', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '丁巳');
    // One minute after the instant's minute: BaZi year 2038 (戊午年).
    const after = calculateBaZi({
      date: '2038-02-03', time: '17:59', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '戊午');
  });

  it('year pillar switches exactly at the 2039 Lichun instant (2039-02-03 23:48 UTC)', () => {
    const instant = lichunInstant(2039);
    assert.ok(instant.toISOString().startsWith('2039-02-03T23:48'));
    // One minute before: still BaZi year 2038 (戊午年).
    const before = calculateBaZi({
      date: '2039-02-03', time: '23:47', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '戊午');
    // One minute after the instant's minute: BaZi year 2039 (己未年).
    const after = calculateBaZi({
      date: '2039-02-03', time: '23:49', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '己未');
  });

  it('year pillar switches exactly at the 2040 Lichun instant (2040-02-04 05:37 UTC)', () => {
    const instant = lichunInstant(2040);
    assert.ok(instant.toISOString().startsWith('2040-02-04T05:37'));
    // One minute before: still BaZi year 2039 (己未年).
    const before = calculateBaZi({
      date: '2040-02-04', time: '05:36', utcOffsetMinutes: 0,
    });
    assert.equal(before.year.hanzi, '己未');
    // One minute after the instant's minute: BaZi year 2040 (庚申年).
    const after = calculateBaZi({
      date: '2040-02-04', time: '05:38', utcOffsetMinutes: 0,
    });
    assert.equal(after.year.hanzi, '庚申');
  });

  it('month branch switches exactly at the Jingzhe instant (寅 → 卯)', () => {
    const instant = solarTermInstant(2024, 2).instant; // 惊蛰 opens 卯 month
    assert.ok(instant.toISOString().startsWith('2024-03-05T02:16'));
    const before = calculateBaZi({
      date: '2024-03-05', time: '02:15', utcOffsetMinutes: 0,
    });
    assert.equal(before.month.branch, 2); // 寅
    const after = calculateBaZi({
      date: '2024-03-05', time: '02:17', utcOffsetMinutes: 0,
    });
    assert.equal(after.month.branch, 3); // 卯
    // Direct instant-level check: the boundary is inclusive at the instant.
    assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), 2);
    assert.equal(jieBranchAt(instant), 3);
  });

  it('every jie term of 2024 switches the month branch at its instant', () => {
    // Generalizes the Jingzhe check above: month branches step through
    // 寅卯辰巳午未申酉戌亥子丑 in order, so the branch just before each
    // Jie instant is the previous one in that cycle.
    const terms = jieTermInstants(2024);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2025 switches the month branch at its instant', () => {
    // Same check for a non-leap year: the solver's day-of-year
    // approximations must not drift the boundary in a second year.
    const terms = jieTermInstants(2025);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2026 switches the month branch at its instant', () => {
    // Same check for the current year: the solver's day-of-year
    // approximations must not drift the boundary in a third year.
    const terms = jieTermInstants(2026);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2027 switches the month branch at its instant', () => {
    // Same check for next year: the solver's day-of-year
    // approximations must not drift the boundary in a fourth year.
    const terms = jieTermInstants(2027);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2028 switches the month branch at its instant', () => {
    // Same check for 2028, a leap year: the solver's day-of-year
    // approximations must not drift the boundary in a fifth year, and
    // the extra February day must not shift any later term.
    const terms = jieTermInstants(2028);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2029 switches the month branch at its instant', () => {
    // Same check for 2029, a non-leap year: the solver's day-of-year
    // approximations must not drift the boundary in a sixth year.
    const terms = jieTermInstants(2029);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2030 switches the month branch at its instant', () => {
    // Same check for 2030, a non-leap year: the solver's day-of-year
    // approximations must not drift the boundary in a seventh year.
    const terms = jieTermInstants(2030);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2031 switches the month branch at its instant', () => {
    // Same check for 2031, a non-leap year: the solver's day-of-year
    // approximations must not drift the boundary in an eighth year.
    const terms = jieTermInstants(2031);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2032 switches the month branch at its instant', () => {
    // Same check for 2032, a leap year: the solver's day-of-year
    // approximations must not drift the boundary in a ninth year.
    const terms = jieTermInstants(2032);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2033 switches the month branch at its instant', () => {
    // Same check for 2033, a non-leap year: the solver's day-of-year
    // approximations must not drift the boundary in a tenth year.
    const terms = jieTermInstants(2033);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2034 switches the month branch at its instant', () => {
    // Same check for 2034, the eleventh year out: the solver's
    // day-of-year approximations must not drift the boundary either.
    const terms = jieTermInstants(2034);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2035 switches the month branch at its instant', () => {
    // Same check for 2035, the twelfth year out: the solver's
    // day-of-year approximations must not drift the boundary either.
    const terms = jieTermInstants(2035);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2036 switches the month branch at its instant', () => {
    // Same check for 2036, the thirteenth year out: the solver's
    // day-of-year approximations must not drift the boundary either.
    const terms = jieTermInstants(2036);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2037 switches the month branch at its instant', () => {
    // Same check for 2037, the fourteenth year out: the solver's
    // day-of-year approximations must not drift the boundary either.
    const terms = jieTermInstants(2037);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2038 switches the month branch at its instant', () => {
    // Same check for 2038, the fifteenth year out: the solver's
    // day-of-year approximations must not drift the boundary either.
    const terms = jieTermInstants(2038);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2039 switches the month branch at its instant', () => {
    // Same check for 2039, the sixteenth year out: the solver's
    // day-of-year approximations must not drift the boundary either.
    const terms = jieTermInstants(2039);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });

  it('every jie term of 2040 switches the month branch at its instant', () => {
    // Same check for 2040, a leap year: the solver's day-of-year
    // approximations must not drift the boundary in a seventeenth
    // year, and the extra February day must not shift any later term.
    const terms = jieTermInstants(2040);
    assert.equal(terms.length, 12);
    for (const { term, instant } of terms) {
      assert.ok(term.branch !== undefined, term.name);
      const branch = term.branch;
      assert.equal(jieBranchAt(new Date(instant.getTime() - 1)), (branch + 11) % 12, term.name);
      assert.equal(jieBranchAt(instant), branch, term.name);
    }
  });
});

describe('baziYearAt', () => {
  it('returns the previous Gregorian year just before the Lichun instant', () => {
    const instant = lichunInstant(2024); // 2024-02-04 08:21 UTC
    assert.equal(baziYearAt(new Date(instant.getTime() - 60_000)), 2023);
  });

  it('returns the current Gregorian year just after the Lichun instant', () => {
    const instant = lichunInstant(2024);
    assert.equal(baziYearAt(new Date(instant.getTime() + 60_000)), 2024);
  });

  it('is inclusive exactly at the Lichun instant', () => {
    const instant = lichunInstant(2024);
    assert.equal(baziYearAt(instant), 2024);
  });

  it('rejects an invalid Date instead of returning NaN', () => {
    // An Invalid Date used to flow through as a NaN year (or, for
    // jieBranchAt, whichever branch happened to sort first).
    const bad = new Date(NaN);
    assert.throws(() => baziYearAt(bad), /Invalid instant/);
    assert.throws(() => yearPillarAt(bad), /Invalid instant/);
    assert.throws(() => monthPillarAt(bad), /Invalid instant/);
    assert.throws(() => jieBranchAt(bad), /Invalid instant/);
    assert.throws(() => equationOfTimeAt(bad), /Invalid Julian day/);
    assert.throws(() => equationOfTime(NaN), /Invalid Julian day/);
  });

  it('agrees with the year pillar of calculateBaZi across the boundary', () => {
    const before = calculateBaZi({ date: '2024-02-04', time: '08:20', utcOffsetMinutes: 0 });
    const after = calculateBaZi({ date: '2024-02-04', time: '08:22', utcOffsetMinutes: 0 });
    assert.equal(baziYearAt(new Date(Date.UTC(2024, 1, 4, 8, 20))), 2023);
    assert.equal(baziYearAt(new Date(Date.UTC(2024, 1, 4, 8, 22))), 2024);
    assert.equal(before.year.hanzi, '癸卯');
    assert.equal(after.year.hanzi, '甲辰');
  });
});

describe('timezone handling', () => {
  it('the same UTC instant gives the same year and month in any timezone', () => {
    // 2024-02-04 08:22 UTC is just after Lichun 2024: 甲辰 year in both views.
    const utc = calculateBaZi({ date: '2024-02-04', time: '08:22', utcOffsetMinutes: 0 });
    const beijing = calculateBaZi({ date: '2024-02-04', time: '16:22', utcOffsetMinutes: 480 });
    const newYork = calculateBaZi({ date: '2024-02-04', time: '03:22', utcOffsetMinutes: -300 });
    assert.equal(utc.year.hanzi, '甲辰');
    assert.equal(beijing.year.hanzi, utc.year.hanzi);
    assert.equal(newYork.year.hanzi, utc.year.hanzi);
    assert.equal(beijing.month.hanzi, utc.month.hanzi);
    assert.equal(newYork.month.hanzi, utc.month.hanzi);
    assert.equal(beijing.day.hanzi, utc.day.hanzi);
  });

  it('half and quarter hour offsets resolve the same UTC instant (India, Nepal, Newfoundland)', () => {
    // 2024-01-01 12:00 UTC seen from UTC+5:30 (17:30), UTC+5:45 (17:45),
    // and UTC-3:30 (08:30). Year, month and day follow the UTC instant;
    // the hour branch follows local clock time when no longitude is given.
    const utc = calculateBaZi({ date: '2024-01-01', time: '12:00', utcOffsetMinutes: 0 });
    const india = calculateBaZi({ date: '2024-01-01', time: '17:30', utcOffsetMinutes: 330 });
    const nepal = calculateBaZi({ date: '2024-01-01', time: '17:45', utcOffsetMinutes: 345 });
    const newfoundland = calculateBaZi({ date: '2024-01-01', time: '08:30', utcOffsetMinutes: -210 });
    for (const c of [india, nepal, newfoundland]) {
      assert.equal(c.year.hanzi, utc.year.hanzi);
      assert.equal(c.month.hanzi, utc.month.hanzi);
      assert.equal(c.day.hanzi, utc.day.hanzi);
    }
  });

  it('longitude corrected solar time agrees across half and quarter hour offsets', () => {
    // Same instant (2024-01-01 12:00 UTC) and same birthplace longitude:
    // the meridian now derives from each clock timezone's own offset,
    // so solar time — and all four pillars — must match.
    const utc = calculateBaZi({ date: '2024-01-01', time: '12:00', utcOffsetMinutes: 0, longitude: 77.2 });
    const india = calculateBaZi({ date: '2024-01-01', time: '17:30', utcOffsetMinutes: 330, longitude: 77.2 });
    const nepal = calculateBaZi({ date: '2024-01-01', time: '17:45', utcOffsetMinutes: 345, longitude: 77.2 });
    for (const c of [india, nepal]) {
      assert.equal(c.year.hanzi, utc.year.hanzi);
      assert.equal(c.month.hanzi, utc.month.hanzi);
      assert.equal(c.day.hanzi, utc.day.hanzi);
      assert.equal(c.hour.hanzi, utc.hour.hanzi);
    }
  });
});

describe('late zi hour (晚子时)', () => {
  it('rolls the day over at exactly 23:00, not one minute before', () => {
    const before = calculateBaZi({ date: '2024-01-01', time: '22:59' });
    assert.equal(before.day.hanzi, '甲子');
    assert.equal(before.hour.hanzi, '乙亥'); // 亥时 of the 甲 day
    const at = calculateBaZi({ date: '2024-01-01', time: '23:00' });
    assert.equal(at.day.hanzi, '乙丑'); // late 子时 belongs to the next day
    assert.equal(at.hour.hanzi, '丙子'); // 子时 stem from the new 乙 day stem
  });

  it('starts every hour branch at its boundary minute and not one minute before', () => {
    // Branch b starts at (b * 120 - 60) mod 1440: 子 23:00, 丑 01:00, …, 亥 21:00.
    // Day stem 甲, so the Five Rats rule gives stem index b mod 10 for each branch.
    const mod = (n: number, m: number): number => ((n % m) + m) % m;
    for (let b = 0; b < 12; b++) {
      const start = mod(b * 120 - 60, 1440);
      const at = hourPillar(0, start);
      assert.equal(at.branch, b, `branch ${b} starts at minute ${start}`);
      assert.equal(at.stem, b % 10, `branch ${b} stem follows the Five Rats rule`);
      const before = hourPillar(0, mod(start - 1, 1440));
      assert.equal(before.branch, mod(b - 1, 12), `minute ${start - 1} is still the previous branch`);
    }
  });

  it('rejects a bad day stem or solar minutes instead of guessing hai hour', () => {
    // NaN minutes fell through every boundary comparison to 亥, and a day
    // stem of 10 wrapped through the Five Rats rule to the 甲 row.
    for (const stem of [-1, 10, 1.5, NaN]) {
      assert.throws(() => hourPillar(stem, 720), /Invalid day stem/, String(stem));
    }
    for (const minutes of [NaN, Infinity, -Infinity]) {
      assert.throws(() => hourPillar(0, minutes), /Invalid solar minutes/, String(minutes));
    }
    // Out of day minutes still wrap, since solar correction can cross midnight.
    assert.equal(hourPillar(0, 1440).hanzi, hourPillar(0, 0).hanzi);
    assert.equal(hourPillar(0, -60).hanzi, hourPillar(0, 1380).hanzi);
  });

  it('switches the hour branch at exactly 01:00 (子 → 丑) without rolling the day', () => {
    const zi = calculateBaZi({ date: '2024-01-01', time: '00:59' });
    assert.equal(zi.day.hanzi, '甲子');
    assert.equal(zi.hour.hanzi, '甲子');
    const chou = calculateBaZi({ date: '2024-01-01', time: '01:00' });
    assert.equal(chou.day.hanzi, '甲子'); // early 子时 stays on the same day
    assert.equal(chou.hour.hanzi, '乙丑');
  });

  it('longitude correction can push clock time into late zi hour', () => {
    // 22:50 at 135°E on the 120°E meridian → solar ≈ 23:47 → next day.
    const c = calculateBaZi({
      date: '2024-01-01', time: '22:50', longitude: 135, meridian: 120,
    });
    assert.equal(c.day.hanzi, '乙丑');
    assert.equal(c.hour.hanzi, '丙子');
  });

  it('longitude correction can pull clock time back out of late zi hour', () => {
    // 23:10 at 105°E on the 120°E meridian → solar ≈ 22:07 → same day.
    const c = calculateBaZi({
      date: '2024-01-01', time: '23:10', longitude: 105, meridian: 120,
    });
    assert.equal(c.day.hanzi, '甲子');
    assert.equal(c.hour.hanzi, '乙亥');
  });
});

describe('input validation', () => {
  it('rejects a non numeric or out of range longitude with a clear error', () => {
    for (const longitude of [NaN, 181, -180.1, 999, Infinity]) {
      assert.throws(
        () => calculateBaZi({ date: '2024-01-01', time: '12:00', longitude }),
        /Invalid longitude/,
        `longitude ${longitude}`,
      );
    }
  });

  it('accepts the full physical longitude range, including the edges', () => {
    for (const longitude of [-180, -73.9, 0, 116.4, 180]) {
      const c = calculateBaZi({ date: '2024-01-01', time: '12:00', longitude, utcOffsetMinutes: 480 });
      assert.ok(c.day.hanzi.length === 2, `longitude ${longitude}`);
    }
    // Omitted longitude keeps the old clock-time behavior.
    const c = calculateBaZi({ date: '2024-01-01', time: '12:00' });
    assert.equal(c.hour.hanzi, '庚午');
  });

  it('rejects a non numeric or out of range clock timezone offset', () => {
    for (const utcOffsetMinutes of [NaN, -721, 841, 99999, Infinity]) {
      assert.throws(
        () => calculateBaZi({ date: '2024-01-01', time: '12:00', utcOffsetMinutes }),
        /Invalid UTC offset/,
        `offset ${utcOffsetMinutes}`,
      );
    }
  });

  it('rejects a non numeric or out of range clock meridian', () => {
    for (const meridian of [NaN, -181, 211, 999]) {
      assert.throws(
        () => calculateBaZi({ date: '2024-01-01', time: '12:00', meridian }),
        /Invalid meridian/,
        `meridian ${meridian}`,
      );
    }
  });

  it('still accepts the real world clock zones at the edges', () => {
    // UTC-12 and UTC+14 are the extremes of civil time.
    const west = calculateBaZi({ date: '2024-01-01', time: '12:00', utcOffsetMinutes: -720 });
    const east = calculateBaZi({ date: '2024-01-01', time: '12:00', utcOffsetMinutes: 840 });
    assert.equal(west.day.hanzi, '甲子');
    assert.equal(east.day.hanzi, '甲子');
  });
});

describe('leap-day continuity', () => {
  it('day pillars advance by exactly one across Feb 29', () => {
    const d28 = dayPillarIndex(2024, 2, 28);
    const d29 = dayPillarIndex(2024, 2, 29);
    const d01 = dayPillarIndex(2024, 3, 1);
    assert.equal(d29, (d28 + 1) % 60);
    assert.equal(d01, (d29 + 1) % 60);
  });

  it('day pillars advance by exactly one across a non-leap Feb 28 → Mar 1', () => {
    const d28 = dayPillarIndex(2023, 2, 28);
    const d01 = dayPillarIndex(2023, 3, 1);
    assert.equal(d01, (d28 + 1) % 60);
  });

  it('a Feb 29 birth resolves to the continuous 60-cycle day pillar', () => {
    const idx = dayPillarIndex(2024, 2, 29);
    const c = calculateBaZi({ date: '2024-02-29', time: '12:00' });
    assert.equal(c.day.stem, idx % 10);
    assert.equal(c.day.branch, idx % 12);
  });

  it('rejects impossible dates instead of rolling into the next month', () => {
    // Date.UTC rolls overflow forward, so 2023-02-29 used to return the
    // Mar 1 index and month 13 landed in the following January.
    for (const [y, m, d] of [
      [2023, 2, 29],
      [2024, 13, 1],
      [2024, 0, 1],
      [2024, 1, 32],
      [2024, 4, 31],
      [2024.5, 1, 1],
      [2024, 1, NaN],
    ] as const) {
      assert.throws(() => dayPillarIndex(y, m, d), /Invalid date/, `${y}-${m}-${d}`);
    }
  });

  it('rejects Feb 29 in century years not divisible by 400', () => {
    // 1900 and 2100 are not leap years under the Gregorian century rule.
    for (const date of ['1900-02-29', '2100-02-29']) {
      assert.throws(() => calculateBaZi({ date, time: '12:00' }), /Invalid date/);
    }
  });

  it('accepts Feb 29 in year 2000 and keeps the 60-cycle continuous', () => {
    // 2000 is divisible by 400, so it is a leap year.
    const d28 = dayPillarIndex(2000, 2, 28);
    const d29 = dayPillarIndex(2000, 2, 29);
    const d01 = dayPillarIndex(2000, 3, 1);
    assert.equal(d29, (d28 + 1) % 60);
    assert.equal(d01, (d29 + 1) % 60);
    const c = calculateBaZi({ date: '2000-02-29', time: '12:00' });
    assert.equal(c.day.stem, d29 % 10);
    assert.equal(c.day.branch, d29 % 12);
  });
});
