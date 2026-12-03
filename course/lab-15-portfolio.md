# Портфолио индивидуального проекта Тіл Mix

Репозиторий служит единым портфолио за 15 недель. Документы хранятся рядом с кодом, а исторические снимки открываются в GitHub. [Рабочий сайт](https://ameke111.github.io/til-mix/) · [Календарь](semester-plan.md)

| Артефакт по методичке | Где открыть |
|---|---|
| Устав, бизнес-кейс, TCO/ROI | [ЛЗ 3](lab-03.md), [ноутбук](tco-model.ipynb) |
| Пять записей ADR | [ADR 001](adr-001.md), [ADR 002](adr-002.md), [ADR 003](adr-003.md), [ADR 004](adr-004.md), [ADR 005](adr-005.md) |
| Стейкхолдеры, план коммуникаций | [ЛЗ 4](lab-04.md) |
| Story map, бэклог и НФТ | [Excalidraw](story-map.excalidraw), [доска](https://github.com/users/Ameke111/projects/1), [ЛЗ 4](lab-04.md) |
| WBS, релизы, зависимости, RACI | [ЛЗ 5](lab-05.md) |
| Monte Carlo и прогноз | [ЛЗ 6](lab-06.md), [ноутбук](forecast.ipynb) |
| RAID, модель угроз, чек-лист | [ЛЗ 7](lab-07.md), [модель](threat-model.json) |
| SoW, SLA/SLO, бюджет, юнит-экономика | [ЛЗ 8](lab-08.md), [модель бюджета](budget-model.py) |
| Поток и ретроспективы S1/S2 | [ЛЗ 9](lab-09.md), [события](flow-evidence.json), [графики](flow-dashboard.png) |
| CI/CD и DORA | [GitHub Actions](../.github/workflows/pages.yml), [ЛЗ 10](lab-10.md), [дашборд](dora-dashboard.png) |
| QA, UAT, postmortem, runbook | [ЛЗ 11](lab-11.md), [бэклог мер](lab-11-backlog.md) |
| ИИ-подсказка, eval и смета | [ЛЗ 12](lab-12.md), [32 примера](lab-12-eval.tsv), [результаты](lab-12-results.json) |
| Автоматизация PM и сверка | [ЛЗ 13](lab-13.md), [workflow](../.github/workflows/pm-status.yml), [отчёт S1](S1.md), [отчёт S2](S2.md) |
| WSJF, дашборд и статус | [ЛЗ 14](lab-14.md), [WSJF](lab-14-wsjf.csv), [дашборд](lab-14-dashboard.ipynb), [статус](lab-14-status.md) |
| Презентация, извлечённые уроки, резюме и ролевой кейс | [Защита](lab-15-defense.pptx), [ретроспектива](lab-15-lessons.md), [резюме](lab-15-resume.md), [сценарий на 25 минут](lab-15.md) |

Внешние подтверждения отмечены в соответствующих отчётах. Для защиты использовать одну версию репозитория и ссылки на проверяемые факты.

## Текущая сдаваемая редакция 4 декабря 2026

В каждой ЛЗ сначала указан исторический контекст, затем раздел актуализации. Полная сверка обязательных пунктов: [requirements-checklist.md](requirements-checklist.md). Текущая архитектура/данные/запуск: [current-architecture.md](current-architecture.md). Новые фактические JSON, сканы, k6, browser review, Qolda eval и PM weekly replay: [указатель доказательств](evidence-2026-12-03/README.md). Сводный [дашборд](evidence-2026-12-03/review-dashboard.png) пересчитывается `python course/review-evidence.py`.

Материалы для двух интервью, независимой оценки, 14 внешних UAT-сценариев, разговора со спонсором, защиты и собеседования: [external-session-pack.md](external-session-pack.md). Проведение ещё открыто. Личная самооценка и утверждение языковых эталонов остаются за студентом. Полностью закрытой методичку до этих действий не объявляем.

В ZIP есть исходники/сборка, PostgreSQL dump без активных сессий, CPU Docker images, Qolda GGUF, Vosk, методичка, все отчёты, notebooks, ADR, графики и обновлённый PPTX. Сторонние каталоги lab12/13/14 относятся к Cyber Alert и включены отдельно. Архив не содержит .env, Git credential, node_modules и рабочую SQLite. Публично распространять дамп аккаунтов без обезличивания нельзя; этот комплект предназначен для согласованной передачи проекта.
