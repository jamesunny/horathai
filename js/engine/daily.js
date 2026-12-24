// 호라타이 · 오늘의 태국 요일 운세
import { TAKSA_ORDER, taksaPlace, TAKSA_PLACES_SHORT, thaiBirthWeekday, WEEKDAY_KO } from './astro.js';

export const WEEKDAY_INFO = [
  {
    idx: 0, ko: '일요일', th: 'วันอาทิตย์', planetKo: '태양', glyph: '☉', colorKo: '빨강', hex: '#e5484d', animal: '사자(라차시)', power: 6,
    keyword: '빛·자존심·시작', line: '햇살을 건네는 별',
    trait: '리더의 온기로 사람들을 밝히는 사람. 인정받을 때 가장 빛나지만, 무시당하면 누구보다 크게 상처받아요.',
    luck: '붉은색 소품 하나, 햇볕이 드는 창가 자리, 먼저 인사하기',
  },
  {
    idx: 1, ko: '월요일', th: 'วันจันทร์', planetKo: '달', glyph: '☽', colorKo: '노랑', hex: '#eab308', animal: '말', power: 15,
    keyword: '마음·기억·돌봄', line: '마음을 비추는 별',
    trait: '공감 능력이 뛰어나고 분위기를 읽는 사람. 감정의 파도가 크지만, 그만큼 상대를 깊이 이해합니다.',
    luck: '노란색, 물 한 잔과 깊은 호흡, 오래된 사람에게 안부 전하기',
  },
  {
    idx: 2, ko: '화요일', th: 'วันอังคาร', planetKo: '화성', glyph: '♂', colorKo: '분홍', hex: '#ec4899', animal: '물소', power: 8,
    keyword: '돌파·용기·행동', line: '한 걸음 내딛는 별',
    trait: '망설임 없이 부딪혀 보는 사람. 추진력이 가장 큰 무기지만, 서두르면 지칠 수 있어요.',
    luck: '분홍색, 미뤄 둔 연락 한 통, 몸을 먼저 움직이기',
  },
  {
    idx: 3, ko: '수요일 낮', th: 'วันพุธ (กลางวัน)', planetKo: '수성', glyph: '☿', colorKo: '초록', hex: '#16a34a', animal: '코끼리', power: 17,
    keyword: '지혜·말·거래', line: '이야기를 잇는 별',
    trait: '말과 글에 재능이 있고 계산이 빠른 사람. 재주가 많은 대신 마음이 갈대처럼 흔들릴 때가 있어요.',
    luck: '초록색, 메모 한 장, 궁금했던 것 하나 검색하기',
  },
  {
    idx: 4, ko: '목요일', th: 'วันพฤหัสบดี', planetKo: '목성', glyph: '♃', colorKo: '주황', hex: '#f97316', animal: '사슴', power: 19,
    keyword: '복덕·스승·확장', line: '길을 밝히는 별',
    trait: '어려운 사람을 돕고 배움을 좋아하는 사람. 넓은 마음이 복을 불러오지만, 호의가 과하면 부담이 됩니다.',
    luck: '주황색, 어려운 사람에게 작은 도움, 새로운 것을 하나 배우기',
  },
  {
    idx: 5, ko: '금요일', th: 'วันศุกร์', planetKo: '금성', glyph: '♀', colorKo: '하늘색', hex: '#38bdf8', animal: '소', power: 21,
    keyword: '사랑·취향·아름다움', line: '일상을 꽃피우는 별',
    trait: '눈이 높고 미적 감각이 있는 사람. 사람을 좋아하지만 싫은 건 끝까지 싫어하는 순수함이 있어요.',
    luck: '하늘색, 좋아하는 노래 한 곡, 꽃이나 작은 소품 보기',
  },
  {
    idx: 7, ko: '수요일 밤', th: 'วันพุธ (กลางคืน)', planetKo: '라후', glyph: '☊', colorKo: '회흑색', hex: '#6b7280', animal: '가루다', power: 12,
    keyword: '변화·비밀·유혹', line: '밤을 탐험하는 별',
    trait: '남들이 모르는 길을 찾아내는 사람. 예측 불가능한 매력이 있지만, 내면의 불안을 다스리는 게 평생의 숙제예요.',
    luck: '짙은 회색·검정, 밤 산책, 생각을 종이에 쏟아내기',
  },
  {
    idx: 6, ko: '토요일', th: 'วันเสาร์', planetKo: '토성', glyph: '♄', colorKo: '보라', hex: '#7c3aed', animal: '호랑이', power: 10,
    keyword: '인내·책임·뿌리', line: '뿌리를 내리는 별',
    trait: '한번 마음먹으면 끝까지 가는 사람. 묵묵히 견디는 힘이 크지만, 혼자 다 짊어지려다 지치기 쉬워요.',
    luck: '보라색, 책상 한 칸 정리, 내일 할 일 3개만 적기',
  },
];
// WEEKDAY_INFO 를 요일 인덱스(0 일 … 6 토, 7 수요일 밤)로 바로 찾기
export const WEEKDAY_BY_INDEX = (() => {
  const arr = new Array(8);
  for (const w of WEEKDAY_INFO) arr[w.idx === 7 ? 7 : w.idx] = w;
  return arr;
})();

