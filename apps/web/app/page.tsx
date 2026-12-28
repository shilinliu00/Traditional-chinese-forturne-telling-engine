'use client';

import { useEffect, useState } from 'react';
import {
  calculateBaZi,
  birthInstantUtc,
  readChart,
  evaluateRules,
  encodeShareParams,
  decodeShareParams,
  elementBalance,
  luckPillars,
  dayMasterStrength,
  favorableElements,
  annualPillar,
  monthlyPillars,
  dailyPillar,
  baziYearAt,
  tenGod,
  nayinOf,
  personalityTraits,
  countTenGods,
  TEN_GOD_INFO,
  STEMS,
  BRANCHES,
  type BaZiChart,
  type ChartReading,
  type PillarReading,
  type RuleHit,
  type Gender,
  type LuckPillar,
  type Element,
  type StrengthResult,
  type FavorableResult,
  type PersonalityTrait,
  type TenGod,
} from '@bazi/engine';

const ELEMENT_HANZI: Record<Element, string> = {
  Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水',
};

type Lang = 'en' | 'zh';

const STR: Record<Lang, Record<string, string>> = {
  en: {
    title: 'BaZi Calculator · 八字排盘',
    subtitle: 'Four Pillars of Destiny with astronomical solar terms — enter a birth moment, get the full chart.',
    toggle: '中文',
    birthDetails: 'Birth details',
    birthDate: 'Birth date',
    birthTime: 'Birth time (clock)',
    timezone: 'Clock timezone (UTC offset)',
    longitude: 'Birthplace longitude °E (solar-time correction)',
    male: 'Male 男',
    female: 'Female 女',
    calculate: 'Calculate 排盘',
    copyLink: 'Copy share link',
    linkCopied: 'Share link copied to clipboard.',
    copyManually: 'Clipboard unavailable — copy this link manually:',
    fourPillars: 'Four pillars 四柱',
    dayMaster: 'Day Master 日主',
    tenGods: 'Ten Gods 十神 · stems and hidden stems',
    structure: 'Chart structure 合冲刑害破',
    strength: 'Day Master strength 旺衰 · favorable elements 喜用',
    personality: 'Dominant temperaments 性格',
    balance: 'Five-element balance 五行 (stems + branches)',
    luck: 'Luck pillars 大运',
    forward: '顺行 forward',
    backward: '逆行 backward',
    annual: 'Annual pillar 流年',
    monthly: 'Monthly pillars 流月',
    monthlyNote: 'The twelve flowing months of the inspected year, 寅月 from Lichun through 丑月 from Xiaohan; each month opens at its Jie (节) term.',
    daily: 'Daily pillar 流日',
    inspectDate: 'Date to inspect',
    dailyNote: 'The flowing day follows the continuous 60 day cycle by calendar date; no late 子时 rollover is applied here.',
    inspectYear: 'Year to inspect',
    pillarYear: 'Year 年柱',
    pillarMonth: 'Month 月柱',
    pillarDay: 'Day 日柱',
    pillarHour: 'Hour 时柱',
    noStructure: 'No stem combinations, branch combinations, clashes, punishments, harms, or breaks 合/冲/刑/害/破 found in this chart.',
    favorable: '喜神 favorable',
    unfavorable: '忌神 unfavorable',
    seasonal: '调候 seasonal',
    strengthNote: 'First-order 扶抑 + 调候 aid from the strength verdict — ',
    score: 'score',
    noPersonality: 'No Ten God data to read.',
    personalityNote: 'Top Ten Gods by count across pillar stems and hidden stems — conventional shorthand hints, not predictions. Expression follows the Day Master strength verdict.',
    tenGodsNote: 'Counts the four pillar stems plus every hidden stem （藏干） in the four branches, each resolved against the Day Master.',
    fromYears: 'from',
    years: 'yrs',
    luckNote: 'Start ages use the 三天折合一岁 rule (3 days = 1 year) from the birth moment to the neighboring Jie (节) term instant.',
    vsDayMaster: 'vs Day Master',
    annualNote: 'The flowing year begins at Lichun (立春), not January 1.',
    pageNote: 'Year and month pillars switch at astronomical solar-term instants (computed from the sun\'s apparent ecliptic longitude, accurate to a few minutes). Day and hour pillars use true local solar time from birthplace longitude: the longitude meridian correction plus the equation of time (up to ±16 minutes, Meeus ch. 28) both apply.',
  },
  zh: {
    title: '八字排盘',
    subtitle: '以天文节气排八字——输入出生时刻，得到完整命盘。',
    toggle: 'English',
    birthDetails: '出生信息',
    birthDate: '出生日期',
    birthTime: '出生时间',
    timezone: '时区（UTC 偏移）',
    longitude: '出生地经度 °E（真太阳时校正）',
    male: '男',
    female: '女',
    calculate: '排盘',
    copyLink: '复制分享链接',
    linkCopied: '分享链接已复制到剪贴板。',
    copyManually: '剪贴板不可用——请手动复制此链接：',
    fourPillars: '四柱',
    dayMaster: '日主',
    tenGods: '十神',
    structure: '格局 合冲刑害破',
    strength: '旺衰 · 喜用',
    personality: '性格',
    balance: '五行平衡',
    luck: '大运',
    forward: '顺行',
    backward: '逆行',
    annual: '流年',
    monthly: '流月',
    monthlyNote: '所查年份的十二个流月，自立春寅月至小寒丑月；每月自其节令开始。',
    daily: '流日',
    inspectDate: '查看日期',
    dailyNote: '流日按公历日期走六十甲子连续循环；此处不做晚子时换日。',
    inspectYear: '查看年份',
    pillarYear: '年柱',
    pillarMonth: '月柱',
    pillarDay: '日柱',
    pillarHour: '时柱',
    noStructure: '本命盘未见干支合、冲、刑、害、破。',
    favorable: '喜神',
    unfavorable: '忌神',
    seasonal: '调候',
    strengthNote: '依旺衰给出的扶抑加调候参考——',
    score: '得分',
    noPersonality: '暂无十神数据。',
    personalityNote: '按四柱天干与藏干中出现次数最多的十神排列——传统性格速记，非断语。表达方式依日主旺衰而定。',
    tenGodsNote: '统计四柱天干与四地支全部藏干，按日主定十神。',
    fromYears: '自',
    years: '岁起',
    luckNote: '起运年龄按三天折合一岁，从出生时刻到相邻节令推算。',
    vsDayMaster: '对日主',
    annualNote: '流年从立春开始，不是从1月1日。',
    pageNote: '年柱与月柱按天文节气时刻切换（由太阳视黄经计算，误差数分钟）。日柱与时柱使用出生地经度换算的真太阳时：经度时差校正加均时差（最大约±16分钟，Meeus 第28章）两者都适用。',
  },
};

