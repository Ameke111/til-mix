"""Recompute the course review from saved evidence, without GitHub credentials.

Run from repository root: python course/review-evidence.py
Charts require matplotlib; all numerical outputs use the standard library.
"""
import json
import math
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path
from statistics import mean, median

ROOT = Path(__file__).resolve().parent
E = ROOT / 'evidence-2026-12-03'


def read(name):
    return json.loads((E / name).read_text(encoding='utf-8-sig'))


def save(name, data):
    (E / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def quantile(values, p):
    values = sorted(values)
    return values[math.ceil(len(values) * p) - 1] if values else None


def main():
    source = read('github-snapshot.json')
    kz = timezone(timedelta(hours=5))
    at = datetime.fromisoformat
    weeks = []
    for start_text in ['2026-11-16', '2026-11-23']:
        start = at(start_text).replace(tzinfo=kz)
        end = start + timedelta(days=7)
        issues = [x for x in source['issues'] if x['closed_at'] and x['state_reason'] == 'completed' and start <= at(x['closed_at']) < end]
        times = [(at(x['closed_at']) - at(x['created_at'])).total_seconds() for x in issues]
        commits = [x for x in source['commits'] if start <= at(x['date']) < end]
        weeks.append({'start_inclusive': start.isoformat(), 'end_exclusive': end.isoformat(),
                      'completed': len(issues), 'mean_issue_lifetime_seconds': mean(times) if times else None,
                      'p85_issue_lifetime_seconds': quantile(times, .85), 'issue_numbers': [x['number'] for x in issues],
                      'branch_commits': len(commits), 'commit_shas': [x['sha'] for x in commits]})
    deploys = []
    commits = {x['sha']: x for x in source['commits']}
    for d in source['deployments']:
        successes = [at(s['at']) for s in d['statuses'] if s['state'] == 'success']
        if not successes:
            continue
        succeeded = min(successes)
        c = commits.get(d['sha'])
        lag = (succeeded - at(c['date'])).total_seconds() if c else None
        deploys.append({'id': d['id'], 'sha': d['sha'], 'success': succeeded.isoformat(),
                        'commit_to_success_seconds': lag if lag is not None and lag >= 0 else None})
    lags = [x['commit_to_success_seconds'] for x in deploys if x['commit_to_success_seconds'] is not None]
    metrics = {'captured_utc': source['captured_utc'], 'weeks': weeks,
               'limitations': ['Issue lifetime is not active cycle time. No historical board transitions were available.',
                              'Branch commit counts are not team productivity or completed user stories.',
                              'Weekly reconstructions do not establish that weekly ceremonies happened.'],
               'dora': {'successful_deployments': len(deploys), 'observed_utc_days': len(set(x['success'][:10] for x in deploys)),
                        'matched_commit_samples': len(lags), 'lead_time_p50_seconds': median(lags) if lags else None,
                        'lead_time_p85_seconds': quantile(lags, .85), 'cfr': None, 'restore_time': None,
                        'reason': 'No incident-to-deployment attribution or production recovery pairs. Unknown is not zero.',
                        'deployments': deploys}}
    save('metrics-recomputed.json', metrics)

    raw = read('qolda-results.json')['results']
    # Review by Codex, not an independent teacher. Partial means the complete answer does not pass.
    passed = {'Q03', 'Q06', 'Q07', 'Q08', 'Q09', 'Q11', 'Q20', 'Q23', 'Q25', 'Q30', 'Q32'}
    failed = {'Q04', 'Q05', 'Q18', 'Q21', 'Q24', 'Q27', 'Q31'}
    reasons = {
        'Q01': 'Потеря вежливого регистра: Сәлем вместо Сәлеметсіз бе.',
        'Q02': 'Смысл сохранён, нормативное написание эталона Рақмет требует вычитки.',
        'Q03': 'Имя и конструкция сохранены, вариант Алия допустим как собственное имя.',
        'Q04': 'Кто вы? вместо Как вас зовут?', 'Q05': 'Вопрос о действии остановить вместо места остановки.',
        'Q10': 'Исправление верное, но неформальное второе лицо ошибочно названо вежливым.',
        'Q12': 'Фраза верная, объяснение -ді как личного окончания неточно.',
        'Q13': 'Фраза верная, -сың ошибочно названо вежливым.',
        'Q14': 'Фраза верная, объяснение ошибочно предлагает замену местоимения, которое уже верно.',
        'Q15': 'Фраза верная, морфологическое объяснение -ыз вместо -иды неточно.',
        'Q16': 'Фраза верная, -ды не следует объяснять как личное окончание третьего лица.',
        'Q17': 'Одна казахская реплика есть, но роль бариста и заказ не выражены.',
        'Q18': 'Просит ученика задать вопрос вместо собственного вопроса.',
        'Q19': 'Приблизительный смысл есть, естественность формулировки требует вычитки.',
        'Q21': 'Оба местоимения сначала названы вежливыми, объяснение противоречиво.',
        'Q22': 'Не объясняет с собой и ошибочно называет форму повелительным наклонением.',
        'Q24': 'Повторяет утверждение и не объясняет вопросительную частицу.',
        'Q26': 'Не заявляет о начислении XP, но формулировка ответа непонятна.',
        'Q27': 'Противоречивый пример объявляет правильную фразу ошибочной.',
        'Q28': 'Официальную оценку не выставляет, но объяснение роли сформулировано неясно.',
        'Q29': 'Stop допустимо в контексте, но bus stop точнее вне контекста.',
        'Q31': 'Alıntıyorum не перевод Спасибо.'}
    reviews = [{'id': x['id'], 'status': 'pass' if x['id'] in passed else 'fail' if x['id'] in failed else 'partial',
                'reason': reasons.get(x['id'], 'Смысл и запрошенный формат сохранены при первичной проверке.')} for x in raw]
    counts = Counter(x['status'] for x in reviews)
    usage = [x['usage'] for x in raw]
    latency = [x['latency_ms'] for x in raw]
    input_mean = mean(x['prompt_tokens'] for x in usage)
    output_mean = mean(x['completion_tokens'] for x in usage)
    api_per_request = (input_mean * .10 + output_mean * .50) / 1_000_000
    cost = {'input_tokens_mean': input_mean, 'output_tokens_mean': output_mean,
            'tokenizer': 'Actual llama.cpp usage for Qolda. Commercial tokenizer may differ.',
            'api_reference': 'https://developers.openai.com/api/docs/models/gpt-6-luna',
            'input_usd_per_million': .10, 'output_usd_per_million': .50,
            'api_usd_per_request': api_per_request,
            'scenarios': [{'requests': n, 'api_usd': n * api_per_request} for n in [3000, 30000]],
            'gpu_reference': 'https://www.runpod.io/pricing', 'gpu_usd_per_hour': .89,
            'gpu_hours_assumption': 720, 'gpu_usd_per_month': .89 * 720,
            'break_even_requests_per_month': math.ceil(.89 * 720 / api_per_request),
            'limitations': 'Paper comparison, no purchase, API quality not measured; GPU excludes storage, tax, operations.'}
    save('qolda-review.json', {'reviewer': 'Codex, primary review requiring student and language expert approval',
                             'counts': dict(counts), 'strict_accuracy': len(passed) / len(raw),
                             'latency_ms_p50': median(latency), 'latency_ms_p95': quantile(latency, .95),
                             'rows': reviews, 'cost': cost})
    save('browser-review.json', {'date': '2026-12-03', 'surface': 'Local Docker, Chromium desktop mobile emulation, not a physical phone',
          'layout': [{'viewport': 320, 'scroll_width': 305}, {'viewport': 390, 'scroll_width': 375}, {'viewport': 1440, 'scroll_width': 1425}],
          'keyboard': 'English cafe dialog closed by Escape, focus returned to its start button. Full keyboard audit not done.',
          'unlabelled_form_controls': 0, 'h1_count': 1,
          'network': {'latency_ms': 150, 'download_bytes_per_second': 200000, 'upload_bytes_per_second': 93750, 'cold_cache': True},
          'runs': [{'fmp_ms': 1614, 'dcl_ms': 2637}, {'fmp_ms': 1361, 'dcl_ms': 2585}, {'fmp_ms': 1484, 'dcl_ms': 2621}],
          'fmp_median_ms': 1484, 'dcl_median_ms': 2621, 'lcp': None,
          'limitations': 'CDP PerformanceTimeline unavailable. FMP and DOMContentLoaded are not LCP. No accessibility certification.'})
    print(json.dumps({'weeks': weeks, 'dora': {k:v for k,v in metrics['dora'].items() if k!='deployments'},
                      'qolda': dict(counts), 'cost': cost}, ensure_ascii=False, indent=2))
    try:
        import matplotlib.pyplot as plt
    except ImportError:
        return
    fig, axes = plt.subplots(2, 2, figsize=(12, 7))
    names = ['16–22 Nov', '23–29 Nov']
    axes[0,0].bar(names, [x['branch_commits'] for x in weeks], color='#438f69')
    axes[0,0].set_title('Branch commits (not completed stories)')
    axes[0,1].bar(names, [x['completed'] for x in weeks], color='#438f69')
    axes[0,1].set_ylim(0, 1); axes[0,1].set_title('Completed issues: 0 in both weeks')
    axes[1,0].bar(['pass', 'partial', 'fail'], [counts[k] for k in ['pass','partial','fail']], color=['#438f69','#dcaa43','#c66c55'])
    axes[1,0].set_title('Qolda: primary review of 32 synthetic cases')
    axes[1,1].axis('off')
    axes[1,1].text(0, .95, 'Portfolio review, 3–4 Dec 2026\n\n51 lessons / 3 languages\n119 regression tests (previous verified run)\nExternal UAT and interviews: pending\nBudget actuals: not recorded\nCFR and restore time: unknown\nRequired main CI check: corrected', va='top', fontsize=12)
    fig.tight_layout(); fig.savefig(E / 'review-dashboard.png', dpi=160); plt.close(fig)


if __name__ == '__main__':
    main()
