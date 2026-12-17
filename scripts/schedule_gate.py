"""GitHub 예비 예약 실행이 쓸데없이 겹치지 않게 막는 문지기.

사용: python3 scripts/schedule_gate.py news.json 25
  → news.json의 updatedAt("2026.12.17 08:09 (KST)")이 25분 안이면 skip=1 을 남겨
    이후 단계(수집·올리기)를 건너뛰게 합니다. 시각을 못 읽으면 건너뛰지 않고 수집합니다.
Cloudflare 예약 실행기(workflow_dispatch)나 수동 실행 때는 워크플로가 이 단계를 부르지 않습니다.
"""
import json
import os
import sys
from datetime import datetime, timedelta, timezone

KST = timezone(timedelta(hours=9))


def minutes_since_update(path, now=None):
    with open(path, encoding='utf-8') as f:
        text = json.load(f)['updatedAt']
    last = datetime.strptime(text.replace(' (KST)', '').strip(), '%Y.%m.%d %H:%M').replace(tzinfo=KST)
    now = now or datetime.now(timezone.utc)
    return (now - last).total_seconds() / 60


def main():
    path, limit = sys.argv[1], float(sys.argv[2])
    try:
        age = minutes_since_update(path)
        skip = age < limit
        print(f'마지막 갱신 {age:.0f}분 전 (기준 {limit:.0f}분) →', '이번 예비 실행은 건너뜀' if skip else '수집 시작')
    except Exception as e:  # 파일·형식 문제면 안전하게 수집 진행
        skip = False
        print('갱신 시각을 읽지 못해 수집 진행:', e)
    out = os.environ.get('GITHUB_OUTPUT')
    if out:
        with open(out, 'a', encoding='utf-8') as f:
            f.write(f'skip={"1" if skip else "0"}\n')


if __name__ == '__main__':
    main()
