"""하노이 주재원·가족에게 필요한 뉴스를 모아 news.json으로 저장합니다.

GitHub Actions가 30분마다 이 스크립트를 실행합니다(.github/workflows/news.yml).
출처: 구글 뉴스 RSS (제목·언론사·날짜·원문 링크만 저장, 본문은 저장하지 않음)
검색어를 추가하거나 바꾸려면 아래 FEEDS 목록만 고치면 됩니다.
"""
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

KST = timezone(timedelta(hours=9))
DAYS = 7          # 최근 며칠치 뉴스만
PER_FEED = 15     # 피드 하나에서 가져올 최대 기사 수
TOTAL = 150       # 전체 최대 기사 수

# (지역, 분류, 검색어) — 검색어가 None이면 한국 주요뉴스 헤드라인
# 지역: vn 베트남 / krvn 한-베 / kr 한국
FEEDS = [
    # 베트남·하노이 현지 소식
    ('vn', '생활', '하노이'),
    ('vn', '생활', '베트남 비자 OR 거주증 OR 출입국'),
    ('vn', '생활', '하노이 날씨 OR 태풍 OR 미세먼지'),
    ('vn', '생활', '하노이 교통 OR 지하철 OR 오토바이'),
    ('vn', '생활', '베트남 물가 OR 전기요금 OR 휘발유'),
    ('vn', '경제', '베트남 경제'),
    ('vn', '경제', '베트남 부동산'),
    ('vn', '금융', '베트남 금융 OR 은행 OR 중앙은행'),
    ('vn', '금융', '베트남 동화 환율'),
    ('vn', '금융', 'VN지수 OR 베트남 증시'),
    ('vn', '사회', '베트남 사회 OR 사건 OR 사고'),
    ('vn', '사회', '베트남 정부 OR 법 개정 OR 시행'),
    ('vn', '시사', '베트남 공산당 OR 또 럼 OR 총리'),
    # 한국-베트남
    ('krvn', '교민', '베트남 교민 OR 한인'),
    ('krvn', '교민', '주베트남 대사관 OR 하노이 한국'),
    ('krvn', '교민', '베트남 한국국제학교 OR 하노이 한국학교'),
    ('krvn', '경제', '한국 베트남 협력 OR 교역 OR 투자'),
    ('krvn', '금융', '베트남 한국 은행 OR 신한베트남 OR 우리베트남'),
    ('krvn', '경제', '삼성 베트남 OR LG 베트남'),
    # 실시간 속보 (최근 하루, 제목에 '속보'가 들어간 기사만)
    ('kr', '속보', '속보'),
    # 한국 주요 뉴스
    ('kr', '시사', None),
    ('kr', '경제', '#BUSINESS'),
    ('kr', '사회', '#NATION'),
    ('kr', '금융', '원달러 환율 OR 기준금리 OR 코스피'),
]

# 피드별 예외 설정: 기간(일)·최대 기사 수
# - 주요뉴스(None)는 중요도 순이라 큰 뉴스가 16번째쯤에 있기도 해서 30건까지 봅니다
FEED_DAYS = {'속보': 1}   # 검색 기간 (구글 검색은 일 단위만 됨)
FEED_HOURS = {'속보': 3}  # 실제로 남길 기간: 속보는 최근 3시간만
FEED_LIMIT = {None: 30, '속보': 12}

# 한국 속보에서 뺄 정당·선거 정치 기사 (은행 이름이 들어간 앱이라 정치적으로 치우쳐 보이지 않게)
# 외교·정상회담·경제 정책처럼 생활에 영향이 있는 기사는 남깁니다. 앱 화면(app.js POLITICS_RE)과 같은 목록이에요.
POLITICS_RE = re.compile(r'민주당|국민의힘|국힘|조국혁신당|개혁신당|지지율|여론조사|탄핵|최고위|원내대표|당대표|공천|국회의원|대선|총선|지방선거|특검|정당|여야|야당|여당')

BASE = 'https://news.google.com/rss'
TAIL = 'hl=ko&gl=KR&ceid=KR:ko'


def feed_url(q):
    if q is None:
        return f'{BASE}?{TAIL}'
    if q.startswith('#'):
        return f'{BASE}/headlines/section/topic/{q[1:]}?{TAIL}'
    days = FEED_DAYS.get(q, DAYS)
    return f'{BASE}/search?q={urllib.parse.quote(q + f" when:{days}d")}&{TAIL}'


RETRY_WAITS = (5, 15, 30)   # 구글이 잠시 막으면(429 등) 기다렸다 다시 시도하는 간격(초)


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (news collector)'})
    for wait in RETRY_WAITS + (None,):
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            # 429(요청 과다)·5xx(서버 일시 오류)만 다시 시도, 나머지는 바로 실패
            if wait is None or not (e.code == 429 or e.code >= 500):
                raise
            print('retry', e.code, f'{wait}s')
            time.sleep(wait)


