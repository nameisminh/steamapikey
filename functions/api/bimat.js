/* ===== GÓC BÍ MẬT: kiểm tra mật khẩu trên máy chủ (Cloudflare Pages Function, chạy ở /api/bimat) =====
   Trang web KHÔNG chứa mật khẩu hay mã băm nào. Mọi thứ bí mật nằm ở Cloudflare:
   - BIMAT_HASH (Secret): mã băm mật khẩu, dạng  pbkdf2-sha256$<vòng>$<muối hex>$<băm hex>
   - BIMAT (KV namespace): lưu số lần sai, phiên đăng nhập, ghi chú và file bí mật.
   Chống dò mật khẩu:
   - Mỗi IP sai 5 lần thì khoá 15 phút.
   - Cả trang sai quá 30 lần trong 1 giờ thì khoá hết 1 giờ (chặn dò bằng nhiều IP).
   Đăng nhập đúng: nhận cookie HttpOnly (JavaScript không đọc được), hết hạn sau 1 giờ.
   Chỉ nhận POST từ chính trang này (chặn trang khác gửi thay).
   File: lưu vĩnh viễn trong KV (không hết hạn), mỗi file tối đa 20 MB.

   Các lệnh (POST /api/bimat):
   - JSON {a:'login',pw}            -> {ok, notes, files}
   - JSON {a:'save',notes}          -> lưu ghi chú
   - JSON {a:'list'}                -> {files:[{id,name,type,size,time}]}
   - JSON {a:'get',id}              -> trả về nội dung file
   - JSON {a:'del',id}              -> xoá file
   - JSON {a:'logout'}
   - ?a=upload, thân là file, header X-Bimat: 1 và X-File-Name (đã encodeURIComponent) -> {ok, file} */

const IP_MAX = 5, IP_LOCK = 15 * 60;          // 5 lần sai / IP -> khoá 15 phút
const ALL_MAX = 30, ALL_WINDOW = 60 * 60;      // 30 lần sai toàn trang / giờ -> khoá 1 giờ
const SESSION = 60 * 60;                       // phiên 1 giờ
const NOTES_MAX = 20000;                       // ghi chú tối đa 20.000 ký tự
const FILE_MAX = 20 * 1024 * 1024;             // mỗi file tối đa 20 MB (KV cho tối đa 25 MB)
const COOKIE = 'bimat';

const enc = new TextEncoder();
const hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
const unhex = (h) => new Uint8Array((h.match(/../g) || []).map((x) => parseInt(x, 16)));
const now = () => Math.floor(Date.now() / 1000);

const BASE_HEADERS = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...BASE_HEADERS, ...extra },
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

/* tên file gọn, bỏ ký tự lạ; metadata KV tối đa 1024 byte */
function cleanName(n) {
  n = String(n || '').replace(/[\u0000-\u001f\u007f\\/:*?"<>|]+/g, '_').trim().slice(0, 120);
  return n || 'file';
}
function cleanType(t) {
  t = String(t || '').toLowerCase().split(';')[0].trim();
  return /^[a-z0-9.+-]+\/[a-z0-9.+-]+$/.test(t) ? t.slice(0, 80) : 'application/octet-stream';
}
const validId = (id) => typeof id === 'string' && /^[a-f0-9]{24}$/.test(id);

async function listFiles(kv) {
  const files = [];
  let cursor;
  do {
    const r = await kv.list({ prefix: 'file:', cursor });
    for (const k of r.keys) if (k.metadata) files.push({ id: k.name.slice(5), ...k.metadata });
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
  files.sort((a, b) => (b.time || 0) - (a.time || 0));
  return files;
}

export async function onRequestPost({ request, env }) {
  /* chỉ nhận từ chính trang này */
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  if (!origin || origin !== url.origin) return json({ error: 'forbidden' }, 403);

  const kv = env.BIMAT;
  if (!kv || !env.BIMAT_HASH) return json({ error: 'not configured' }, 503);

  /* ---- tải file lên: thân là file nhị phân ---- */
  if (url.searchParams.get('a') === 'upload') {
    if (request.headers.get('X-Bimat') !== '1') return json({ error: 'bad request' }, 400);
    if (!(await session(request, kv))) return json({ error: 'expired' }, 401);
    const len = Number(request.headers.get('Content-Length') || 0);
    if (len > FILE_MAX) return json({ error: 'too large', max: FILE_MAX }, 413);
    const buf = await request.arrayBuffer();
    if (!buf.byteLength) return json({ error: 'empty' }, 400);
    if (buf.byteLength > FILE_MAX) return json({ error: 'too large', max: FILE_MAX }, 413);
    let name = 'file';
    try { name = decodeURIComponent(request.headers.get('X-File-Name') || ''); } catch {}
    const meta = { name: cleanName(name), type: cleanType(request.headers.get('Content-Type')), size: buf.byteLength, time: Date.now() };
    const id = hex(crypto.getRandomValues(new Uint8Array(12)));
    await kv.put('file:' + id, buf, { metadata: meta });       // không đặt hạn -> lưu vĩnh viễn
    return json({ ok: true, file: { id, ...meta } });
  }

  if (!(request.headers.get('Content-Type') || '').includes('application/json')) return json({ error: 'bad request' }, 415);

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
    const files = await listFiles(kv);
    return json({ ok: true, notes, files }, 200, { 'Set-Cookie': setCookie(token, SESSION) });
  }

  if (a === 'logout') {
    const s = await session(request, kv);
    if (s) await kv.delete(s);
    return json({ ok: true }, 200, { 'Set-Cookie': setCookie('', 0) });
  }

  /* các lệnh còn lại cần đăng nhập */
  if (!(await session(request, kv))) return json({ error: 'expired' }, 401);

  if (a === 'save') {
    const notes = typeof body.notes === 'string' ? body.notes : '';
    if (notes.length > NOTES_MAX) return json({ error: 'too large' }, 413);
    await kv.put('notes', notes);
    return json({ ok: true });
  }

  if (a === 'list') return json({ ok: true, files: await listFiles(kv) });

  if (a === 'get') {
    if (!validId(body.id)) return json({ error: 'bad request' }, 400);
    const r = await kv.getWithMetadata('file:' + body.id, 'arrayBuffer');
    if (!r || !r.value) return json({ error: 'not found' }, 404);
    /* luôn trả dạng tải về, không để trình duyệt chạy file (chặn file HTML/JS độc) */
    return new Response(r.value, {
      status: 200,
      headers: { 'Content-Type': 'application/octet-stream', 'Content-Disposition': 'attachment', ...BASE_HEADERS },
    });
  }

  if (a === 'del') {
    if (!validId(body.id)) return json({ error: 'bad request' }, 400);
    await kv.delete('file:' + body.id);
    return json({ ok: true });
  }

  return json({ error: 'bad request' }, 400);
}

export function onRequest() {
  return json({ error: 'method not allowed' }, 405, { Allow: 'POST' });
}
