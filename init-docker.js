import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';

try {
  writeFileSync('.env', 'POSTGRES_USER=til_mix\nPOSTGRES_DB=til_mix\nPOSTGRES_PASSWORD=' + randomBytes(24).toString('hex')
    + '\nTIL_PORT=4181\nPG_PORT=55432\n', { flag: 'wx', mode: 0o600 });
  console.log('Создан .env с новым паролем PostgreSQL. Запуск: docker compose up -d --build');
} catch (error) {
  if (error.code === 'EEXIST') console.log('.env уже существует; настройки сохранены.');
  else throw error;
}
