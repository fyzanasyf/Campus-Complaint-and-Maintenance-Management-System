// API tests: they start the real server and use a separate database called
// "campus_complaints_test", so the normal data is never touched.
// MySQL must be running in XAMPP before you type "npm test".
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';

const TEST_DATABASE = 'campus_complaints_test';
process.env.DB_NAME = TEST_DATABASE; // must be set before the app is loaded
const { config } = await import('../src/config.js');
const { app } = await import('../src/app.js');
const { pool } = await import('../src/db.js');

let server;
let root;

before(async () => {
  const { database, ...connection } = config.db;
  root = await mysql.createConnection({ ...connection, multipleStatements: true });
  const sql = await readFile(new URL('../../database/campus_complaints.sql', import.meta.url), 'utf8');
  await root.query(sql.replaceAll('`campus_complaints`', `\`${database}\``));
  server = await new Promise((resolve) => {
    const started = app.listen(0, '127.0.0.1', () => resolve(started));
  });
});

after(async () => {
  await root?.query(`DROP DATABASE IF EXISTS \`${TEST_DATABASE}\``);
  await root?.end();
  await pool.end();
  server?.close();
});

/** A small browser: it keeps the login cookie between requests. */
function visitor() {
  let cookie = '';
  return async (method, path, body) => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
      method,
      headers: { cookie, ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
    const [set] = response.headers.getSetCookie();
    if (set) cookie = set.split(';')[0];
    const text = await response.text();
    let data = text;
    try { data = JSON.parse(text); } catch { /* not JSON, for example the CSV file */ }
    return { status: response.status, data };
  };
}

async function loggedIn(loginId, password) {
  const visit = visitor();
  const { status } = await visit('POST', '/auth/login', { loginId, password });
  assert.equal(status, 200);
  return visit;
}
const student = () => loggedIn('FA23-BSE-901', 'Student@123');
const otherStudent = () => loggedIn('FA23-BCS-902', 'Student@123');
const admin = () => loggedIn('admin', 'Admin@123');

const complaint = {
  categoryId: 4, title: 'Socket gives sparks', location: 'CS Block, Room 7',
  description: 'The socket near the door gives sparks when a charger is connected.', priority: 'High',
};

test('AT-01 a new student can register, and is logged in as a student', async () => {
  const visit = visitor();
  const form = {
    fullName: 'New Student', loginId: 'SP25-BSE-111', email: 'new@example.com',
    department: 'Computer Science', password: 'secret123', role: 'admin', // the role must be ignored
  };
  const created = await visit('POST', '/auth/register', form);
  assert.equal(created.status, 201);
  assert.equal(created.data.role, 'student');
  assert.equal(created.data.password_hash, undefined);
  assert.equal((await visit('GET', '/auth/me')).data.loginId, 'SP25-BSE-111');
  assert.equal((await visitor()('POST', '/auth/register', form)).status, 409);
});

test('AT-02 (negative) a wrong password is refused', async () => {
  const visit = visitor();
  const { status, data } = await visit('POST', '/auth/login', { loginId: 'FA23-BSE-901', password: 'wrong' });
  assert.equal(status, 401);
  assert.equal(data.message, 'The login ID or password is incorrect.');
  assert.equal((await visit('GET', '/auth/me')).status, 401);
});

test('AT-03 a submitted complaint is saved as Pending with its first history entry', async () => {
  const visit = await student();
  const { status, data } = await visit('POST', '/complaints', complaint);
  assert.equal(status, 201);
  const saved = (await visit('GET', `/complaints/${data.id}`)).data;
  assert.equal(saved.title, complaint.title);
  assert.equal(saved.category, 'Electricity');
  assert.equal(saved.status, 'Pending');
  assert.equal(saved.history.length, 1);
});

test('AT-04 (negative) an incomplete complaint is not saved', async () => {
  const visit = await student();
  const count = async () => (await visit('GET', '/complaints/mine')).data.length;
  const start = await count();
  const { status, data } = await visit('POST', '/complaints', { ...complaint, title: '', categoryId: 999 });
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(data.errors).sort(), ['categoryId', 'title']);
  assert.equal(await count(), start);
});

