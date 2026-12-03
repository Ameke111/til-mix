import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openPostgres } from './postgres.js';

export async function migrateSqlite(sourcePath, databaseUrl) {
  if (!databaseUrl) throw new Error('DATABASE_URL обязателен.');
  const source = new DatabaseSync(sourcePath, { readOnly: true });
  const target = openPostgres(databaseUrl);
  let client;
  try {
    await target.ready;
    client = await target.pool.connect();
    await client.query('BEGIN');
    await client.query('LOCK TABLE accounts, sessions, feedback IN ACCESS EXCLUSIVE MODE');
    const { rows: [counts] } = await client.query('SELECT (SELECT count(*) FROM accounts) + (SELECT count(*) FROM sessions) + (SELECT count(*) FROM feedback) AS total');
    if (Number(counts.total) !== 0) throw new Error('Перенос разрешён только в пустую PostgreSQL-базу. Данные не изменены.');
    source.exec('BEGIN');
    const tables = {
      accounts: ['id', 'login', 'name', 'salt', 'password_hash', 'weekly_goal', 'progress', 'progress_rev', 'admin'],
      sessions: ['digest', 'account_id', 'expires'],
      feedback: ['id', 'account_id', 'category', 'message', 'created', 'state']
    };
    const result = {};
    for (const [table, columns] of Object.entries(tables)) {
      const records = source.prepare(`SELECT ${columns.join(',')} FROM ${table}`).all();
      const placeholders = columns.map((_, index) => '$' + (index + 1)).join(',');
      for (const row of records) {
        await client.query(`INSERT INTO ${table}(${columns.join(',')}) VALUES(${placeholders})`, columns.map((column) => row[column]));
      }
      result[table] = records.length;
    }
    for (const table of ['accounts', 'feedback']) {
      await client.query(`SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM ${table}`);
    }
    source.exec('COMMIT');
    await client.query('COMMIT');
    return result;
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    throw error;
  } finally {
    client?.release();
    source.close();
    await target.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if (!process.argv[2] || process.argv.length !== 3) throw new Error('Использование: npm run db:migrate -- <путь-к-копии.sqlite>');
    console.log('Перенесено:', await migrateSqlite(resolve(process.argv[2]), process.env.DATABASE_URL));
  } catch (error) {
    console.error(error.message.startsWith('Перенос') || error.message.startsWith('Использование') || error.message.startsWith('DATABASE_URL')
      ? error.message : 'Перенос не выполнен. Проверь путь к SQLite, версию схемы и подключение PostgreSQL.');
    process.exitCode = 1;
  }
}
