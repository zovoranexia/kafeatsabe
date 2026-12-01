#!/usr/bin/env node
/**
 * End-to-end smoke test for the API: auth, refresh rotation/reuse detection, RBAC enforcement,
 * validation, inquiries and cache invalidation.
 *   API_URL=http://localhost:4000 ADMIN_EMAIL=… ADMIN_PASSWORD=… node scripts/smoke-api.mjs
 */
const API = (process.env.API_URL ?? 'http://localhost:4000') + '/api/v1';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@cafeatsabe.local';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) throw new Error('Set ADMIN_PASSWORD');

let failed = 0;
const ok = (cond, label, extra = '') => {
  console.log(`${cond ? '  ✔' : '  ✘'} ${label}${cond ? '' : ' ' + extra}`);
  if (!cond) failed++;
};

async function call(method, path, { token, body, cookie } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(cookie ? { cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = text; }
  const setCookie = res.headers.get('set-cookie')?.split(';')[0];
  return { status: res.status, json, cookie: setCookie };
}

const suffix = Math.random().toString(36).slice(2, 8);

console.log('Auth');
let r = await call('GET', '/admin/menu/items');
ok(r.status === 401, 'admin route without token → 401', r.status);
r = await call('POST', '/auth/login', { body: { email: ADMIN_EMAIL, password: 'wrong-password' } });
ok(r.status === 401, 'wrong password → 401', r.status);
r = await call('POST', '/auth/login', { body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
ok(r.status === 200 && r.json.accessToken && r.cookie?.startsWith('kafe_rt='), 'super admin login + refresh cookie', r.status);
const admin = r.json.accessToken;
const adminCookie = r.cookie;
ok(r.json.user.permissions.includes('*'), 'super admin has wildcard permission');

r = await call('POST', '/auth/refresh', { cookie: adminCookie });
ok(r.status === 200 && r.cookie && r.cookie !== adminCookie, 'refresh rotates the token', r.status);
const newCookie = r.cookie;
r = await call('POST', '/auth/refresh', { cookie: adminCookie });
ok(r.status === 401, 're-using a rotated refresh token → 401', r.status);
r = await call('POST', '/auth/refresh', { cookie: newCookie });
ok(r.status === 401, '…and reuse detection revoked the whole session family', r.status);

console.log('RBAC');
r = await call('GET', '/admin/roles', { token: admin });
const roles = r.json;
ok(Array.isArray(roles) && roles.length >= 5, 'default roles seeded', JSON.stringify(roles).slice(0, 80));
const editorRole = roles.find((x) => x.name === 'EDITOR');
const superRole = roles.find((x) => x.name === 'SUPER_ADMIN');
const editorEmail = `editor-${suffix}@example.com`;
r = await call('POST', '/admin/users', { token: admin, body: { email: editorEmail, name: 'Test Editor', password: 'a-long-test-password', roleId: editorRole.id } });
ok(r.status === 201, 'create EDITOR user', r.status + JSON.stringify(r.json));
const editorId = r.json.id;
r = await call('POST', '/auth/login', { body: { email: editorEmail, password: 'a-long-test-password' } });
const editor = r.json.accessToken;
r = await call('GET', '/admin/users', { token: editor });
ok(r.status === 403, 'EDITOR cannot read users → 403', r.status);
r = await call('GET', '/admin/audit', { token: editor });
ok(r.status === 403, 'EDITOR cannot read audit log → 403', r.status);
r = await call('GET', '/admin/menu/items', { token: editor });
ok(r.status === 200, 'EDITOR can read menu', r.status);
r = await call('POST', '/admin/menu/categories', { token: editor, body: { slug: `smoke-${suffix}`, name: { en: 'Smoke' } } });
ok(r.status === 201, 'EDITOR can create a category', r.status + JSON.stringify(r.json));
const catId = r.json.id;
r = await call('DELETE', `/admin/menu/categories/${catId}`, { token: editor });
ok(r.status === 403, 'EDITOR cannot delete (no menu:delete) → 403', r.status);
r = await call('DELETE', `/admin/menu/categories/${catId}`, { token: admin });
ok(r.status === 204, 'admin deletes the category', r.status);
r = await call('PATCH', `/admin/users/${editorId}`, { token: editor, body: { roleId: superRole.id } });
ok(r.status === 403, 'EDITOR cannot escalate via users endpoint → 403', r.status);

console.log('Validation');
r = await call('POST', '/admin/menu/items', { token: admin, body: { slug: 'Bad Slug', name: {}, price: -1 } });
ok(r.status === 400 && Array.isArray(r.json.message), 'invalid menu item → 400 with messages', r.status);
r = await call('POST', '/public/inquiries', { body: { name: 'x', email: 'not-an-email', message: 'hi' } });
ok(r.status === 400, 'invalid inquiry → 400', r.status);

console.log('Inquiries');
r = await call('POST', '/public/inquiries', { body: { type: 'EXPORT', name: 'Smoke Test', email: `smoke-${suffix}@example.com`, company: 'Test Roasters', country: 'Japan', message: 'Interested in a pallet of Atsabe beans.', locale: 'ja' } });
ok(r.status === 201, 'public inquiry accepted', r.status + JSON.stringify(r.json));
r = await call('GET', '/admin/inquiries?type=EXPORT&take=5', { token: admin });
const inq = r.json.items?.find((i) => i.email === `smoke-${suffix}@example.com`);
ok(!!inq && inq.status === 'NEW', 'inquiry visible in backoffice as NEW');
r = await call('PATCH', `/admin/inquiries/${inq?.id}`, { token: admin, body: { status: 'RESOLVED', internalNote: 'smoke' } });
ok(r.status === 200 && r.json.status === 'RESOLVED', 'inquiry status updated', r.status);
r = await call('DELETE', `/admin/inquiries/${inq?.id}`, { token: admin });
ok(r.status === 204, 'inquiry deleted', r.status);

console.log('i18n + cache');
r = await call('GET', '/public/i18n/tet');
const before = r.json['nav.home'];
r = await call('PUT', '/admin/translations', { token: admin, body: { locale: 'tet', entries: [{ key: 'nav.home', value: 'Uma (smoke)' }] } });
ok(r.status === 200, 'save translation', r.status + JSON.stringify(r.json));
r = await call('GET', '/public/i18n/tet');
ok(r.json['nav.home'] === 'Uma (smoke)', 'public dictionary reflects edit (cache busted)');
await call('PUT', '/admin/translations', { token: admin, body: { locale: 'tet', entries: [{ key: 'nav.home', value: before }] } });
r = await call('GET', '/public/i18n/zz');
ok(r.json['nav.home'] === 'Home', 'unknown locale falls back to English');

console.log('Public content');
for (const p of ['bootstrap?locale=pt', 'menu?locale=id', 'events', 'locations', 'services?locale=ko', 'scenes?locale=th']) {
  r = await call('GET', `/public/${p}`);
  ok(r.status === 200 && (Array.isArray(r.json) || typeof r.json === 'object'), `GET /public/${p}`, r.status);
}
r = await call('GET', '/public/scenes?locale=my');
ok(Array.isArray(r.json) && r.json.length === 4, '4 scenes served');
r = await call('GET', '/public/events');
ok(r.json.every((e) => !e.slug.startsWith('sample-')), 'unpublished sample events are not public');

// cleanup
await call('DELETE', `/admin/users/${editorId}`, { token: admin });
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