test('AT-05 (negative) a student cannot see the complaint of another student', async () => {
  const { data } = await (await student())('POST', '/complaints', complaint);
  assert.equal((await (await otherStudent())('GET', `/complaints/${data.id}`)).status, 404);
});

test('AT-06 (negative) administrator pages are closed to students and visitors', async () => {
  const visit = await student();
  assert.equal((await visit('GET', '/admin/complaints')).status, 403);
  assert.equal((await visit('GET', '/admin/summary')).status, 403);
  assert.equal((await visit('PATCH', '/admin/complaints/1/status', { status: 'Resolved' })).status, 403);
  assert.equal((await visitor()('GET', '/admin/complaints')).status, 401);
});

test('AT-07 the administrator moves a complaint to Resolved and the student sees it', async () => {
  const visit = await student();
  const { data: { id } } = await visit('POST', '/complaints', complaint);
  const office = await admin();
  const change = (status, remark = '') => office('PATCH', `/admin/complaints/${id}/status`, { status, remark });

  assert.equal((await change('Resolved')).status, 400); // a step cannot be skipped
  assert.equal((await change('In Progress', 'Electrician sent.')).status, 200);
  assert.equal((await change('Resolved')).status, 200);

  const seen = (await visit('GET', `/complaints/${id}`)).data;
  assert.equal(seen.status, 'Resolved');
  assert.deepEqual(seen.history.map((entry) => entry.status), ['Pending', 'In Progress', 'Resolved']);
  assert.equal(seen.history[1].remark, 'Electrician sent.');
});

test('AT-08 search and filters return only matching complaints', async () => {
  const office = await admin();
  const pending = (await office('GET', '/admin/complaints?status=Pending')).data;
  assert.ok(pending.length > 0 && pending.every((item) => item.status === 'Pending'));
  const library = (await office('GET', '/admin/complaints?search=library')).data;
  assert.deepEqual(library.map((item) => item.number), ['SWL-0004']);
  assert.equal((await office('GET', '/admin/complaints?search=SWL-0004')).data[0].id, 4);
  assert.equal((await office('GET', `/admin/complaints?search=${encodeURIComponent('%')}`)).data.length, 0);
});

test('AT-09 summary totals agree with the complaint list', async () => {
  const office = await admin();
  const list = (await office('GET', '/admin/complaints')).data;
  const summary = (await office('GET', '/admin/summary')).data;
  assert.equal(summary.total, list.length);
  assert.equal(summary.byStatus.Pending, list.filter((item) => item.status === 'Pending').length);
  assert.equal(summary.byCategory.reduce((sum, item) => sum + item.total, 0), list.length);
  assert.equal((await office('GET', '/admin/summary?from=2001-01-01&to=2001-12-31')).data.total, 0);
  assert.equal((await office('GET', '/admin/summary?from=2026-02-01&to=2026-01-01')).status, 400);
});

test('AT-10 the CSV file has one line for each complaint and hides formulas', async () => {
  await (await student())('POST', '/complaints', { ...complaint, title: '=1+1 test' });
  const office = await admin();
  const { status, data } = await office('GET', '/admin/summary.csv');
  const { total } = (await office('GET', '/admin/summary')).data;
  assert.equal(status, 200);
  assert.equal(data.trim().split('\r\n').length, total + 1);
  assert.match(data, /"'=1\+1 test"/);
});

test('AT-11 (negative) SQL typed into the forms is treated as plain text', async () => {
  const { status } = await visitor()('POST', '/auth/login', { loginId: "' OR 1=1 -- ", password: 'x' });
  assert.equal(status, 401);
  const found = await (await admin())('GET', `/admin/complaints?search=${encodeURIComponent("' OR 1=1 -- ")}`);
  assert.equal(found.data.length, 0);
});
