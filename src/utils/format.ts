import { EVENT_YEAR, VI_WEEKDAYS } from '../data/eventConfig';
import type { ChoiceItem, StatsTallyItem } from '../types';

export function escapeHTML(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function getDec2026Weekday(day: number): string {
  const dow = new Date(EVENT_YEAR, 11, day).getDay();
  return VI_WEEKDAYS[dow];
}

export function formatDay2(day: number): string {
  return String(day).padStart(2, '0');
}

export function formatDec2026Full(day: number): string {
  return `${getDec2026Weekday(day)}, ${formatDay2(day)}.12.${EVENT_YEAR}`;
}

export function formatDec2026Short(day: number): string {
  return `${formatDay2(day)}.12`;
}

export function formatDec2026Ordinal(day: number): string {
  if (day >= 11 && day <= 13) return `${day}th`;
  const mod = day % 10;
  if (mod === 1) return `${day}st`;
  if (mod === 2) return `${day}nd`;
  if (mod === 3) return `${day}rd`;
  return `${day}th`;
}

export function pickedItems(items: ChoiceItem[], ids: string[]): ChoiceItem[] {
  return items.filter((item) => ids.includes(item.id));
}

export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}

export function picksBadge(names: string[]): string {
  if (!names.length) return '';
  return names.length === 1 ? names[0] : `${names[0]} +${names.length - 1}`;
}

export function splitPicks(value: string): string[] {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function formatViDateTime(iso: string, includeYear = false): string {
  try {
    const options: Intl.DateTimeFormatOptions = {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    };
    if (includeYear) {
      options.year = 'numeric';
    }
    return new Intl.DateTimeFormat('vi-VN', options).format(new Date(iso));
  } catch {
    return includeYear ? iso : '';
  }
}

export function tallyStatsLabels(values: string[]): StatsTallyItem[] {
  const map = new Map<string, { label: string; count: number }>();
  for (const raw of values) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    const existing = map.get(key);
    if (existing) {
      existing.count++;
    } else {
      map.set(key, { label: clean, count: 1 });
    }
  }
  const sorted = [...map.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label, 'vi'),
  );
  const maxCount = sorted[0]?.count || 1;
  return sorted.map((item) => ({
    ...item,
    pct: Math.max(14, Math.round((item.count / maxCount) * 100)),
  }));
}
