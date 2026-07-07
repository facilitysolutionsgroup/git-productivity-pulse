import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Dataset, PrWeek, RepoWeek, WeekPoint } from '../lib/types';
import { fmt, percentile, rolling, WEEK, type MarkerPoint } from '../lib/data';
import { ChartTooltip } from './primitives';

const AXIS = { fontSize: 11, fill: 'rgba(255,255,255,0.4)' };
const GRID = 'rgba(255,255,255,0.06)';

function yearTicks(weeks: WeekPoint[]): number[] {
  const ticks: number[] = [];
  let last = '';
  for (const w of weeks) {
    const y = w.date.slice(0, 4);
    if (y !== last) {
      ticks.push(w.week);
      last = y;
    }
  }
  return ticks;
}

const labelDate = (unix: number) =>
  new Date(unix * 1000).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

function markerLines(markers: MarkerPoint[]) {
  return markers.map((m) => (
    <ReferenceLine
      key={`${m.unix}-${m.label}`}
      x={m.unix}
      stroke="var(--color-amber)"
      strokeDasharray="4 4"
      strokeWidth={1.5}
      label={{ value: m.label, position: 'top', fill: 'var(--color-amber)', fontSize: 11, fontWeight: 700 }}
    />
  ));
}

/** Weekly commits with a rolling trend line, marker at AI adoption. */
export function CommitsChart({
  weeks,
  markers,
  name = 'Commits',
  gradientId = 'gCommits',
}: {
  weeks: WeekPoint[];
  markers: MarkerPoint[];
  name?: string;
  gradientId?: string;
}) {
  const data = useMemo(() => {
    const roll = rolling(weeks, 'commits', 8);
    return weeks.map((w, i) => ({ ...w, trend: Math.round(roll[i] * 10) / 10 }));
  }, [weeks]);
  const ticks = useMemo(() => yearTicks(weeks), [weeks]);
  return (
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={data} margin={{ top: 18, right: 8, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.5} />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="week" type="number" scale="time" domain={['dataMin', 'dataMax']} ticks={ticks} tickFormatter={(v) => new Date(v * 1000).getUTCFullYear().toString()} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={42} tickFormatter={fmt} />
        <Tooltip content={<ChartTooltip fmtLabel={labelDate} />} />
        <Area isAnimationActive={false} type="monotone" dataKey="commits" name={name} stroke="var(--color-accent)" strokeWidth={1} fill={`url(#${gradientId})`} />
        <Line isAnimationActive={false} type="monotone" dataKey="trend" name="8-wk avg" stroke="var(--color-accent-2)" strokeWidth={2.5} dot={false} />
        {markerLines(markers)}
      </ComposedChart>
    </ResponsiveContainer>
  );
}

/** Lines added (up) vs deleted (down) — diverging area. */
export function LinesChart({ weeks, markers, height = 300 }: { weeks: WeekPoint[]; markers: MarkerPoint[]; height?: number }) {
  const data = useMemo(() => weeks.map((w) => ({ ...w, deletionsNeg: -w.deletions })), [weeks]);
  const ticks = useMemo(() => yearTicks(weeks), [weeks]);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 18, right: 8, left: -2, bottom: 0 }}>
        <defs>
          <linearGradient id="gAdd" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-pos)" stopOpacity={0.6} />
            <stop offset="100%" stopColor="var(--color-pos)" stopOpacity={0.05} />
          </linearGradient>
          <linearGradient id="gDel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-neg)" stopOpacity={0.05} />
            <stop offset="100%" stopColor="var(--color-neg)" stopOpacity={0.6} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="week" type="number" scale="time" domain={['dataMin', 'dataMax']} ticks={ticks} tickFormatter={(v) => new Date(v * 1000).getUTCFullYear().toString()} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={48} tickFormatter={(v) => fmt(Math.abs(v))} />
        <Tooltip content={<ChartTooltip fmtLabel={labelDate} />} />
        <ReferenceLine y={0} stroke="rgba(255,255,255,0.2)" />
        <Area isAnimationActive={false} type="monotone" dataKey="additions" name="Added" stroke="var(--color-pos)" strokeWidth={1} fill="url(#gAdd)" />
        <Area isAnimationActive={false} type="monotone" dataKey="deletionsNeg" name="Deleted" stroke="var(--color-neg)" strokeWidth={1} fill="url(#gDel)" />
        {markerLines(markers)}
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Average lines-of-code per commit over time (rolling). */
export function CommitSizeChart({ ds, markers }: { ds: Dataset; markers: MarkerPoint[] }) {
  const data = useMemo(() => {
    const active = ds.weeks.map((w) => ({ ...w }));
    const roll = rolling(active.filter(() => true), 'avgCommitSize', 8);
    return active.map((w, i) => ({ ...w, trend: Math.round(roll[i]) }));
  }, [ds]);
  const ticks = useMemo(() => yearTicks(ds.weeks), [ds]);
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data} margin={{ top: 18, right: 8, left: -6, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="week" type="number" scale="time" domain={['dataMin', 'dataMax']} ticks={ticks} tickFormatter={(v) => new Date(v * 1000).getUTCFullYear().toString()} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={46} tickFormatter={fmt} />
        <Tooltip content={<ChartTooltip fmtLabel={labelDate} />} />
        <Bar isAnimationActive={false} dataKey="avgCommitSize" name="LOC/commit" fill="rgba(167,139,250,0.25)" radius={[2, 2, 0, 0]} />
        <Line isAnimationActive={false} type="monotone" dataKey="trend" name="8-wk avg" stroke="var(--color-accent-2)" strokeWidth={2.5} dot={false} />
        {markerLines(markers)}
      </ComposedChart>
    </ResponsiveContainer>
  );
}

