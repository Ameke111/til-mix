# Тіл Mix: PostgreSQL и Docker

Сайт и PostgreSQL запускаются двумя контейнерами. Node.js на компьютере не нужен для самого запуска Docker; нужен только для удобной генерации `.env` и локальной разработки. Docker Desktop должен работать в режиме Linux containers.

## Первый запуск

```sh
npm run docker:init
docker compose up -d --build --wait
```

Первая команда создаёт `.env` со случайным паролем; существующий файл не перезаписывается. Без Node.js скопируй `.env.example` в `.env` и замени `POSTGRES_PASSWORD` на случайный пароль из латинских букв и цифр. При использовании URL-спецсимволов пароль в `DATABASE_URL` необходимо кодировать.

Открой <http://127.0.0.1:4181/>. Создай аккаунт или перенеси имеющуюся SQLite-базу **до начала регистрации в новой базе**. Образы, npm-пакеты и модель распознавания речи скачиваются при первой сборке. Готовый образ содержит аудио, сборку сайта, worker и модель Vosk; личные файлы, `.env`, SQLite и веса Qolda в образ не включаются.

## Данные и перезапуск

```sh
docker compose ps
docker compose logs --tail 50 app
docker compose stop
docker compose start --wait
```

Данные PostgreSQL находятся в именованном томе `til-mix_postgres_data`. Пересоздание приложения и `docker compose down` сохраняют том. **`docker compose down -v` удаляет базу**; для обычной остановки эту команду не используй. Пароль в `.env` необходимо сохранить: смена значения не меняет пароль уже созданной базы.

## Подключение через pgAdmin

- Host: `127.0.0.1`, port: `55432`.
- Maintenance database и username: `til_mix` (или значения `POSTGRES_DB` / `POSTGRES_USER` из `.env`).
- Password: значение `POSTGRES_PASSWORD` из `.env`.

Оба опубликованных порта привязаны к loopback. PostgreSQL из контейнера приложения доступен по имени `db`, порт `5432`. Не указывай `localhost` для соединения контейнера с другим контейнером.

## Перенос из SQLite

Исходная SQLite-база остаётся без изменений. Останови старый сайт на время создания копии, либо создай согласованную копию через `backup()` из `node:sqlite`. Скопируй `.til-data/til-mix.sqlite` в отдельную резервную папку. Не копируй один файл работающей WAL-базы без её журнала.

Запусти только PostgreSQL:

```sh
docker compose up -d db --wait
```

В PowerShell из папки проекта (подставь полный путь к резервной копии):

```powershell
$copy = (Resolve-Path '.til-data/backup-before-postgres.sqlite').Path
docker compose run --rm --no-deps --volume "${copy}:/import/source.sqlite:ro" app node migrate-sqlite.js /import/source.sqlite
docker compose up -d app --wait
```

Перед этим образ `app` должен быть собран командой `docker compose build app`. Импорт использует одну транзакцию и допускается только в пустую целевую базу. Переносятся аккаунты, хеши паролей, роли, настройки, прогресс, ревизии, сессии и обращения. Последовательности ID обновляются. Повторный импорт отказывается менять непустую базу. Ошибка откатывает вставки; источник никогда не удаляется. Гостевой прогресс из браузера переносится через экспорт/импорт профиля.

## Администратор

Сначала создай нужный аккаунт на сайте, затем:

```sh
docker compose exec app node admin.js grant my_login
docker compose exec app node admin.js revoke my_login
```

Обнови страницу после изменения роли. Демо с автоматическим владельцем остаётся отдельным локальным режимом `npm run demo`, использующим SQLite в памяти.

## Резервная копия PostgreSQL

Дамп сначала создаётся внутри контейнера, чтобы PowerShell не перекодировал бинарные данные:

```sh
docker compose exec db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc -f /tmp/til-mix.dump'
docker compose cp db:/tmp/til-mix.dump ./til-mix.dump
```