const PLANET_COLOR = ['', '빨강', '노랑', '분홍', '초록', '주황', '하늘색', '보라', '회흑색'];
const PLANET_COLOR_HEX = ['', '#e5484d', '#eab308', '#ec4899', '#16a34a', '#f97316', '#38bdf8', '#7c3aed', '#6b7280'];

/** 오늘(한국/방콕 날짜) 요일 운세 + 탁사로 읽은 오늘의 색. */
export function todayThaiFortune(now = new Date()) {
  const kst = new Date(now.getTime() + 9 * 3600 * 1000);
  const y = kst.getUTCFullYear(), m = kst.getUTCMonth() + 1, d = kst.getUTCDate();
  const jdn = Math.floor(Date.UTC(y, m - 1, d) / 86400000) + 2440588;
  const dow = ((jdn + 1) % 7 + 7) % 7; // 0 일 … 6 토
  const info = WEEKDAY_BY_INDEX[dow];
  return { y, m, d, dow, info, taksaColors: taksaColorsFor(dow + 1) };
}

/** 오늘 요일의 천체를 첫 자리에 놓은 탁사 8자리 — 영향력(데차), 길한 색(씨), 주의 색(깐라끼니). */
export function taksaColorsFor(dayPlanet) {
  const start = TAKSA_ORDER.indexOf(dayPlanet);
  const places = TAKSA_ORDER.map((_, i) => TAKSA_ORDER[(start + i) % 8]);
  const pick = (i) => ({ planet: places[i], colorKo: PLANET_COLOR[places[i]], hex: PLANET_COLOR_HEX[places[i]], place: TAKSA_PLACES_SHORT[i] });
  return {
    all: places.map((p, i) => ({ planet: p, colorKo: PLANET_COLOR[p], hex: PLANET_COLOR_HEX[p], place: TAKSA_PLACES_SHORT[i] })),
    influence: pick(2), lucky: pick(3), caution: pick(7),
  };
}

/** 내 생일 요일(별)과 오늘 요일의 관계 — 개인화 한 줄. */
export function personalToday(birthWeekdayIdx, todayDOW) {
  const bp = birthWeekdayIdx + 1; // 1..8
  const tp = todayDOW + 1; // 1..7
  const place = taksaPlace(bp, tp);
  const lines = [
    '오늘은 내 편이 하나 늘어나는 날이에요. 먼저 손을 내밀면 상대가 기꺼이 따라와 줍니다.',
    '몸과 마음에 활력이 도는 날이에요. 미뤄 둔 운동이나 산책을 시작하기 좋습니다.',
    '내가 누군가를 빛내 주면 그 빛이 다시 나에게 돌아오는 날이에요. 칭찬 한 마디를 건네 보세요.',
    '가장 운이 좋은 자리예요. 중요한 부탁·미팅·발표가 있다면 오늘 밀어붙여 보세요.',
    '돈과 안정에 좋은 날이에요. 저축·정산·집안일처럼 "모으는 일"이 잘 풀립니다.',
    '노력한 만큼 정직하게 돌아오는 날이에요. 귀찮아도 하나만 끝까지 해 보세요.',
    '조언이 큰 힘이 되는 날이에요. 고민이 있다면 믿는 사람에게 털어놓아 보세요.',
    '살짝 엇갈리기 쉬운 날이에요. 서운한 말은 한 박자 참고, 큰 결정은 내일로 미루세요.',
  ];
  return { place, short: TAKSA_PLACES_SHORT[place], line: lines[place] };
}

/** 특정 요일(0 일 … 7 수요일 밤)을 골라 보는 요일 운세. */
export function weekdayReading(idx) {
  const w = WEEKDAY_BY_INDEX[idx];
  const tc = taksaColorsFor(w.idx === 7 ? 8 : w.idx + 1);
  return { ...w, weekdayIdx: idx, dayKo: w.ko, taksaColors: tc };
}
