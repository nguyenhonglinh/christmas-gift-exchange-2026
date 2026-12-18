const SUPABASE_URL = (
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  ''
)
  .trim()
  .replace(/\/+$/, '');

const SUPABASE_PUBLISHABLE_KEY = (
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim();

const RPC_BASE = SUPABASE_URL ? `${SUPABASE_URL}/rest/v1/rpc` : '';
const MAX_BODY_BYTES = 32 * 1024;
const VALID_ACTIONS = new Set(['submit', 'list', 'delete']);

class PayloadTooLargeError extends Error {
  constructor() {
    super('PAYLOAD_TOO_LARGE');
  }
}

interface ApiRequest {
  method?: string;
  body?: unknown;
  on?: (event: string, cb: (chunk: Buffer | string) => void) => void;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  setHeader: (name: string, value: string) => void;
  json: (data: unknown) => void;
  end: () => void;
}

async function readJsonBody(req: ApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      throw new PayloadTooLargeError();
    }
    return JSON.parse(req.body) as Record<string, unknown>;
  }
  if (!req.on) return {};

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  await new Promise<void>((resolve, reject) => {
    req.on!('data', (chunk) => {
      const buf = typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk;
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new PayloadTooLargeError());
        return;
      }
      chunks.push(buf);
    });
    req.on!('end', () => resolve());
    req.on!('error', (err) => reject(err));
  });
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}

async function callSupabaseRpc(
  rpcName: string,
  payload: Record<string, unknown>,
  acceptJson = false,
): Promise<Response> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    'Content-Type': 'application/json',
  };
  if (acceptJson) {
    headers.Accept = 'application/json';
  }
  return fetch(`${RPC_BASE}/${rpcName}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  if (!RPC_BASE || !SUPABASE_PUBLISHABLE_KEY) {
    res.status(503).json({ ok: false, error: 'BACKEND_NOT_CONFIGURED' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const action = body.action === undefined ? 'submit' : String(body.action);
    if (!VALID_ACTIONS.has(action)) {
      res.status(400).json({ ok: false, error: 'INVALID_ACTION' });
      return;
    }

    if (action === 'list') {
      const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
      if (!passcode) {
        res.status(401).json({ ok: false, error: 'INVALID_PASSCODE' });
        return;
      }

      const upstream = await callSupabaseRpc('get_christmas_2026_rsvps', { p_passcode: passcode }, true);
      if (upstream.status === 401 || upstream.status === 403) {
        res.status(401).json({ ok: false, error: 'INVALID_PASSCODE' });
        return;
      }
      if (!upstream.ok) {
        res.status(upstream.status).json({ ok: false, error: 'UPSTREAM_ERROR' });
        return;
      }
      const rows = await upstream.json();
      res.status(200).json({ ok: true, rows });
      return;
    }

    if (action === 'delete') {
      const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
      if (!passcode) {
        res.status(401).json({ ok: false, error: 'INVALID_PASSCODE' });
        return;
      }
      const id = Number(body.id);
      if (!Number.isFinite(id) || id <= 0) {
        res.status(400).json({ ok: false, error: 'INVALID_ID' });
        return;
      }

      const upstream = await callSupabaseRpc('delete_christmas_2026_rsvp', {
        p_passcode: passcode,
        p_id: id,
      });
      if (upstream.status === 401 || upstream.status === 403) {
        res.status(401).json({ ok: false, error: 'INVALID_PASSCODE' });
        return;
      }
      res.status(upstream.ok ? 200 : upstream.status).json({ ok: upstream.ok });
      return;
    }

    const submissionId = String(body.submissionId ?? '').trim();
    const guestName = String(body.guestName ?? '').trim().slice(0, 120);
    const eventDay = Math.min(31, Math.max(20, Math.round(Number(body.eventDay) || 23)));
    const eventDate = String(body.eventDate ?? '').trim().slice(0, 80);
    const timeSlot = String(body.timeSlot ?? '').trim().slice(0, 60);
    const foodBrand = String(body.foodBrand ?? '').trim().slice(0, 120);
    const foodDetail = String(body.foodDetail ?? '').trim().slice(0, 200);
    const cafeBrand = String(body.cafeBrand ?? '').trim().slice(0, 120);
    const cafeDetail = String(body.cafeDetail ?? '').trim().slice(0, 200);
    const giftReadyCount = Math.min(2, Math.max(0, Math.round(Number(body.giftReadyCount) || 0)));
    const giftStatus = String(body.giftStatus ?? '').trim().slice(0, 120);

    if (submissionId.length < 4 || !guestName || !eventDate || !timeSlot) {
      res.status(400).json({ ok: false, error: 'INVALID_PAYLOAD' });
      return;
    }

    const upstream = await callSupabaseRpc('submit_christmas_2026_rsvp', {
      p_submission_id: submissionId,
      p_guest_name: guestName,
      p_event_day: eventDay,
      p_event_date: eventDate,
      p_time_slot: timeSlot,
      p_food_brand: foodBrand,
      p_food_detail: foodDetail,
      p_cafe_brand: cafeBrand,
      p_cafe_detail: cafeDetail,
      p_gift_ready_count: giftReadyCount,
      p_gift_status: giftStatus,
    });

    if (!upstream.ok) {
      res.status(upstream.status).json({ ok: false, error: 'UPSTREAM_ERROR' });
      return;
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      res.status(413).json({ ok: false, error: 'PAYLOAD_TOO_LARGE' });
      return;
    }
    if (err instanceof SyntaxError) {
      res.status(400).json({ ok: false, error: 'INVALID_JSON' });
      return;
    }
    res.status(500).json({ ok: false, error: 'INTERNAL_ERROR' });
  }
}
