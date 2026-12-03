import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import pg from 'pg';
import test from 'node:test';
import { createTilServer } from './server.js';
import { openPostgres } from './postgres.js';
import { openDatabase } from './database.js';
import { migrateSqlite } from './migrate-sqlite.js';

const connection = process.env.TIL_TEST_DATABASE_URL;
const origin = 'http://127.0.0.1:4173';
const password = 'testing postgres passphrase';

async function fixture(t) {
  const admin = new pg.Pool({ connectionString: connection });
  const schema = 'til_test_' + randomBytes(8).toString('hex');
  await admin.query('CREATE SCHEMA ' + schema);
  const url = new URL(connection);
  url.searchParams.set('options', '-c search_path=' + schema);
  const db = openPostgres(url.href);
  await db.ready;
  t.after(async () => {
    await db.close();
    // This random schema belongs exclusively to this test, never to app data.
    await admin.query('DROP SCHEMA ' + schema + ' CASCADE');
    await admin.end();
  });
  return { url: url.href, db };
}

async function start(databaseUrl) {
  const server = createTilServer({ databaseUrl, origin });
  await server.databaseReady;
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  return {
    async close() {
      await new Promise((resolve) => server.close(resolve));
      await server.databaseClosed;
    },
    send(path, { method = 'GET', body, cookie, requestOrigin = origin } = {}) {
      return fetch(base + '/api/' + path, { method,
        headers: { Origin: requestOrigin, ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) },
        body: body ? JSON.stringify(body) : undefined });
    }
  };
}

test('PostgreSQL API preserves auth, atomic revisions, admin access, timestamps and data across server restart', { skip: !connection }, async (t) => {
  const { url, db } = await fixture(t);
  let app = await start(url);
  t.after(() => app.close());
  const register = { login: 'pg_student', name: 'Тест қазақша <script> ?', password, accept: true };
  assert.equal((await app.send('register', { method: 'POST', body: register, requestOrigin: 'http://other.test' })).status, 403);
  const result = await app.send('register', { method: 'POST', body: register });
  assert.equal(result.status, 201);
  let cookie = result.headers.get('set-cookie').split(';')[0];
  assert.equal((await result.json()).user.name, register.name);
  assert.equal((await app.send('register', { method: 'POST', body: register })).status, 409);
  const writes = await Promise.all([1, 2].map((bestQuiz) => app.send('progress', { method: 'PUT', cookie, body: { revision: 0, progress: { bestQuiz } } })));
  assert.deepEqual(writes.map(({ status }) => status).sort(), [200, 409]);
  const expected = await (await app.send('account', { cookie })).json();
  assert.equal(expected.revision, 1);
  const feedback = await app.send('feedback', { method: 'POST', cookie, body: { category: 'idea', message: 'Добавьте новые казахские диалоги.' } });
  assert.equal(feedback.status, 201);
  const { id } = await feedback.json();
  assert.equal(typeof id, 'number');
  assert.equal((await app.send('admin/feedback', { cookie })).status, 403);
  await db.prepare('UPDATE accounts SET admin = ? WHERE login = ?').run(1, register.login);
  const queue = await app.send('admin/feedback', { cookie });
  assert.equal(queue.status, 200);
  const list = await queue.json();
  assert.equal(list.counts.open, 1);
  assert.equal(list.accounts, 1);
  assert.equal(typeof list.entries[0].created, 'number');
  assert.equal((await app.send('admin/feedback/' + id, { method: 'PATCH', cookie, body: { state: 'closed' } })).status, 200);
  assert.equal((await app.send('account', { method: 'PATCH', cookie, body: { name: 'Новое имя', weeklyGoal: 5 } })).status, 200);
  await app.close();
  app = await start(url);
  const restored = await (await app.send('account', { cookie })).json();
  assert.deepEqual(restored.progress, expected.progress);
  assert.equal(restored.user.weeklyGoal, 5);
  assert.equal((await app.send('health')).status, 200);
  assert.equal((await app.send('logout', { method: 'POST', cookie })).status, 200);
  assert.equal((await (await app.send('account', { cookie })).json()).user, null);
  const login = await app.send('login', { method: 'POST', body: { login: register.login, password } });
  assert.equal(login.status, 200);
  cookie = login.headers.get('set-cookie').split(';')[0];
  assert.equal((await app.send('account', { method: 'DELETE', cookie, body: { password } })).status, 200);
  assert.equal((await db.prepare('SELECT count(*) AS total FROM sessions').get()).total, 0);
  assert.equal((await db.prepare('SELECT count(*) AS total FROM feedback').get()).total, 0);
});

test('SQLite migration is lossless, preserves sequence values and refuses a second import', { skip: !connection }, async (t) => {
  const { url, db } = await fixture(t);
  const directory = await mkdtemp(join(tmpdir(), 'til-pg-migration-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const path = join(directory, 'source.sqlite');
  const sqlite = openDatabase(path);
  sqlite.prepare('INSERT INTO accounts(id,login,name,salt,password_hash,progress,progress_rev,admin) VALUES(?,?,?,?,?,?,?,?)')
    .run(42, 'migrated', 'Қазақша', 'salt', 'hash', '{"bestQuiz":4}', 7, 1);
  sqlite.prepare('INSERT INTO sessions(digest,account_id,expires) VALUES(?,?,?)').run('session-hash', 42, Date.now() + 60000);
  sqlite.prepare('INSERT INTO feedback(id,account_id,category,message,created,state) VALUES(?,?,?,?,?,?)')
    .run(99, 42, 'idea', 'Preserve this message', Date.now(), 'closed');
  const before = sqlite.prepare('SELECT * FROM accounts').get();
  sqlite.close();
  assert.deepEqual(await migrateSqlite(path, url), { accounts: 1, sessions: 1, feedback: 1 });
  assert.deepEqual({ ...await db.prepare('SELECT * FROM accounts').get() }, { ...before });
  assert.equal((await db.prepare('SELECT * FROM feedback').get()).state, 'closed');
  const added = await db.prepare('INSERT INTO accounts(login,name,salt,password_hash) VALUES(?,?,?,?)').run('next', 'Next', 'salt', 'hash');
  assert.equal(added.lastInsertRowid, 43);
  await assert.rejects(migrateSqlite(path, url), /только в пустую/);
  assert.equal((await db.prepare('SELECT count(*) AS total FROM accounts').get()).total, 2);
});

test('a failed SQLite import rolls back every destination table', { skip: !connection }, async (t) => {
  const { url, db } = await fixture(t);
  const directory = await mkdtemp(join(tmpdir(), 'til-pg-rollback-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const path = join(directory, 'broken.sqlite');
  const sqlite = openDatabase(path);
  sqlite.prepare('INSERT INTO accounts(login,name,salt,password_hash) VALUES(?,?,?,?)').run('valid', 'Valid', 'salt', 'hash');
  sqlite.exec('PRAGMA foreign_keys = OFF');
  sqlite.prepare('INSERT INTO feedback(account_id,category,message,created) VALUES(?,?,?,?)').run(999, 'idea', 'Orphaned record', Date.now());
  sqlite.close();
  await assert.rejects(migrateSqlite(path, url));
  assert.equal((await db.prepare('SELECT count(*) AS total FROM accounts').get()).total, 0);
  assert.equal((await db.prepare('SELECT count(*) AS total FROM feedback').get()).total, 0);
});
