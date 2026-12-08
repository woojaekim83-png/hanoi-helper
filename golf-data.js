// 골프장 — 비회원(방문객)도 예약해서 칠 수 있는 베트남 골프장 (2026-12-08 정리)
// 가격은 18홀 1인 평일 기준 대략적인 가격대예요(공식 요금표가 아니에요). 주말·성수기·시간대·캐디피·카트 포함 여부에 따라 달라져요.
//   p: 1 = 약 200만 동 이하 · 2 = 200~300만 동 · 3 = 300~450만 동 · 4 = 450만 동 이상
// 한 곳 형식:
//   n 이름(영문, 지도 검색에 씀) · vn 베트남어 이름 · c 지역(h 하노이 s 호찌민 d 다낭 r 휴양지) · at 위치 · km 시내에서 거리(약)
//   holes 홀 수 · p 가격대 · tags 특징 태그 · desc 한 줄 소개 · note 알아 둘 점 · web 공식 사이트(확인된 곳만)
window.GOLF = {
  checked: '2026-12-08',
  courses: [
    // ── 하노이 ──
    { n: 'Long Bien Golf Course', vn: 'Sân golf Long Biên', c: 'h', at: '롱비엔(노이바이공항 가는 길)', km: 8, holes: 27, p: 2,
      tags: ['시내 최근거리', '야간 라운드'], desc: '하노이 시내에서 가장 가까운 골프장. 퇴근 후 조명 아래 야간 라운드를 즐기는 사람이 많아요.',
      note: '시내와 가까워 주말 오전은 빨리 차요. 야간 티타임은 미리 예약하세요.', web: 'https://longbiengolf.vn/' },
    { n: 'Sky Lake Resort & Golf Club', vn: 'Sân golf Sky Lake', c: 'h', at: '쯔엉미(호수 옆 리조트)', km: 40, holes: 36, p: 2,
      tags: ['36홀', '프로 대회 개최'], desc: '호수와 산을 낀 두 코스(Lake·Sky). 베트남 프로 대회가 자주 열리는 북부 대표 코스.',
      note: '리조트 숙박과 묶은 패키지가 있어요.' },
    { n: 'BRG Kings Island Golf Resort', vn: 'Sân golf Kings Island', c: 'h', at: '선떠이 동모 호수', km: 45, holes: 54, p: 2,
      tags: ['54홀', '섬 코스'], desc: '동모 호수 섬 위에 있는 54홀 대형 골프장. 배를 타고 들어가는 코스도 있어요.',
      note: '코스(Lakeside·Mountainview·King\'s)마다 요금이 달라요.', web: 'https://kingsislandgolf.vn/' },
    { n: 'Hanoi Golf Club', vn: 'Sân golf Hà Nội (Sóc Sơn)', c: 'h', at: '속선(노이바이공항 근처)', km: 30, holes: 18, p: 2,
      tags: ['공항 근처'], desc: '노이바이공항에서 10분 남짓. 평탄하고 관리가 잘 된 편이라 출장 전후로 치기 좋아요.' },
    { n: 'Legend Hill Country Club', vn: 'Sân golf Legend Hill', c: 'h', at: '속선(산 아래)', km: 35, holes: 18, p: 2,
      tags: ['산악 코스'], desc: '산자락을 따라 오르내리는 코스. 경치가 좋고 고저 차가 있어 난도가 있는 편이에요.' },
    { n: 'Heron Lake Golf Course', vn: 'Sân golf Đầm Vạc', c: 'h', at: '빈푹 담박 호수', km: 50, holes: 18, p: 1,
      tags: ['가성비', '호수 코스'], desc: '호수를 둘러싼 평지형 코스. 하노이 근교에서 비교적 저렴하게 칠 수 있어요.' },
    { n: 'Phoenix Golf Resort', vn: 'Sân golf Phượng Hoàng', c: 'h', at: '호아빈 르엉선', km: 45, holes: 54, p: 1,
      tags: ['54홀', '가성비'], desc: '석회암 산을 배경으로 한 54홀. 코스가 많아 당일 예약이 비교적 쉬운 편이에요.' },
    { n: 'Trang An Golf & Country Club', vn: 'Sân golf Tràng An', c: 'h', at: '닌빈', km: 95, holes: 18, p: 2,
      tags: ['카르스트 절경'], desc: '닌빈의 석회암 봉우리에 둘러싸인 코스. 경치로는 북부 최고로 꼽혀요. 짱안 관광과 묶기 좋아요.' },

    // ── 호찌민 ──
    { n: 'Tan Son Nhat Golf Course', vn: 'Sân golf Tân Sơn Nhất', c: 's', at: '떤빈(공항 옆)', km: 6, holes: 36, p: 2,
      tags: ['시내 최근거리', '야간 라운드', '36홀'], desc: '떤선녓공항 바로 옆 36홀. 시내에서 가까워 야간 라운드로 인기가 많아요.',
      note: '비행기 이착륙 소리가 꽤 커요.', web: 'https://tansonnhatgolf.vn/' },
    { n: 'Vietnam Golf & Country Club', vn: 'Sân golf Thủ Đức', c: 's', at: '투득(9군)', km: 20, holes: 36, p: 2,
      tags: ['36홀', '역사 깊은 곳'], desc: '베트남 최초의 18홀 정규 코스로 시작한 곳. 동·서 두 코스가 있어요.',
      note: '회원제 성격이 강해 주말에는 비회원 티타임이 적을 수 있어요. 평일을 노리세요.', web: 'https://vietnamgolfcc.com/' },
    { n: 'Long Thanh Golf Resort', vn: 'Sân golf Long Thành', c: 's', at: '동나이 비엔호아', km: 40, holes: 36, p: 2,
      tags: ['36홀', '호수·언덕'], desc: '언덕 코스와 호수 코스를 함께 가진 남부 대표 골프장. 한국인 골퍼도 많이 찾아요.' },
    { n: 'Twin Doves Golf Club', vn: 'Sân golf Twin Doves', c: 's', at: '빈즈엉 투저우못', km: 40, holes: 27, p: 2,
      tags: ['27홀', '관리 우수'], desc: '조용하고 관리가 잘 된 27홀. 평일에는 티타임 잡기가 쉬운 편이에요.' },
    { n: 'Song Be Golf Resort', vn: 'Sân golf Sông Bé', c: 's', at: '빈즈엉 투안안', km: 25, holes: 27, p: 1,
      tags: ['27홀', '가성비'], desc: '호찌민에서 가까운 편이고 요금이 비교적 부담 없어요. 평지형이라 걷기 편해요.' },
    { n: 'Dong Nai Golf Resort', vn: 'Sân golf Đồng Nai', c: 's', at: '동나이 짱봄', km: 50, holes: 27, p: 1,
      tags: ['27홀', '가성비'], desc: '숲과 호수 사이를 도는 27홀. 오래된 나무가 많아 그늘이 많아요.', web: 'https://dongnaigolf.com.vn/' },
    { n: 'Vinpearl Golf Leman Cu Chi', vn: 'Sân golf Vinpearl Củ Chi', c: 's', at: '꾸찌', km: 45, holes: 36, p: 2,
      tags: ['36홀', '야간 라운드'], desc: '사이공강을 끼고 있는 36홀. 꾸찌 터널 관광과 묶어서 가기 좋아요.' },
    { n: 'The Bluffs Grand Ho Tram', vn: 'Sân golf The Bluffs Hồ Tràm', c: 's', at: '붕따우 호짬(해안)', km: 130, holes: 18, p: 4,
      tags: ['명문 코스', '바다 전망', '그렉 노먼 설계'], desc: '해안 모래 언덕 위 링크스 코스. 아시아 최고 코스 순위에 자주 오르는 곳이에요.',
      note: '바닷바람이 강해요. 1박으로 다녀오는 사람이 많아요.', web: 'https://thebluffshotram.com/' },

    // ── 다낭 ──
    { n: 'BRG Danang Golf Resort', vn: 'Sân golf BRG Đà Nẵng', c: 'd', at: '응우하인선(해변)', km: 15, holes: 36, p: 3,
      tags: ['36홀', '그렉 노먼 설계', '바다 전망'], desc: '모래 언덕의 듄스 코스(그렉 노먼)와 숲속 코스(잭 니클라우스) 두 가지를 칠 수 있어요.' },
    { n: 'Montgomerie Links Vietnam', vn: 'Sân golf Montgomerie Links', c: 'd', at: '디엔반(호이안 가는 길)', km: 20, holes: 18, p: 3,
      tags: ['링크스', '바다 바람'], desc: '콜린 몽고메리가 설계한 링크스 코스. 넓은 페어웨이와 마블 마운틴 경치가 특징이에요.',
      web: 'https://www.montgomerielinks.com/' },
    { n: 'Ba Na Hills Golf Club', vn: 'Sân golf Bà Nà Hills', c: 'd', at: '바나힐 산 아래', km: 25, holes: 18, p: 3,
      tags: ['산악 코스', '야간 라운드'], desc: '루크 도널드가 설계한 산악 코스. 조명 시설이 있어 밤에도 칠 수 있어요.' },
    { n: 'Hoiana Shores Golf Club', vn: 'Sân golf Hoiana Shores', c: 'd', at: '꽝남 호이안 남쪽 해변', km: 45, holes: 18, p: 4,
      tags: ['명문 코스', '바다 전망'], desc: '해안 모래 언덕을 그대로 살린 링크스 코스. 다낭 일대에서 가장 비싼 축이에요.',
      note: '공식 요금에 캐디피·공용 카트·세금이 포함돼 있어요.', web: 'https://www.hoiana.com/golf' },
    { n: 'Laguna Lang Co Golf Club', vn: 'Sân golf Laguna Lăng Cô', c: 'd', at: '후에 랑꼬(하이번 고개 너머)', km: 60, holes: 18, p: 3,
      tags: ['닉 팔도 설계', '바다·논·산'], desc: '바다, 논, 정글 언덕을 한 번에 지나가는 코스. 다낭에서 차로 1시간쯤 걸려요.',
      web: 'https://www.lagunalangco.com/' },

    // ── 휴양지(나트랑·푸꾸옥·달랏·판티엣) ──
    { n: 'KN Golf Links Cam Ranh', vn: 'Sân golf KN Cam Ranh', c: 'r', at: '나트랑 깜란(공항 근처)', km: 35, holes: 27, p: 3,
      tags: ['27홀', '그렉 노먼 설계', '바다 전망'], desc: '깜란공항 근처 해안 링크스. 바닷바람과 모래 언덕이 특징이에요.', web: 'https://www.kngolflinks.com/' },
    { n: 'Vinpearl Golf Nha Trang', vn: 'Sân golf Vinpearl Nha Trang', c: 'r', at: '나트랑 혼째섬', km: 5, holes: 18, p: 2,
      tags: ['섬 코스', '바다 전망'], desc: '나트랑 앞바다 섬에 있는 코스. 거의 모든 홀에서 바다가 보여요.' },
    { n: 'Vinpearl Golf Phu Quoc', vn: 'Sân golf Vinpearl Phú Quốc', c: 'r', at: '푸꾸옥 북부 바이자이', km: 30, holes: 27, p: 2,
      tags: ['27홀', '섬 코스'], desc: '푸꾸옥 북쪽 해변 리조트 단지 안의 골프장. 숙박 패키지가 많아요.' },
    { n: 'Dalat Palace Golf Club', vn: 'Sân golf Đà Lạt Palace', c: 'r', at: '달랏 쑤언흐엉 호수', km: 2, holes: 18, p: 2,
      tags: ['역사 깊은 곳', '선선한 고원'], desc: '1922년에 문을 연 베트남에서 가장 오래된 골프장. 소나무 숲과 호수 경치가 좋아요.',
      note: '고원이라 한여름에도 선선해요.', web: 'https://dalatpalacegolf.com/' },
    { n: 'SAM Tuyen Lam Golf', vn: 'Sân golf SAM Tuyền Lâm', c: 'r', at: '달랏 뚜옌럼 호수', km: 10, holes: 18, p: 2,
      tags: ['선선한 고원', '숲속 코스'], desc: '뚜옌럼 호수와 소나무 숲에 둘러싸인 코스. 조용하게 치기 좋아요.' },
    { n: 'PGA NovaWorld Phan Thiet', vn: 'Sân golf PGA NovaWorld Phan Thiết', c: 'r', at: '판티엣 해안', km: 15, holes: 36, p: 2,
      tags: ['36홀', '그렉 노먼 설계'], desc: '모래 언덕(Sand)과 바다(Ocean) 두 코스. 호찌민에서 고속도로로 3시간쯤 걸려요.' },
  ],
};