/** Cumulative net lines of code. */
export function CumulativeChart({ ds, markers }: { ds: Dataset; markers: MarkerPoint[] }) {
  const data = useMemo(() => {
    let net = 0;
    let commits = 0;
    return ds.weeks.map((w) => {
      net += w.net;
      commits += w.commits;
      return { week: w.week, date: w.date, cumNet: net, cumCommits: commits };
    });
  }, [ds]);
  const ticks = useMemo(() => yearTicks(ds.weeks), [ds]);
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 18, right: 8, left: 4, bottom: 0 }}>
        <defs>
          <linearGradient id="gCum" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent-2)" stopOpacity={0.5} />
            <stop offset="100%" stopColor="var(--color-accent-2)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="week" type="number" scale="time" domain={['dataMin', 'dataMax']} ticks={ticks} tickFormatter={(v) => new Date(v * 1000).getUTCFullYear().toString()} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={50} tickFormatter={fmt} />
        <Tooltip content={<ChartTooltip fmtLabel={labelDate} />} />
        <Area isAnimationActive={false} type="monotone" dataKey="cumNet" name="Net LOC" stroke="var(--color-accent-2)" strokeWidth={2} fill="url(#gCum)" />
        {markerLines(markers)}
      </AreaChart>
    </ResponsiveContainer>
  );
}

const REPO_COLORS = ['#6ee7ff', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#60a5fa', '#f472b6', '#4ade80', '#c084fc', '#22d3ee'];

export function SeriesLegend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-white/55">
      {items.map((it) => (
        <span key={it.label} className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full" style={{ background: it.color }} />
          {it.label}
        </span>
      ))}
    </div>
  );
}

export const AI_COLOR = '#a78bfa';