Храни дамп отдельно и не добавляй его в Git: в нём аккаунты и прогресс. Восстановление выполняй в отдельную пустую базу через `pg_restore`, затем проверяй количество аккаунтов и вход пользователя.

## Локальная разработка с PostgreSQL

```powershell
$env:DATABASE_URL='postgresql://til_mix:YOUR_PASSWORD@127.0.0.1:55432/til_mix'
npm start
```

Без `DATABASE_URL` локальный сервер продолжает использовать SQLite. Обычный `npm start` не загружает `.env` автоматически: Compose использует его для подстановки, а локальный Node получает переменные из окружения.

## ИИ-помощник

### Qolda внутри Docker

Модель `.til-data/Qolda-Q4_K_M.gguf` монтируется только для чтения. Для запуска нужен Docker Desktop, а в режиме GPU — совместимая NVIDIA и поддержка GPU в Docker. Рекомендуется не менее 16 ГБ ОЗУ и 6 ГБ свободной памяти для Docker. Сама Qolda занимает около 2,5 ГБ на диске. API модели доступен только внутри Docker-сети; браузер общается с API сайта. Ключ генерирует `docker:init`, он остаётся в `.env` и не передаётся клиенту.

```sh
npm run docker:init
npm run docker:ai:gpu
```

Без NVIDIA:

```sh
npm run docker:ai
```

Открой <http://127.0.0.1:4181/#assistant> и выбери режим «Нейросеть». Первый запуск загружает образ и модель. GPU-вариант использует контекст 8192; CPU-вариант — 4096 и меньшие пакеты обработки для снижения расхода памяти. На процессоре ответы заметно медленнее. Не запускай два экземпляра Qolda одновременно.

Команды без Node.js: `docker compose -f compose.yaml -f compose.ai.yaml -f compose.gpu.yaml up -d --build --wait` для NVIDIA и та же команда без последнего `-f compose.gpu.yaml` для CPU. Остановка: соответствующая команда `docker compose ... stop`. Обычный `docker compose up` использует только базовую конфигурацию, поэтому режим выбирай явно.

Для контейнерного llama.cpp используются [официальные образы](https://github.com/ggml-org/llama.cpp/blob/master/docs/docker.md). Qolda Q4_K_M взята из [ISSAI Qolda_GGUF](https://huggingface.co/issai/Qolda_GGUF); SHA-256 файла: `670a2c7a8b09bdf70c35b2b4d26a0c3bab182b78164a18266161c3cdb7b1c74d`.

### Другой endpoint

Режим «Фразы из уроков» работает сразу. Для внешней нейросети в базовой Compose-конфигурации задай в `.env` HTTPS-адрес `TIL_AI_URL`, `TIL_AI_MODEL` и при необходимости `TIL_AI_KEY`, затем пересоздай `app`. HTTP разрешён для loopback и отдельно включённого фиксированного сервиса `http://model:8080/v1/chat/completions`. Произвольные HTTP endpoint и `host.docker.internal` не допускаются. Текущий `npm run ai` запускает модель на loopback со случайным временным ключом и рассчитан на локальный Node-сервер; он также поддерживает PostgreSQL через `DATABASE_URL`. Веса модели не запекаются в образ приложения.

## Проверки

```sh
npm run lint
npm test
npm run build
docker compose config --quiet
```

Интеграционные тесты PostgreSQL включаются переменной `TIL_TEST_DATABASE_URL`. Учётной записи тестовой базы нужны права на создание схем. Каждый тест создаёт случайную схему `til_test_*`, проверяет API/миграцию и удаляет только её. Для CI используется отдельный PostgreSQL service; без переменной эти три теста пропускаются.

Драйвер использует пул соединений и параметризованные запросы ([node-postgres](https://node-postgres.com/features/queries)). Том PostgreSQL 18 монтируется в `/var/lib/postgresql` в соответствии с [официальным образом](https://hub.docker.com/_/postgres).
