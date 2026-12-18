import { formatViDateTime } from './utils/format';

const SUPABASE_URL: string = (
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) || ''
)
  .trim()
  .replace(/\/+$/, '');

const SUPABASE_PUBLISHABLE_KEY: string = (
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) || ''
).trim();

const HAS_DIRECT_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
const RPC_BASE = SUPABASE_URL ? `${SUPABASE_URL}/rest/v1/rpc` : '';
const PROXY_ENDPOINT = '/api/rsvp';
const SUBMISSION_STORAGE_KEY = 'xmas2026_sub_id';

export interface SheetSubmissionPayload {
  submissionId: string;
  guestName: string;
  eventDay: number;
  eventDate: string;
  timeSlot: string;
  foodBrand: string;
  foodDetail: string;
  cafeBrand: string;
  cafeDetail: string;
  giftReadyCount: number;
  giftStatus: string;
}

export interface RsvpRecord {
  id: number;
  submission_id: string;
  guest_name: string;
  event_day: number;
  event_date: string;
  time_slot: string;
  food_brand: string;
  food_detail: string;
  cafe_brand: string;
  cafe_detail: string;
  gift_ready_count: number;
  gift_status: string;
  created_at: string;
  updated_at: string;
}

export class PasscodeError extends Error {
  constructor() {
    super('INVALID_PASSCODE');
    this.name = 'PasscodeError';
  }
}

export function createSubmissionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().slice(0, 8).toUpperCase();
  }
  return `NOEL${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export function getOrCreateSubmissionId(): string {
  try {
    const existing = window.localStorage.getItem(SUBMISSION_STORAGE_KEY)?.trim();
    if (existing && existing.length >= 4 && existing.length <= 40) {
      return existing;
    }
    const fresh = createSubmissionId();
    window.localStorage.setItem(SUBMISSION_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return createSubmissionId();
  }
}

export function resetSubmissionId(): string {
  const fresh = createSubmissionId();
  try {
    window.localStorage.setItem(SUBMISSION_STORAGE_KEY, fresh);
  } catch {
    // Ignore storage failures in restricted/private browsing contexts
  }
  return fresh;
}

function shouldUseSameOriginProxy(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host !== 'localhost' && host !== '127.0.0.1';
}

function sanitizePayload(payload: SheetSubmissionPayload): SheetSubmissionPayload {
  return {
    submissionId: payload.submissionId.trim(),
    guestName: payload.guestName.trim().slice(0, 120),
    eventDay: Math.min(31, Math.max(20, Math.round(payload.eventDay))),
    eventDate: payload.eventDate.trim().slice(0, 80),
    timeSlot: payload.timeSlot.trim().slice(0, 60),
    foodBrand: payload.foodBrand.trim().slice(0, 120),
    foodDetail: payload.foodDetail.trim().slice(0, 200),
    cafeBrand: payload.cafeBrand.trim().slice(0, 120),
    cafeDetail: payload.cafeDetail.trim().slice(0, 200),
    giftReadyCount: Math.min(2, Math.max(0, Math.round(payload.giftReadyCount))),
    giftStatus: payload.giftStatus.trim().slice(0, 120),
  };
}

function postProxyAction(
  payload: Record<string, unknown>,
  options: { keepalive?: boolean; acceptJson?: boolean } = {},
): Promise<Response> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.acceptJson) {
    headers.Accept = 'application/json';
  }
  return fetch(PROXY_ENDPOINT, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    keepalive: options.keepalive,
    cache: 'no-store',
  });
}

function postSupabaseRpc(
  rpcName: string,
  payload: Record<string, unknown>,
  options: { keepalive?: boolean; acceptJson?: boolean } = {},
): Promise<Response> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    'Content-Type': 'application/json',
  };
  if (options.acceptJson) {
    headers.Accept = 'application/json';
  }
  return fetch(`${RPC_BASE}/${rpcName}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    keepalive: options.keepalive,
    cache: 'no-store',
  });
}

async function postViaProxy(clean: SheetSubmissionPayload): Promise<boolean> {
  try {
    const res = await postProxyAction({ action: 'submit', ...clean }, { keepalive: true });
    return res.ok;
  } catch {
    return false;
  }
}

