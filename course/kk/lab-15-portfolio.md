# Тіл Mix жеке жобасының портфолиосы

Репозиторий — 15 апталық ортақ портфолио. Құжат кодпен бірге, тарихи кесінді GitHub-та. [Сайт](https://ameke111.github.io/til-mix/) · [Күнтізбе](semester-plan.md)

| Әдістеме артефактісі | Орны |
|---|---|
| Жарғы, бизнес-кейс, TCO/ROI | [ЗЖ 3](lab-03.md), [ноутбук](../tco-model.ipynb) |
| Бес ADR | [001](adr-001.md), [002](adr-002.md), [003](adr-003.md), [004](adr-004.md), [005](adr-005.md) |
| Тараптар/коммуникация | [ЗЖ 4](lab-04.md) |
| Story map/бэклог/функционалдық емес талап | [Карта](../story-map.excalidraw), [тақта](https://github.com/users/Ameke111/projects/1), [ЗЖ 4](lab-04.md) |
| WBS/релиз/тәуелділік/RACI | [ЗЖ 5](lab-05.md) |
| Monte Carlo | [ЗЖ 6](lab-06.md), [ноутбук](../forecast.ipynb) |
| RAID/қауіп/сәйкестік | [ЗЖ 7](lab-07.md), [модель](../threat-model.json) |
| SoW/SLA/SLO/бюджет/юнит-экономика | [ЗЖ 8](lab-08.md), [Python](../budget-model.py) |
| Ағын/S1/S2 ретро | [ЗЖ 9](lab-09.md), [оқиғалар](../flow-evidence.json), [график](../flow-dashboard.png) |
| CI/CD/DORA | [Actions](../../.github/workflows/pages.yml), [ЗЖ 10](lab-10.md), [дашборд](../dora-dashboard.png) |
| QA/UAT/postmortem/runbook | [ЗЖ 11](lab-11.md), [шара](lab-11-backlog.md) |
| ЖИ/eval/смета | [ЗЖ 12](lab-12.md), [32 мысал](../lab-12-eval.tsv), [нәтиже](../lab-12-results.json) |
| PM автоматтандыру/салыстыру | [ЗЖ 13](lab-13.md), [workflow](../../.github/workflows/pm-status.yml), [S1](S1.md), [S2](S2.md) |
| WSJF/басшы дашборды/мәртебе | [ЗЖ 14](lab-14.md), [CSV](../lab-14-wsjf.csv), [ноутбук](../lab-14-dashboard.ipynb), [мәртебе](lab-14-status.md) |
| Презентация/сабақтар/түйіндеме/рөлдік кейс | [PPTX](lab-15-defense.pptx), [талдау](lab-15-lessons.md), [түйіндеме](lab-15-resume.md), [25 минут сценарий](lab-15.md) |

Сыртқы растау әр есепте көрсетілген. Қорғауға бір код нұсқасын және тексерілетін факт сілтемелерін қолдану.

## 2026 жылғы 4 желтоқсан редакциясы

Әр ЗЖ: тарихи контекст, соңында жаңарту. [Салыстыру](requirements-checklist.md), [архитектура](current-architecture.md), [жаңа дәлел көрсеткіші](../evidence-2026-12-03/README.md), [дашборд](../evidence-2026-12-03/review-dashboard.png). Есеп: `python course/review-evidence.py`.

Екі сұхбат, тәуелсіз баға, 14 UAT, демеуші, қорғау, сұхбат материалы [пакетте](external-session-pack.md), өткізуі ашық. Өзіндік баға/эталонды студент бекітеді. Оған дейін әдістеме толық жабылды демейміз.

ZIP: код/dist/сессиясыз PG/CPU образ/GGUF/Vosk/әдістеме/есеп/notebook/ADR/график/PPTX. `lab12/13/14` — бөлек Cyber Alert. `.env`, Git құпиясы, node_modules, жұмыс SQLite жоқ. Аккаунт дампын жариялауға бөлек иесіздендіру керек; бұл жинақ келісілген беруге арналған.
