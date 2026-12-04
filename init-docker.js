import { randomBytes } from 'node:crypto';
import { writeFileSync, readFileSync } from 'node:fs';

try {
  writeFileSync('.env', 'POSTGRES_USER=til_mix\nPOSTGRES_DB=til_mix\nPOSTGRES_PASSWORD=' + randomBytes(24).toString('hex')
    + '\nTIL_PORT=4181\nPG_PORT=55432\nTIL_AI_KEY=' + randomBytes(32).toString('hex') + '\n', { flag: 'wx', mode: 0o600 });
  console.log('Создан .env с новым паролем PostgreSQL. Запуск: docker compose up -d --build');
} catch (error) {
  if (error.code === 'EEXIST') {
    const content = readFileSync('.env', 'utf8');
    if (!/^TIL_AI_KEY=.+$/m.test(content)) {
      const lines = content.split(/\r?\n/).filter((line) => !line.startsWith('TIL_AI_KEY='));
      writeFileSync('.env', lines.join('\n').trimEnd() + '\nTIL_AI_KEY=' + randomBytes(32).toString('hex') + '\n', { mode: 0o600 });
      console.log('Добавлен ключ модели; настройки PostgreSQL сохранены.');
    } else console.log('.env уже существует; настройки сохранены.');
  }
  else throw error;
}