/** Measured user's weekly commits overlaid with an AI author's. */
export function VsAiChart({
  user,
  userWeeks,
  ai,
  aiWeeks,
  markers,
}: {
  user: string;
  userWeeks: WeekPoint[];
  ai: string;
  aiWeeks: RepoWeek[];
  markers: MarkerPoint[];
}) {
  const data = useMemo(() => {
    const aiMap = new Map(aiWeeks.map((w) => [w.w, w.c]));
    const userMap = new Map(userWeeks.map((w) => [w.week, w.commits]));
    const keys = [...new Set([...aiMap.keys(), ...userMap.keys()])];
    if (keys.length === 0) return [];
    const min = Math.min(...keys);
    const max = Math.max(...keys);
    const out: { week: number; user: number; ai: number }[] = [];
    for (let w = min; w <= max; w += WEEK) {
      out.push({ week: w, user: userMap.get(w) ?? 0, ai: aiMap.get(w) ?? 0 });
    }
    return out;
  }, [userWeeks, aiWeeks]);
  const ticks = useMemo(() => yearTicks(data.map((d) => ({ week: d.week, date: new Date(d.week * 1000).toISOString().slice(0, 10) }) as WeekPoint)), [data]);
  return (
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={data} margin={{ top: 18, right: 8, left: -10, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="week" type="number" scale="time" domain={['dataMin', 'dataMax']} ticks={ticks} tickFormatter={(v) => new Date(v * 1000).getUTCFullYear().toString()} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={42} tickFormatter={fmt} />
        <Tooltip content={<ChartTooltip fmtLabel={labelDate} />} />
        <Line isAnimationActive={false} type="monotone" dataKey="user" name={user} stroke="var(--color-accent)" strokeWidth={2} dot={false} />
        <Line isAnimationActive={false} type="monotone" dataKey="ai" name={ai} stroke={AI_COLOR} strokeWidth={2} dot={false} />
        {markerLines(markers)}
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export const PR_COLORS = { opened: 'var(--color-accent)', merged: 'var(--color-pos)', reviewed: '#fbbf24' };

/** PRs opened / merged / reviewed per week */
export function PrChart({ weekly, markers }: { weekly: PrWeek[]; markers: MarkerPoint[] }) {
  const data = useMemo(() => {
    if (weekly.length === 0) return [];
    const map = new Map(weekly.map((w) => [w.w, w]));
    const out: PrWeek[] = [];
    for (let w = weekly[0].w; w <= weekly[weekly.length - 1].w; w += WEEK) {
      out.push(map.get(w) ?? { w, opened: 0, merged: 0, reviewed: 0 });
    }
    return out;
  }, [weekly]);
  const ticks = useMemo(
    () => yearTicks(data.map((d) => ({ week: d.w, date: new Date(d.w * 1000).toISOString().slice(0, 10) }) as WeekPoint)),
    [data],
  );
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data} margin={{ top: 18, right: 8, left: -10, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="w" type="number" scale="time" domain={['dataMin', 'dataMax']} ticks={ticks} tickFormatter={(v) => new Date(v * 1000).getUTCFullYear().toString()} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={42} tickFormatter={fmt} allowDecimals={false} />
        <Tooltip content={<ChartTooltip fmtLabel={labelDate} />} />
        <Line isAnimationActive={false} type="monotone" dataKey="opened" name="Opened" stroke={PR_COLORS.opened} strokeWidth={2} dot={false} />
        <Line isAnimationActive={false} type="monotone" dataKey="merged" name="Merged" stroke={PR_COLORS.merged} strokeWidth={2} dot={false} />
        <Line isAnimationActive={false} type="monotone" dataKey="reviewed" name="Reviewed" stroke={PR_COLORS.reviewed} strokeWidth={2} dot={false} />
        {markerLines(markers)}
      </ComposedChart>
    </ResponsiveContainer>
  );
}

const OTHER_COLOR = 'rgba(255,255,255,0.25)';
const LANG_MIX_TOP = 5;

/**
 * weekly LOC (lines added) stacked by language, top languages + Other.
 * With trim, weeks whose total exceeds the 98th percentile are scaled
 * down proportionally (same winsorizing as the other LOC charts) so a
 * single committed-lockfile week doesn't flatten the whole mix.
 */
export function languageMixSeries(repos: Dataset['repos'], startUnix: number, endUnix: number, trim = false) {
  const perLang = new Map<string, { total: number; weeks: Map<number, number> }>();
  for (const r of repos) {
    if (!r.weekly?.length) continue;
    const lang = r.language || 'Other';
    const entry = perLang.get(lang) ?? { total: 0, weeks: new Map() };
    for (const w of r.weekly) {
      if (w.w < startUnix || w.w > endUnix || w.a <= 0) continue;
      entry.total += w.a;
      entry.weeks.set(w.w, (entry.weeks.get(w.w) ?? 0) + w.a);
    }
    if (entry.total > 0) perLang.set(lang, entry);
  }
  const ranked = [...perLang.entries()].sort((a, b) => b[1].total - a[1].total);
  const top = ranked.slice(0, LANG_MIX_TOP).filter(([lang]) => lang !== 'Other');
  const rest = ranked.filter(([lang]) => !top.some(([t]) => t === lang));
  const langs = top.map(([lang]) => lang);
  if (rest.length) langs.push('Other');

  const weekSet = new Set<number>();
  for (const [, v] of ranked) for (const w of v.weeks.keys()) weekSet.add(w);
  const keys = [...weekSet].sort((x, y) => x - y);
  const data: Record<string, number>[] = [];
  if (keys.length) {
    for (let w = keys[0]; w <= keys[keys.length - 1]; w += WEEK) {
      const row: Record<string, number> = { week: w };
      for (const [lang] of top) row[lang] = perLang.get(lang)!.weeks.get(w) ?? 0;
      if (rest.length) row.Other = rest.reduce((s, [, v]) => s + (v.weeks.get(w) ?? 0), 0);
      data.push(row);
    }
  }
  if (trim && data.length) {
    const totals = data.map((row) => langs.reduce((s, l) => s + (row[l] ?? 0), 0));
    const threshold = percentile(totals, 0.98);
    data.forEach((row, i) => {
      if (totals[i] <= threshold || totals[i] === 0) return;
      const factor = threshold / totals[i];
      for (const l of langs) row[l] = Math.round((row[l] ?? 0) * factor);
    });
  }
  return { langs, data };
}

export function LanguageMixChart({
  langs,
  data,
  markers,
}: {
  langs: string[];
  data: Record<string, number>[];
  markers: MarkerPoint[];
}) {
  const ticks = useMemo(
    () => yearTicks(data.map((d) => ({ week: d.week, date: new Date(d.week * 1000).toISOString().slice(0, 10) }) as WeekPoint)),
    [data],
  );
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 18, right: 8, left: -2, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="week" type="number" scale="time" domain={['dataMin', 'dataMax']} ticks={ticks} tickFormatter={(v) => new Date(v * 1000).getUTCFullYear().toString()} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={48} tickFormatter={fmt} />
        <Tooltip content={<ChartTooltip fmtLabel={labelDate} />} />
        {langs.map((lang, i) => (
          <Area
            key={lang}
            isAnimationActive={false}
            type="monotone"
            stackId="mix"
            dataKey={lang}
            name={lang}
            stroke={lang === 'Other' ? OTHER_COLOR : REPO_COLORS[i % REPO_COLORS.length]}
            strokeWidth={1}
            fill={lang === 'Other' ? OTHER_COLOR : REPO_COLORS[i % REPO_COLORS.length]}
            fillOpacity={0.45}
          />
        ))}
        {markerLines(markers)}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function langMixColor(lang: string, index: number): string {
  return lang === 'Other' ? OTHER_COLOR : REPO_COLORS[index % REPO_COLORS.length];
}

/** Top repos by commits. Click a bar to drill into that repo. */
export function RepoBar({
  ds,
  selected,
  onSelect,
}: {
  ds: Dataset;
  selected?: string | null;
  onSelect?: (repo: string) => void;
}) {
  const data = useMemo(
    () => ds.repos.slice(0, 12).map((r) => ({ ...r, name: r.repo.split('/')[1] || r.repo })),
    [ds],
  );
  return (
    <ResponsiveContainer width="100%" height={Math.max(260, data.length * 30)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid stroke={GRID} horizontal={false} />
        <XAxis type="number" tick={AXIS} axisLine={false} tickLine={false} tickFormatter={fmt} />
        <YAxis type="category" dataKey="name" tick={{ ...AXIS, fontSize: 11 }} axisLine={false} tickLine={false} width={130} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
        <Bar
          isAnimationActive={false}
          dataKey="commits"
          name="Commits"
          radius={[0, 4, 4, 0]}
          cursor={onSelect ? 'pointer' : undefined}
          onClick={(d: any) => onSelect?.(d.repo)}
        >
          {data.map((r, i) => (
            <Cell
              key={i}
              fill={REPO_COLORS[i % REPO_COLORS.length]}
              opacity={selected && selected !== r.repo ? 0.35 : 1}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export { REPO_COLORS };
