# Доказательства ревизии ЛЗ 1–15

Замеры 3 декабря 2026 UTC и ночь 4 декабря UTC+5. Один исполнитель Ameke111, техническую подготовку и первичную рецензию выполнял Codex. Все результаты относятся к указанной области и среде; внешняя приёмка и языковая экспертиза ещё не проведены.

| Файл | Что подтверждает | Ограничение |
|---|---|---|
| [github-snapshot.json](github-snapshot.json) | 29 issues, 65 commits текущей ветки, 49 workflow runs, 23 deployments и доступные статусы | Снимок на указанное captured_utc, не полная история всех веток/переходов Projects |
| [branch-checks.json](branch-checks.json) | Обязательный strict Verify Til Mix после исправления | Состояние до изменения есть в snapshot; admin bypass сохранён |
| [metrics-recomputed.json](metrics-recomputed.json) | Два календарных окна и пары commit→deployment success | Нельзя вывести cycle time по In Progress, CFR/MTTR Н/Д |
| [review-dashboard.png](review-dashboard.png) | Визуальный сводный срез | Не скрывает нулевые недели и открытые внешние действия |
| [health-load.json](health-load.json), [журнал](health-load.txt) | 3 VU/8 с, 7605 requests, 0 failed, p95 4,277 мс | Короткая локальная проба без полного UI |
| [login-load.json](login-load.json), [журнал](login-load.txt) | 2 VU/4 login, setup+cleanup, p95 366,853 мс по шести запросам | Не тест предела нагрузки или длительной атаки |
| [browser-review.json](browser-review.json) | Эмуляция размеров, Escape, FMP/DCL | FMP≠LCP; физический телефон не проверен |
| [bundle-size.json](bundle-size.json) | Gzip HTML + стартовые JS/CSS = 97084 байт | Без lazy speech/audio, внешних шрифтов и HTTP overhead |
| [pages-smoke.json](pages-smoke.json) | Публичные HTML и 2 актива получили HTTP 200 | Не исполняет урок/аккаунт/микрофон; source_sha=null, поскольку локальный запуск не привязан к deployment SHA |
| [npm-audit.json](npm-audit.json) | 0 известных npm vulnerabilities в текущем lock | База advisories может изменяться |
| [monitoring-review.md](monitoring-review.md) | Собственный Uptime Kuma, исправление старого адреса 4318 на 4181, UP/200 подтверждён | Сбой монитора не равен простою app, старые uptime проценты не используются |
| [trivy.json](trivy.json), [безопасность](security-review.md), [Gitleaks](gitleaks.txt) | 0 runtime vulnerabilities / 0 source leaks в проверенном срезе | Не полная Git-история, не пентест, локальный Trivy без dev deps |
| [qolda-cases.json](qolda-cases.json) | 32 синтетических задания с эталонами | Составлены Codex, студент должен самостоятельно утвердить, нужна вычитка |
| [qolda-results.json](qolda-results.json) | Реальные ответы, HTTP статусы, usage и latency | Только этот набор/промпт/конфигурация |
| [qolda-review.json](qolda-review.json) | 11 pass/14 partial/7 fail и пересчёт стоимости | Первичная оценка Codex, не независимый эксперт |
| [pm-weekly.json](pm-weekly.json) | Два настоящих генеративных replay по календарным данным GitHub | Недельные ceremonies не доказаны, экономия человеческого труда не измерена |

Повторная регрессия этой редакции: `npm run lint` — exit 0; `node --test` с TIL_TEST_DATABASE_URL — **119 pass, 0 fail, 0 skip**, 6,678 с; `npm run build` — exit 0; `npm audit` — exit 0. Вывод тестов находится в рабочем техническом журнале, private .env не публикуется. CI сдаваемого коммита проверяется после push и может независимо воспроизвести этот набор.

Числа GitHub/Qolda/диаграмма воспроизводятся без учётных данных: `python course/review-evidence.py` из корня. Для PNG нужен matplotlib, для JSON достаточно Python standard library. Скрипт не меняет исходные ответы модели и не делает запросов в сеть. Дополнительные скрипты: [eval-qolda.mjs](../eval-qolda.mjs), [replay-pm.mjs](../replay-pm.mjs), [pages-smoke.mjs](../pages-smoke.mjs). Локальные ключи передаются только существующему контейнеру через его env и не печатаются.