async function postViaDirectSupabase(clean: SheetSubmissionPayload): Promise<boolean> {
  if (!HAS_DIRECT_SUPABASE) return false;
  try {
    const res = await postSupabaseRpc(
      'submit_christmas_2026_rsvp',
      {
        p_submission_id: clean.submissionId,
        p_guest_name: clean.guestName,
        p_event_day: clean.eventDay,
        p_event_date: clean.eventDate,
        p_time_slot: clean.timeSlot,
        p_food_brand: clean.foodBrand,
        p_food_detail: clean.foodDetail,
        p_cafe_brand: clean.cafeBrand,
        p_cafe_detail: clean.cafeDetail,
        p_gift_ready_count: clean.giftReadyCount,
        p_gift_status: clean.giftStatus,
      },
      { keepalive: true },
    );
    return res.ok;
  } catch {
    return false;
  }
}

async function attemptSubmitOnce(clean: SheetSubmissionPayload): Promise<boolean> {
  if (shouldUseSameOriginProxy()) {
    if (await postViaProxy(clean)) return true;
    return postViaDirectSupabase(clean);
  }
  return postViaDirectSupabase(clean);
}

export async function submitInvitationToSheet(
  payload: SheetSubmissionPayload,
): Promise<'saved' | 'skipped' | 'failed'> {
  if (!payload.guestName.trim()) {
    return 'skipped';
  }

  if (!shouldUseSameOriginProxy() && !HAS_DIRECT_SUPABASE) {
    return 'skipped';
  }

  const clean = sanitizePayload(payload);
  if (await attemptSubmitOnce(clean)) {
    return 'saved';
  }

  await new Promise((resolve) => window.setTimeout(resolve, 700));
  return (await attemptSubmitOnce(clean)) ? 'saved' : 'failed';
}

export async function fetchAllRsvps(passcode: string): Promise<RsvpRecord[]> {
  if (shouldUseSameOriginProxy()) {
    try {
      const proxyRes = await postProxyAction({ action: 'list', passcode }, { acceptJson: true });
      if (proxyRes.status === 401 || proxyRes.status === 403) {
        throw new PasscodeError();
      }
      if (proxyRes.ok) {
        const json = (await proxyRes.json()) as { ok?: boolean; rows?: RsvpRecord[] };
        if (json?.ok && Array.isArray(json.rows)) {
          return json.rows;
        }
      }
    } catch (err) {
      if (err instanceof PasscodeError) throw err;
    }
  }

  if (!HAS_DIRECT_SUPABASE) {
    throw new Error('BACKEND_NOT_CONFIGURED');
  }

  const res = await postSupabaseRpc(
    'get_christmas_2026_rsvps',
    { p_passcode: passcode },
    { acceptJson: true },
  );

  if (res.status === 401 || res.status === 403) {
    throw new PasscodeError();
  }

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const data = (await res.json()) as RsvpRecord[];
  return Array.isArray(data) ? data : [];
}

export async function deleteRsvpById(passcode: string, id: number): Promise<boolean> {
  if (shouldUseSameOriginProxy()) {
    try {
      const proxyRes = await postProxyAction({ action: 'delete', passcode, id });
      if (proxyRes.status === 401 || proxyRes.status === 403) {
        throw new PasscodeError();
      }
      if (proxyRes.ok) {
        return true;
      }
    } catch (err) {
      if (err instanceof PasscodeError) throw err;
    }
  }

  if (!HAS_DIRECT_SUPABASE) {
    return false;
  }

  const res = await postSupabaseRpc('delete_christmas_2026_rsvp', {
    p_passcode: passcode,
    p_id: id,
  });

  if (res.status === 401 || res.status === 403) {
    throw new PasscodeError();
  }
  return res.ok;
}

function csvSafeCell(value: string | number): string {
  let str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replaceAll('"', '""')}"`;
}

export function exportRsvpsToCsv(rows: RsvpRecord[]): void {
  const headers = [
    'STT',
    'Khách mời',
    'Ngày hẹn',
    'Khung giờ',
    'Tăng 1',
    'Ghi chú Tăng 1',
    'Tăng 2',
    'Ghi chú Tăng 2',
    'Quà tặng',
    'Cập nhật lúc',
  ];

  const lines = [
    headers.map(csvSafeCell).join(','),
    ...rows.map((row, idx) =>
      [
        idx + 1,
        row.guest_name,
        row.event_date,
        row.time_slot,
        row.food_brand || 'Đang chọn',
        row.food_detail,
        row.cafe_brand || 'Đang chọn',
        row.cafe_detail,
        row.gift_status,
        formatViDateTime(row.updated_at || row.created_at, true),
      ]
        .map(csvSafeCell)
        .join(','),
    ),
  ];

  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'thong-ke-noel-2026.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
