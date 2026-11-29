/* ===== GÓC BÍ MẬT: kiểm tra mật khẩu trên máy chủ (Cloudflare Pages Function, chạy ở /api/bimat) =====
   Trang web KHÔNG chứa mật khẩu hay mã băm nào. Mọi thứ bí mật nằm ở Cloudflare:
   - BIMAT_HASH (Secret): mã băm mật khẩu, dạng  pbkdf2-sha256$<vòng>$<muối hex>$<băm hex>
   - BIMAT (KV namespace): lưu số lần sai, phiên đăng nhập và ghi chú bí mật.
   Chống dò mật khẩu:
   - Mỗi IP sai 5 lần thì khoá 15 phút.
   - Cả trang sai quá 30 lần trong 1 giờ thì khoá hết 1 giờ (chặn dò bằng nhiều IP).
   Đăng nhập đúng: nhận cookie HttpOnly (JavaScript không đọc được), hết hạn sau 1 giờ.
   Chỉ nhận POST + JSON từ chính trang này (chặn trang khác gửi thay). */

const IP_MAX = 5, IP_LOCK = 15 * 60;          // 5 lần sai / IP -> khoá 15 phút
const ALL_MAX = 30, ALL_WINDOW = 60 * 60;      // 30 lần sai toàn trang / giờ -> khoá 1 giờ
const SESSION = 60 * 60;                       // phiên 1 giờ
const NOTES_MAX = 20000;                       // ghi chú tối đa 20.000 ký tự
const COOKIE = 'bimat';

const enc = new TextEncoder();
const hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
const unhex = (h) => new Uint8Array((h.match(/../g) || []).map((x) => parseInt(x, 16)));
const now = () => Math.floor(Date.now() / 1000);

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extra,
    },
  });
}

/* so sánh không dừng sớm, tránh đoán dần theo thời gian phản hồi */
function same(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

async function verify(pw, stored) {
  const [algo, iter, salt, want] = String(stored || '').trim().split('$');
  if (algo !== 'pbkdf2-sha256' || !iter || !salt || !want) throw new Error('BIMAT_HASH sai định dạng');
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: unhex(salt), iterations: Number(iter), hash: 'SHA-256' }, key, 256);
  return same(hex(bits), want.toLowerCase());
}

const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));

async function getJSON(kv, k, def) {
  try { return (await kv.get(k, 'json')) || def; } catch { return def; }
}

function cookieOf(request) {
  const m = (request.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([a-f0-9]{64})'));
  return m ? m[1] : null;
}

async function session(request, kv) {
  const t = cookieOf(request);
  if (!t) return null;
  const k = 's:' + (await sha(t));
  return (await kv.get(k)) ? k : null;
}

function setCookie(token, maxAge) {
  return `${COOKIE}=${token}; Path=/api/bimat; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

export async function onRequestPost({ request, env }) {
  /* chỉ nhận từ chính trang này */
  const origin = request.headers.get('Origin');
  if (!origin || origin !== new URL(request.url).origin) return json({ error: 'forbidden' }, 403);
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) return json({ error: 'bad request' }, 415);

  const kv = env.BIMAT;
  if (!kv || !env.BIMAT_HASH) return json({ error: 'not configured' }, 503);

  let body;
  try {
    const raw = await request.text();
    if (raw.length > NOTES_MAX * 2 + 200) return json({ error: 'too large' }, 413);
    body = JSON.parse(raw);
  } catch { return json({ error: 'bad request' }, 400); }

  const a = body && body.a;

  if (a === 'login') {
    const pw = typeof body.pw === 'string' ? body.pw : '';
    if (!pw || pw.length > 200) return json({ error: 'bad request' }, 400);

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const ipKey = 'f:' + (await sha(ip));             // không lưu IP thật
    const t = now();
    const all = await getJSON(kv, 'g', { n: 0, start: t, until: 0 });
    const me = await getJSON(kv, ipKey, { n: 0, until: 0 });

    const until = Math.max(all.until || 0, me.until || 0);
    if (until > t) return json({ error: 'locked', wait: until - t }, 429);

    let ok = false;
    try { ok = await verify(pw, env.BIMAT_HASH); } catch { return json({ error: 'not configured' }, 503); }

    if (!ok) {
      me.n = (me.n || 0) + 1;
      let wait = 0;
      if (me.n >= IP_MAX) { me.n = 0; me.until = t + IP_LOCK; wait = IP_LOCK; }
      if (t - (all.start || 0) > ALL_WINDOW) { all.n = 0; all.start = t; }
      all.n = (all.n || 0) + 1;
      if (all.n >= ALL_MAX) { all.n = 0; all.start = t; all.until = t + ALL_WINDOW; wait = Math.max(wait, ALL_WINDOW); }
      await kv.put(ipKey, JSON.stringify(me), { expirationTtl: 86400 });
      await kv.put('g', JSON.stringify(all), { expirationTtl: 86400 });
      return wait
        ? json({ error: 'locked', wait }, 429)
        : json({ error: 'wrong', left: IP_MAX - me.n }, 401);
    }

    await kv.delete(ipKey);
    const token = hex(crypto.getRandomValues(new Uint8Array(32)));
    await kv.put('s:' + (await sha(token)), '1', { expirationTtl: SESSION });
    const notes = (await kv.get('notes')) || '';
    return json({ ok: true, notes }, 200, { 'Set-Cookie': setCookie(token, SESSION) });
  }

  if (a === 'save') {
    const s = await session(request, kv);
    if (!s) return json({ error: 'expired' }, 401);
    const notes = typeof body.notes === 'string' ? body.notes : '';
    if (notes.length > NOTES_MAX) return json({ error: 'too large' }, 413);
    await kv.put('notes', notes);
    return json({ ok: true });
  }

  if (a === 'logout') {
    const s = await session(request, kv);
    if (s) await kv.delete(s);
    return json({ ok: true }, 200, { 'Set-Cookie': setCookie('', 0) });
  }

  return json({ error: 'bad request' }, 400);
}

export function onRequest() {
  return json({ error: 'method not allowed' }, 405, { Allow: 'POST' });
}
