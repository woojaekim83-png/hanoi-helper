// 서비스 워커: 한 번 열어본 화면을 저장해 두었다가 인터넷이 끊겨도 보여줍니다.
// 전략: 항상 서버에 새 버전이 있는지 확인(no-cache) → 실패하면 저장본 사용
const CACHE = 'hanoi-helper-v84';
const FILES = ['./', 'index.html', 'weather.html', 'style.css', 'app.js', 'features.js', 'data.js', 'viet1.js', 'viet2.js', 'viet3.js', 'viet4.js', 'viet5.js', 'viet6.js', 'news.json', 'market.json', 'deposit.json', 'images/woori-ci.png', 'quiz.css', 'quiz.js', 'quiz-result.js', 'fortune.js', 'today.js', 'holiday-fx.js', 'metro.js', 'tabs-config.js', 'michelin.html', 'michelin-data.js', 'flights.html', 'flights.json', 'golf.html', 'golf-data.js', 'golf-ratings.json', 'food-icons.js', 'quiz1.js', 'quiz2.js', 'quiz-food.js', 'cities.js', 'city-extra.js', 'city.html', 'rate.html', 'back.js', 'pwa-stats.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'images/10000-back.jpg', 'images/10000-front.jpg', 'images/100000-back.jpg', 'images/100000-front.jpg', 'images/20000-back.jpg', 'images/20000-front.jpg', 'images/200000-back.jpg', 'images/200000-front.jpg', 'images/50000-back.jpg', 'images/50000-front.jpg', 'images/500000-back.jpg', 'images/500000-front.jpg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // 외부 요청(환율 API, 지폐 사진 등)은 그대로
  // 저장할 때는 주소 끝의 ?t=시각, ?v=버전을 떼고 파일마다 1개만 보관 (붙인 채 저장하면 열 때마다 새로 쌓여 휴대폰 용량을 차지해요)
  const key = url.origin + url.pathname;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok && res.type === 'basic') { // 오류 응답(404 등)으로 멀쩡한 저장본을 덮어쓰지 않게
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(key, copy));
        }
        return res;
      })
      .catch(() => caches.match(key).then((r) => r || caches.match(e.request, { ignoreSearch: true })))
  );
});