def load_previous():
    # 직전 news.json — 피드가 끝내 실패하면 그 피드의 기사를 여기서 이어 씁니다
    try:
        with open('news.json', encoding='utf-8') as f:
            return json.load(f).get('items', [])
    except Exception:
        return []


def bigrams(title):
    t = re.sub(r'\[[^\]]*\]|[^0-9A-Za-z가-힣]', '', title)
    return {t[i:i + 2] for i in range(len(t) - 1)}


def is_similar(a, b, breaking=False):
    # 같은 사건을 매체마다 조금씩 다르게 쓴 제목 → 한 건으로 (두 글자 조각이 기준 이상 겹치면)
    # - 일반 기사: 두 제목 전체 대비 60% 이상 겹침
    # - 속보: 매체마다 수식어가 많이 달라서("투자의 귀재"/"오마하의 현인") 짧은 쪽 기준 40% 이상 겹침
    #   (12/2 실시간 속보 99건으로 시험: 같은 사건만 합쳐지고 다른 사건이 합쳐진 경우 없음)
    if not a or not b:
        return False
    if breaking:
        return len(a & b) / min(len(a), len(b)) >= 0.4
    return len(a & b) / len(a | b) >= 0.6


def clean_title(title, source):
    # 구글 뉴스 제목 끝의 " - 언론사" 제거
    if source and title.endswith(' - ' + source):
        title = title[: -len(source) - 3]
    return re.sub(r'\s+', ' ', title).strip()


def main():
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(days=DAYS)
    previous = load_previous()
    seen, items, grams = set(), [], []
    for region, category, q in FEEDS:
        feed = q or ''
        limit = FEED_LIMIT.get(q, PER_FEED)
        feed_cutoff = now - (timedelta(hours=FEED_HOURS[q]) if q in FEED_HOURS else timedelta(days=FEED_DAYS.get(q, DAYS)))
        try:
            root = ET.fromstring(fetch(feed_url(q)))
        except Exception as e:  # 피드 하나가 실패해도 나머지는 계속, 그 피드는 직전 기사 유지
            kept = 0
            for old in previous:
                if old.get('feed') != feed:
                    continue
                try:
                    if datetime.fromisoformat(old['time']) < feed_cutoff:  # 직전 기사도 피드 기간 안의 것만
                        continue
                except Exception:
                    continue
                key = re.sub(r'[^0-9A-Za-z가-힣]', '', old.get('title', ''))[:40]
                if not key or key in seen:
                    continue
                seen.add(key)
                grams.append(bigrams(old.get('title', '')))
                items.append(old)
                kept += 1
            print('skip', q, e, f'(keep {kept} previous)')
            continue
        count = 0
        for it in root.iter('item'):
            if count >= limit:
                break
            src_el = it.find('source')
            source = (src_el.text or '').strip() if src_el is not None else ''
            title = clean_title(it.findtext('title', ''), source)
            try:
                pub = parsedate_to_datetime(it.findtext('pubDate', ''))
            except Exception:
                continue
            if pub < feed_cutoff:
                continue
            if category == '속보':
                if '속보' not in title:
                    continue
                title = re.sub(r'^\s*[\[【(]\s*속보\s*[\]】)]\s*', '', title)  # 앞의 [속보] 표시는 떼고 분류로 보여줌
                if POLITICS_RE.search(title):  # 정당·선거 정치 속보는 빼기
                    continue
                if re.search(r'전해진 속보|속보입니다|속보 전해', title):  # "○○ 중 전해진 속보"처럼 무슨 일인지 알 수 없는 낚시성 제목
                    continue
            key = re.sub(r'[^0-9A-Za-z가-힣]', '', title)[:40]
            g = bigrams(title)
            breaking = category == '속보' or '속보' in title  # 다른 피드의 [속보] 기사도 속보와 겹치면 빼기
            if not title or key in seen or any(is_similar(g, x, breaking) for x in grams):
                continue
            seen.add(key)
            grams.append(g)
            items.append({
                'title': title,
                'source': source,
                'time': pub.astimezone(KST).isoformat(timespec='minutes'),
                'region': region,
                'category': category,
                'url': it.findtext('link', ''),
                'feed': feed,   # 어느 검색어로 모았는지 (다음 수집 때 실패 대비용)
            })
            count += 1
        time.sleep(1)  # 서버에 부담 주지 않게 천천히

    items.sort(key=lambda x: x['time'], reverse=True)
    out = {
        'updatedAt': now.astimezone(KST).strftime('%Y.%m.%d %H:%M (KST)'),
        'items': items[:TOTAL],
    }
    with open('news.json', 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(f"saved {len(out['items'])} items")


if __name__ == '__main__':
    main()
