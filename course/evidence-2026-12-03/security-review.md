# Проверка безопасности исходников, 3 декабря 2026

Область: 160 файлов Тіл Mix из Git working tree, подготовленных в отдельном каталоге. Исключены `.git`, `.til-data`, `node_modules`, `dist`, приватные `.env`, дампы и сторонние `lab12/13/14`. Поэтому результаты нельзя распространять на всю историю Git, персональные файлы или безопасность опубликованной БД.

Gitleaks image digest `sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f`, команда `detect --source=/repo --no-git --redact --report-format json --report-path /dev/stdout`. Просканировано 2,93 МБ, exit 0, находок нет. [Журнал](gitleaks.txt).

Trivy 0.76.2: `fs --scanners vuln --format json /repo`, база advisories обновлена перед прогоном. [Чистый JSON](trivy.json). Один target `package-lock.json`, vulnerabilities=0. Dev-dependencies в этом локальном режиме исключены по умолчанию. CI `pages.yml` включает dev-deps и блокирует HIGH/CRITICAL. Выход 0 сам по себе не доказывает отсутствие уязвимостей без анализа массива Results.

Нулевые результаты не являются пентестом, юридическим заключением и гарантией безопасности. При изменении lock-файла повторить npm audit/Trivy; при смене способа передачи проверить секреты и состав дампа. Веса/образы проверяются по отдельным digest и manifest. Текущие угрозы и меры: [архитектура](../current-architecture.md), [ЛЗ 7](../lab-07.md).
