/*
 * 청첩장 설정 파일 — 문구/일정/계좌 등은 여기서만 고치면 됩니다.
 *
 * apiBase
 *   - 구글 시트(Apps Script) 주소 : 방명록·참석여부가 구글 시트에 저장 (지금 공개 사이트가 쓰는 설정)
 *   - ""(빈 문자열)               : 로컬 서버(node server.js)의 /api 사용 → data/wedding.xlsx 에 저장
 */
window.WEDDING = {
  apiBase: "https://script.google.com/macros/s/AKfycbyQEQ3K6xLCyaMMQzN5p2-v21FdEjabZYGA1y6NnzWiq-WOhbuagBtnpq3CJnZBRt1S/exec",

  groom: { name: "김시온", short: "시온", father: "김성노", mother: "이수복", relation: "차남" },
  bride: { name: "이정희", short: "정희", father: "이재성", mother: "김명순", relation: "장녀" },

  // 예식 일시 (한국 시간)
  date: "2027-02-27T11:00:00+09:00",
  dateText: "2027.02.27.SAT.11:00AM",
  dateKorean: "2027년 2월 27일 토요일 오전 11시",
  // 달력에서 빨간 날로 표시할 공휴일 (설 연휴·대체공휴일)
  holidays: ["2027-02-06", "2027-02-07", "2027-02-08", "2027-02-09"],

  venue: {
    name: "파티움하우스 수원",
    hall: "파티움하우스 수원 3층 파티움홀",
    address: "경기 수원시 팔달구 효원로 289",
    lat: 37.2616371908497,
    lng: 127.033427366878,
  },

  greeting: [
    "서로에게 자연스러운 쉼이 되고",
    "언제나 돌아갈 수 있는 편안한 사람이 되어",
    "함께 살아가려 합니다.",
    "",
    "저희 두 사람이 부부로서 첫걸음을 내딛는 날,",
    "귀한 걸음으로 축복해 주시면 감사하겠습니다.",
  ],

  transport: [
    { title: "지하철 이용 시", body: "수인분당선 수원시청역 10번출구 바로 앞" },
    { title: "자차 이용 시", body: '네비게이션: "파티움하우스 수원" 입력' },
    {
      title: "주차 안내",
      body: "농협, 경인일보, 파비오더씨타, 경기아트센터\n※ 웨딩홀 입구에서 주차요원 안내를 받고 이동 부탁드립니다.",
    },
  ],

  accounts: {
    groom: [
      { role: "신랑", name: "김시온", bank: "국민은행", number: "933502-00-581014" },
      { role: "아버지", name: "김성노", bank: "하나은행", number: "173-19-28789-2" },
      { role: "어머니", name: "이수복", bank: "신한은행", number: "110-519-298883" },
    ],
    bride: [
      { role: "신부", name: "이정희", bank: "국민은행", number: "217002-04-579982" },
      { role: "아버지", name: "이재성", bank: "새마을금고", number: "3827-10-014969-4" },
      { role: "어머니", name: "김명순", bank: "새마을금고", number: "9003-2958-8173-1" },
    ],
  },

  gallery: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"],

  // 이 시각부터는 청첩장 대신 감사 인사 화면만 보여요 (한국 시간)
  closeAt: "2027-03-10T00:00:00+09:00",

  // 배경음악: 파헬벨 캐논(퍼블릭 도메인)을 직접 편곡한 잔잔한 피아노. 첫 터치 때 작게 재생, 오른쪽 위 Music 버튼으로 끄고 켜기
  music: "music/bgm.mp3",
};