const PILLAR_KEYS = ['year', 'month', 'day', 'hour'] as const;

/** STR dictionary key for a pillar label: 'year' -> t.pillarYear. */
function pillarLabel(t: Record<string, string>, key: string): string {
  return t[`pillar${key[0].toUpperCase()}${key.slice(1)}`];
}

/** Render a decimal UTC offset as UTC+5:45; whole hours stay UTC+8. */
function formatUtcOffset(o: string): string {
  const sign = o.startsWith('-') ? '-' : '+';
  const abs = Math.abs(Number(o));
  const hours = Math.floor(abs);
  const minutes = Math.round((abs - hours) * 60);
  return minutes === 0 ? `UTC${sign}${hours}` : `UTC${sign}${hours}:${String(minutes).padStart(2, '0')}`;
}

function StructureCard({ hits, t }: { hits: RuleHit[]; t: Record<string, string> }) {
  return (
    <div className="card">
      <h2>{t.structure}</h2>
      {hits.length === 0 ? (
        <p className="meta">{t.noStructure}</p>
      ) : (
        <ul className="rule-list">
          {hits.map((hit, i) => (
            <li key={i}>
              <b>{hit.name}</b> · {hit.pattern}
              <span className="meta">
                {' '}({hit.pillars.map((p) => pillarLabel(t, p)).join('、')} · {hit.factors.join('，')})
              </span>
              <span className="meta"> — {hit.source}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StrengthCard({ strength, favorable, t }: {
  strength: StrengthResult; favorable: FavorableResult; t: Record<string, string>;
}) {
  return (
    <div className="card">
      <h2>{t.strength}</h2>
      <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0.25rem 0' }}>
        日主 {strength.dayMasterHanzi}（{ELEMENT_HANZI[strength.element]}）· {strength.verdictHanzi}
        <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--muted)' }}>
          {' '}{t.score} {strength.score} / {strength.max}
        </span>
      </p>
      <ul className="rule-list">
        {strength.criteria.map((c) => (
          <li key={c.name}>
            <b>{c.name}</b> +{c.points}
            <span className="meta"> — {c.factors.join('；')}</span>
          </li>
        ))}
      </ul>
      {favorable.favorable.length > 0 && (
        <p>
          <b>{t.favorable}:</b>{' '}
          {favorable.favorable.map((a) => `${ELEMENT_HANZI[a.element]} ${a.element}`).join('、')}
          <span className="meta"> — {favorable.favorable.map((a) => a.reason).join('；')}</span>
        </p>
      )}
      {favorable.unfavorable.length > 0 && (
        <p>
          <b>{t.unfavorable}:</b>{' '}
          {favorable.unfavorable.map((a) => `${ELEMENT_HANZI[a.element]} ${a.element}`).join('、')}
          <span className="meta"> — {favorable.unfavorable.map((a) => a.reason).join('；')}</span>
        </p>
      )}
      <p>
        <b>{t.seasonal}:</b>{' '}
        {favorable.seasonal.element
          ? `${ELEMENT_HANZI[favorable.seasonal.element]} ${favorable.seasonal.element}`
          : '—'}
        <span className="meta"> — {favorable.seasonal.reason}</span>
      </p>
      <p className="meta">{t.strengthNote}{favorable.source}.</p>
    </div>
  );
}

function PersonalityCard({ traits, t, lang }: {
  traits: PersonalityTrait[]; t: Record<string, string>; lang: Lang;
}) {
  return (
    <div className="card">
      <h2>{t.personality}</h2>
      {traits.length === 0 ? (
        <p className="meta">{t.noPersonality}</p>
      ) : (
        <ul className="rule-list">
          {traits.map((tr) => (
            <li key={tr.god}>
              <b>{tr.god} · {lang === 'zh' ? tr.pinyin : tr.english}</b> × {tr.count}
              <span className="meta">
                {' '}— {tr.keywords.join(' · ')} · {tr.keywordsZh.join('、')}
                {' '}({tr.expression} {tr.expressionZh})
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="meta">{t.personalityNote}</p>
    </div>
  );
}

function PillarCard({ reading, label, highlight }: {
  reading: PillarReading; label: string; highlight?: boolean;
}) {
  const stem = STEMS[reading.stem];
  const branch = BRANCHES[reading.branch];
  const god = reading.tenGod;
  return (
    <div className={`pillar${highlight ? ' daymaster' : ''}`}>
      <div className="pname">{label}</div>
      <div className="hanzi">{reading.hanzi}</div>
      <div className="pinyin">{stem.pinyin} {branch.pinyin}</div>
      <div className="god">{god} · {TEN_GOD_INFO[god].english}</div>
      <div className="nayin">纳音 {reading.nayin.name} ({ELEMENT_HANZI[reading.nayin.element]})</div>
      <div className="hidden-stems">
        藏干 {branch.hiddenStems.map((s, i) => (
          <span key={s}>
            <b>{STEMS[s].hanzi}</b> {reading.hiddenGods[i]}{' '}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [lang, setLang] = useState<Lang>('en');
  const t = STR[lang];
  const [date, setDate] = useState('2000-06-15');
  const [time, setTime] = useState('12:00');
  const [utcOffset, setUtcOffset] = useState('8');
  const [longitude, setLongitude] = useState('120');
  const [gender, setGender] = useState<Gender>('male');
  const [annualYear, setAnnualYear] = useState(String(baziYearAt(new Date())));
  const [dailyDate, setDailyDate] = useState(() => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  });
  const [result, setResult] = useState<{
    chart: BaZiChart; reading: ChartReading; structure: RuleHit[]; luck: LuckPillar[]; ageYears: number;
    strength: StrengthResult; favorable: FavorableResult; personality: PersonalityTrait[];
  } | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function computeWith(d: string, tm: string, uo: string, lon: string, g: Gender) {
    try {
      const input = {
        date: d,
        time: tm,
        longitude: lon.trim() === '' ? undefined : Number(lon),
        utcOffsetMinutes: Number(uo) * 60,
      };
      const chart: BaZiChart = calculateBaZi(input);
      const reading: ChartReading = readChart(input);
      const structure: RuleHit[] = evaluateRules(chart);
      const luck: LuckPillar[] = luckPillars({ ...input, gender: g });
      const strength: StrengthResult = dayMasterStrength(chart);
      const favorable: FavorableResult = favorableElements(chart);
      const personality: PersonalityTrait[] = personalityTraits(reading, strength.verdict);
      const now = new Date();
      const ageYears = (now.getTime() - birthInstantUtc(input).getTime()) / 31_557_600_000;
      setError('');
      setResult({ chart, reading, structure, luck, ageYears, strength, favorable, personality });
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    computeWith(date, time, utcOffset, longitude, gender);
  }

  // Prefill the form from a share link, and run the chart right away.
  useEffect(() => {
    const params = decodeShareParams(window.location.search);
    if (!params) return;
    setDate(params.date);
    setTime(params.time);
    setUtcOffset(String(params.utcOffset));
    setLongitude(params.longitude === undefined ? '' : String(params.longitude));
    setGender(params.gender);
    setLang(params.lang);
    computeWith(
      params.date,
      params.time,
      String(params.utcOffset),
      params.longitude === undefined ? '' : String(params.longitude),
      params.gender,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleCopyLink() {
    const lon = longitude.trim();
    let params: string;
    try {
      params = encodeShareParams({
        date,
        time,
        utcOffset: Number(utcOffset),
        longitude: lon === '' ? undefined : Number(lon),
        gender,
        lang,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      return;
    }
    const link = `${window.location.origin}${window.location.pathname}?${params}`;
    // navigator.clipboard is missing in insecure contexts (plain http);
    // the prompt fallback must not claim the link was copied.
    const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : undefined;
    if (clipboard?.writeText) {
      clipboard
        .writeText(link)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => {
          window.prompt(t.copyManually, link);
        });
    } else {
      window.prompt(t.copyManually, link);
    }
  }

  const offsets: string[] = [];
  for (let q = -48; q <= 56; q++) offsets.push(String(q / 4)); // -12..14 in quarter hours

  const godCounts: Array<{ god: TenGod; count: number }> = result
    ? (Object.keys(TEN_GOD_INFO) as TenGod[])
        .map((g) => ({ god: g, count: countTenGods(result.reading)[g] }))
        .filter((x) => x.count > 0)
    : [];

  // The annual pillar shown below follows the picked year, not just the
  // current flowing year; a bad year falls back to the current BaZi year.
  const inspectedYear = (() => {
    const n = Number(annualYear);
    return Number.isInteger(n) ? n : baziYearAt(new Date());
  })();
  const inspectedAnnual = annualPillar(inspectedYear);
  const inspectedMonths = monthlyPillars(inspectedYear);
  // A half typed date in the picker decodes to nothing, not a crash.
  const inspectedDaily = (() => {
    try {
      return dailyPillar(dailyDate);
    } catch {
      return null;
    }
  })();

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>{t.title}</h1>
        <button
          type="button"
          onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
          style={{ height: 'fit-content', padding: '0.4rem 0.9rem' }}
        >
          {t.toggle}
        </button>
      </div>
      <p className="subtitle">
        {t.subtitle}
      </p>

      <div className="card">
        <h2>{t.birthDetails}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field">
              <label>{t.birthDate}</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div className="field">
              <label>{t.birthTime}</label>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
            </div>
            <div className="field">
              <label>{t.timezone}</label>
              <select value={utcOffset} onChange={(e) => setUtcOffset(e.target.value)}>
                {offsets.map((o) => (
                  <option key={o} value={o}>
                    {formatUtcOffset(o)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>{t.longitude}</label>
              <input
                type="number" step="0.1" min="-180" max="180"
                value={longitude} onChange={(e) => setLongitude(e.target.value)}
                placeholder="120"
              />
            </div>
            <div className="radio-row">
              <label><input type="radio" checked={gender === 'male'} onChange={() => setGender('male')} /> {t.male}</label>
              <label><input type="radio" checked={gender === 'female'} onChange={() => setGender('female')} /> {t.female}</label>
            </div>
          </div>
          <button className="primary" type="submit">{t.calculate}</button>
          <button type="button" onClick={handleCopyLink} style={{ marginLeft: '0.5rem' }}>
            {copied ? t.linkCopied : t.copyLink}
          </button>
        </form>
        {error && <p style={{ color: '#a33' }}>{error}</p>}
      </div>

      {result && (
        <>
          <div className="card">
            <h2>
              {t.fourPillars} · {t.dayMaster}{' '}
              {STEMS[result.chart.dayMaster].hanzi} ({STEMS[result.chart.dayMaster].pinyin})
            </h2>
            <div className="pillars">
              {PILLAR_KEYS.map((key) => (
                <PillarCard
                  key={key}
                  reading={result.reading[key]}
                  label={pillarLabel(t, key)}
                  highlight={key === 'day'}
                />
              ))}
            </div>
          </div>

          <div className="card">
            <h2>{t.tenGods}</h2>
            <div className="element-bar">
              {godCounts.map(({ god, count }) => (
                <span key={god} className="element-chip">
                  {god} {lang === 'zh' ? TEN_GOD_INFO[god].pinyin : TEN_GOD_INFO[god].english} × {count}
                </span>
              ))}
            </div>
            <p className="meta">{t.tenGodsNote}</p>
          </div>

          <StructureCard hits={result.structure} t={t} />

          <StrengthCard strength={result.strength} favorable={result.favorable} t={t} />

          <PersonalityCard traits={result.personality} t={t} lang={lang} />

          <div className="card">
            <h2>{t.balance}</h2>
            <div className="element-bar">
              {(Object.keys(ELEMENT_HANZI) as Element[]).map((el) => (
                <span key={el} className="element-chip">
                  {ELEMENT_HANZI[el]} {el} × {elementBalance(result.chart)[el]}
                </span>
              ))}
            </div>
          </div>

          <div className="card">
            <h2>
              {t.luck} · {result.luck[0].direction === 'forward' ? t.forward : t.backward}
            </h2>
            <div className="luck-list">
              {result.luck.map((lp, i) => {
                const next = result.luck[i + 1];
                const current = result.ageYears >= lp.startAge && (!next || result.ageYears < next.startAge);
                return (
                  <div key={i} className={`luck-item${current ? ' current' : ''}`}>
                    <div className="hanzi">{lp.hanzi}</div>
                    <div className="age">
                      {t.fromYears} {lp.startAge.toFixed(1)} {t.years}
                      {next ? ` – ${next.startAge.toFixed(1)} ${t.years}` : ''}
                    </div>
                    <div className="god">{tenGod(result.chart.dayMaster, lp.stem)}</div>
                    <div className="nayin">纳音 {nayinOf(lp.stem, lp.branch).name}</div>
                    <div className="hidden-stems">
                      藏干{' '}
                      {BRANCHES[lp.branch].hiddenStems.map((s) => (
                        <span key={s}>
                          <b>{STEMS[s].hanzi}</b> {tenGod(result.chart.dayMaster, s)}{' '}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="meta">{t.luckNote}</p>
          </div>

          <div className="card">
            <h2>{t.annual}</h2>
            <div className="field" style={{ maxWidth: '12rem' }}>
              <label>{t.inspectYear}</label>
              <input
                type="number" step="1"
                value={annualYear} onChange={(e) => setAnnualYear(e.target.value)}
              />
            </div>
            <p style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0.25rem 0' }}>
              {inspectedAnnual.hanzi}{' '}
              <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--muted)' }}>
                {STEMS[inspectedAnnual.stem].pinyin} {BRANCHES[inspectedAnnual.branch].pinyin} · {inspectedYear}
              </span>
            </p>
            <p className="meta">
              {tenGod(result.chart.dayMaster, inspectedAnnual.stem)}{' '}
              {TEN_GOD_INFO[tenGod(result.chart.dayMaster, inspectedAnnual.stem)].english} {t.vsDayMaster} · 纳音{' '}
              {nayinOf(inspectedAnnual.stem, inspectedAnnual.branch).name}
            </p>
            <p className="meta">
              藏干{' '}
              {BRANCHES[inspectedAnnual.branch].hiddenStems.map((s) => (
                <span key={s}>
                  <b>{STEMS[s].hanzi}</b> {tenGod(result.chart.dayMaster, s)}{' '}
                </span>
              ))}
            </p>
            <p className="meta">{t.annualNote}</p>
            <h3>{t.monthly}</h3>
            <div className="element-bar">
              {inspectedMonths.map((mp) => (
                <span key={mp.hanzi} className="element-chip">
                  {mp.hanzi} {tenGod(result.chart.dayMaster, mp.stem)}
                </span>
              ))}
            </div>
            <p className="meta">{t.monthlyNote}</p>
            <h3>{t.daily}</h3>
            <div className="field" style={{ maxWidth: '12rem' }}>
              <label>{t.inspectDate}</label>
              <input
                type="date"
                value={dailyDate} onChange={(e) => setDailyDate(e.target.value)}
              />
            </div>
            {inspectedDaily && (
              <>
                <p style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0.25rem 0' }}>
                  {inspectedDaily.hanzi}{' '}
                  <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--muted)' }}>
                    {STEMS[inspectedDaily.stem].pinyin} {BRANCHES[inspectedDaily.branch].pinyin} · {dailyDate}
                  </span>
                </p>
                <p className="meta">
                  {tenGod(result.chart.dayMaster, inspectedDaily.stem)}{' '}
                  {TEN_GOD_INFO[tenGod(result.chart.dayMaster, inspectedDaily.stem)].english} {t.vsDayMaster} · 纳音{' '}
                  {nayinOf(inspectedDaily.stem, inspectedDaily.branch).name}
                </p>
                <p className="meta">
                  藏干{' '}
                  {BRANCHES[inspectedDaily.branch].hiddenStems.map((s) => (
                    <span key={s}>
                      <b>{STEMS[s].hanzi}</b> {tenGod(result.chart.dayMaster, s)}{' '}
                    </span>
                  ))}
                </p>
              </>
            )}
            <p className="meta">{t.dailyNote}</p>
          </div>

          <p className="note">{t.pageNote}</p>
        </>
      )}
    </>
  );
}
