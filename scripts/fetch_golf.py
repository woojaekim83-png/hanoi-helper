"""골프장 탭(golf.html)의 구글 별점·리뷰 수를 Google Places API(New)에서 받아 golf-ratings.json으로 저장합니다.

- 골프장 목록은 golf-data.js의 이름(n: '...')을 그대로 읽어요
- 골프장 하나에 Text Search 요청 1번 (하루 한 번 × 27곳 ≈ 한 달 810번 → 구글 무료 사용량 1,000번 안쪽)
- API 키는 GitHub Secrets의 GOOGLE_MAPS_KEY (로그에 절대 찍지 않아요)
- 키가 아직 없으면 아무것도 바꾸지 않고 정상 종료해요 (화면은 별점 없이 그대로 보여요)
- 한 곳이라도 실패하면 그 곳은 이전 값을 그대로 둬요
- GitHub Actions에서 실행 (.github/workflows/golf.yml)
"""
import json, os, re, sys, urllib.request
from datetime import datetime, timezone, timedelta

API = 'https://places.googleapis.com/v1/places:searchText'
FIELDS = 'places.id,places.displayName,places.rating,places.userRatingCount,places.googleMapsUri'
VN = timezone(timedelta(hours=7))
SRC, OUT = 'golf-data.js', 'golf-ratings.json'

KEY = os.environ.get('GOOGLE_MAPS_KEY', '').strip()
if not KEY:
    print('GOOGLE_MAPS_KEY가 아직 없어요 - 별점 수집을 건너뜁니다 (GitHub Secrets에 넣으면 다음 실행부터 받아요)')
    sys.exit(0)

names = re.findall(r"\{\s*n:\s*'((?:[^'\\]|\\.)*)'", open(SRC, encoding='utf-8').read())
names = [n.replace("\\'", "'") for n in names]
if not names:
    sys.exit('golf-data.js에서 골프장 이름을 못 찾았어요')

try:
    old = json.load(open(OUT, encoding='utf-8')).get('items', {})
except Exception:
    old = {}


def search(name):
    body = json.dumps({'textQuery': name + ' Vietnam', 'languageCode': 'ko', 'regionCode': 'VN',
                       'includedType': 'golf_course', 'maxResultCount': 1}).encode()
    req = urllib.request.Request(API, data=body, method='POST', headers={
        'Content-Type': 'application/json', 'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': FIELDS})
    with urllib.request.urlopen(req, timeout=20) as r:
        places = json.load(r).get('places') or []
    return places[0] if places else None


items, ok, fail = {}, 0, []
for n in names:
    try:
        p = search(n)
    except Exception as e:  # 키·한도 오류 등 - 메시지에 키가 들어가지 않도록 종류만 찍어요
        fail.append(f'{n} ({type(e).__name__})')
        if n in old:
            items[n] = old[n]
        continue
    if not p or p.get('rating') is None:
        fail.append(f'{n} (검색 결과 없음)')
        if n in old:
            items[n] = old[n]
        continue
    items[n] = {'rating': p['rating'], 'count': p.get('userRatingCount', 0),
                'url': p.get('googleMapsUri', ''), 'place': (p.get('displayName') or {}).get('text', '')}
    ok += 1

for f in fail:
    print('  못 받음:', f)
if ok == 0:
    sys.exit('한 곳도 받지 못했어요 - API 키(Places API (New) 사용 설정, 결제 계정 연결)를 확인하세요')
json.dump({'updated': datetime.now(VN).strftime('%Y-%m-%d %H:%M'), 'source': 'Google', 'items': items},
          open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'별점 받음 {ok}/{len(names)}곳')
