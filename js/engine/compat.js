// 호라타이 · 궁합 엔진
// ① 아슈타쿠타(36점) ② 태국 요일 바퀴(탁사 자리) ③ 끌림과 부딪힘(행성 각도 5포인트) + 30일 데이트 좋은 날.
import {
  FULL, SIGN, mod, BODIES, BODY_NUMBER, SIGN_KO, BODY_KO, WEEKDAY_KO,
  signAspect, taksaPlace, TAKSA_ORDER, TAKSA_PLACES_SHORT, nakshatra,
  localToUtcMs, momentFromUtcMs, longitude, position, thaiBirthWeekday,
} from './astro.js';

// ── ① 아슈타쿠타 36점 ─────────────────────────────────────────────────────────
const VARNA = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3]; // 0 슈드라 … 3 브라만
export const VARNA_KO = ['수드라(실행)', '바이샤(생업)', '크샤트리아(통솔)', '브라만(지혜)'];
const VASHYA = [0, 0, 1, 2, 3, 1, 1, 4, 1, 0, 1, 2]; // 0 네발, 1 사람, 2 물, 3 들짐승, 4 벌레
export const VASHYA_KO = ['네발(안정)', '사람(주도)', '물(유연)', '들짐승(야성)', '벌레(섬세)'];
const VASHYA_SCORE = [
  // 같은 것끼리는 2점
  [2, 1, 1, 0.5, 0],
  [1, 2, 0.5, 0, 0],
  [1, 0.5, 2, 0, 0],
  [0.5, 0, 0, 2, 0.5],
  [0, 0, 0, 0.5, 2],
];
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0]; // 0 데바 1 마누샤 2 락샤사
export const GANA_KO = ['데바(천상·다정)', '마누샤(인간·현실)', '락샤사(수호·강렬)'];
const NADI = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];
export const NADI_KO = ['아디(바타·바람)', '마디야(피타·불)', '안티야(카파·물)'];
const YONI_OF_NAK = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
export const YONI_KO = ['말', '코끼리', '양', '뱀', '개', '고양이', '쥐', '소', '물소', '호랑이', '사슴', '원숭이', '몽구스', '사자'];
export const YONI_EMOJI = ['🐴', '🐘', '🐑', '🐍', '🐶', '🐱', '🐭', '🐮', '🐃', '🐯', '🦌', '🐒', '🦡', '🦁'];
const YONI_SCORE = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 3, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 2, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 2, 2, 4, 0, 2, 0, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 1, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 0, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 1, 0, 1, 4, 1, 1, 2, 1],
  [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 2, 2],
  [3, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 2, 4, 1],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1, 4],
];
// 달 별자리 지배성(표준): 0 양 화성, 1 황소 금성, 2 쌍둥이 수성, 3 게 달, 4 사자 태양, 5 처녀 수성, 6 천칭 금성, 7 전갈 화성, 8 사수 목성, 9 염소 토성, 10 물병 토성, 11 물고기 목성
const MOON_LORD = [3, 6, 4, 2, 1, 4, 6, 3, 5, 7, 7, 5];
const FRIENDS = {
  1: [2, 3, 5], 2: [1, 4], 3: [1, 2, 5], 4: [1, 6], 5: [1, 2, 3], 6: [4, 7], 7: [4, 6],
};
const ENEMIES = {
  1: [6, 7], 2: [], 3: [4], 4: [2], 5: [4, 6], 6: [1, 2], 7: [1, 2, 3],
};
function relation(p, q) {
  if (p === q) return 2;
  if (FRIENDS[p].includes(q)) return 2;
  if (ENEMIES[p].includes(q)) return 0;
  return 1;
}

function moonOf(chart) {
  const m = chart.bodies.moon;
  const sign = m.sign;
  const lon = m.longitude;
  const n0 = Math.floor(lon / 800); // 0..26
  return { lon, sign, n0, nak: n0 + 1, nakKo: nakshatra(lon).th, quarter: nakshatra(lon).quarter };
}

const TARA_NAMES = ['잔마(탄생)', '삼파트(번영)', '위파트(장애)', '크셰마(안녕)', '프라티아리(대립)', '사다카(성취)', '바다(위험)', '미트라(우정)', '아티미트라(큰 우정)'];
const TARA_GOOD = [false, true, false, true, false, true, false, true, true];

/** 아슈타쿠타 36점 — 두 사람의 달 별자리·낙샤트라 기반 8항목. */
export function ashtakoota(chartA, chartB) {
  const A = moonOf(chartA), B = moonOf(chartB);
  const items = [];

  // 1) 바르나 (1점)
  const va = VARNA[A.sign], vb = VARNA[B.sign];
  const varnaScore = va >= vb ? 1 : 0;
  items.push({
    key: 'varna', name: '바르나 · 기품', max: 1, score: varnaScore,
    detail: `${VARNA_KO[va]} ↔ ${VARNA_KO[vb]}`,
    good: varnaScore === 1,
    text: varnaScore === 1
      ? '서로의 기품이 위계 없이 자연스럽게 맞물려요. 함께 있을 때 자존심이 상하지 않고, 각자 제 자리를 지켜 줍니다.'
      : '기품의 결이 살짝 달라요. 한쪽이 주도하려는 순간 다른 쪽이 물러서기 쉬우니, 결정은 번갈아 맡기는 게 좋아요.',
  });

  // 2) 바시아 (2점)
  const ca = VASHYA[A.sign], cb = VASHYA[B.sign];
  const vashyaScore = VASHYA_SCORE[ca][cb];
  items.push({
    key: 'vashya', name: '바시아 · 주도권', max: 2, score: vashyaScore,
    detail: `${VASHYA_KO[ca]} ↔ ${VASHYA_KO[cb]}`,
    good: vashyaScore >= 1,
    text: vashyaScore >= 2 ? '서로를 끌어당기는 힘의 온도가 같아요. 누가 리드하든 상대가 즐겁게 따라옵니다.'
      : vashyaScore >= 1 ? '한쪽이 이끌고 한쪽이 유연하게 받쳐 주는 구도가 잘 맞아요. 역할을 고정하지 말고 번갈아 보세요.'
        : '주도권을 잡으려는 방식이 달라요. 작은 일(메뉴 고르기, 데이트 장소)부터 번갈아 정하는 연습이 도움이 됩니다.',
  });

  // 3) 타라 (3점)
  const t1 = (((B.n0 - A.n0 + 27) % 27) + 1) % 9 || 9; // 상대 → 나(요즘 흐름)
  const t2 = (((A.n0 - B.n0 + 27) % 27) + 1) % 9 || 9;
  const g1 = TARA_GOOD[t1 - 1], g2 = TARA_GOOD[t2 - 1];
  const taraScore = g1 && g2 ? 3 : (g1 || g2 ? 1.5 : 0);
  items.push({
    key: 'tara', name: '타라 · 운의 박자', max: 3, score: taraScore,
    detail: `나→상대 ${TARA_NAMES[t1 - 1]} · 상대→나 ${TARA_NAMES[t2 - 1]}`,
    good: taraScore >= 1.5,
    text: taraScore === 3 ? '두 사람의 낙샤트라 박자가 양방향으로 다 좋은 자리예요. 만날 때마다 서로의 운이 조금씩 올라갑니다.'
      : taraScore === 1.5 ? '한쪽 방향은 길하고 한쪽은 조심할 자리예요. 기분이 가라앉은 쪽이 이끌고, 밝은 쪽이 기다려 주면 박자가 맞아요.'
        : '두 사람의 운 박자가 엇갈려요. 큰 결정은 달이 바뀐 뒤에 다시 이야기하는 게 안전합니다.',
  });

  // 4) 요니 (4점)
  const ya = YONI_OF_NAK[A.n0], yb = YONI_OF_NAK[B.n0];
  const yoniScore = YONI_SCORE[ya][yb];
  items.push({
    key: 'yoni', name: '요니 · 친밀함', max: 4, score: yoniScore,
    detail: `${YONI_EMOJI[ya]} ${YONI_KO[ya]} ↔ ${YONI_EMOJI[yb]} ${YONI_KO[yb]}`,
    good: yoniScore >= 2,
    text: yoniScore >= 3 ? '몸과 마음의 온도가 잘 맞아요. 말하지 않아도 손끝·눈빛에서 편안함이 느껴지는 사이입니다.'
      : yoniScore === 2 ? '친밀함의 속도가 비슷해요. 서로의 거리감을 존중하면 더 가까워지는 결이 있어요.'
        : '친밀함을 표현하는 방식이 꽤 달라요. 상대가 원하는 거리를 직접 물어보면 오해가 줄어듭니다.',
  });

  // 5) 그라하 마이트리 (5점)
  const la = MOON_LORD[A.sign], lb = MOON_LORD[B.sign];
  const ra = relation(la, lb), rb = relation(lb, la);
  let maitriScore;
  if (ra === 2 && rb === 2) maitriScore = 5;
  else if ((ra === 2 && rb === 1) || (ra === 1 && rb === 2)) maitriScore = 4;
  else if (ra === 2 || rb === 2) maitriScore = 3;
  else if (ra === 1 && rb === 1) maitriScore = 3;
  else if (ra === 0 && rb === 0) maitriScore = 0;
  else maitriScore = 1;
  items.push({
    key: 'maitri', name: '그라하 마이트리 · 별의 우정', max: 5, score: maitriScore,
    detail: `${BODY_KO[['', 'sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'][la]]} ↔ ${BODY_KO[['', 'sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'][lb]]}`,
    good: maitriScore >= 3,
    text: maitriScore === 5 ? '두 사람의 달 지배성이 서로 친구예요. 생각의 결이 같아 대화가 자연스럽게 통합니다.'
      : maitriScore >= 3 ? '서로 중립 이상으로 잘 통하는 편이에요. 의견이 갈리면 상대의 말을 한 번 더 요약해 주면 좋아요.'
        : '생각의 방식이 다르다는 걸 먼저 인정하면 편해져요. 서로의 "당연한 것"이 다르다는 점이 이 관계의 숙제이자 매력입니다.',
  });

  // 6) 가나 (6점)
  const ga = GANA[A.n0], gb = GANA[B.n0];
  let ganaScore;
  if (ga === gb) ganaScore = 6;
  else if ((ga === 0 && gb === 1) || (ga === 1 && gb === 0)) ganaScore = 5;
  else if ((ga === 0 && gb === 2) || (ga === 2 && gb === 0)) ganaScore = 1;
  else ganaScore = 0;
  items.push({
    key: 'gana', name: '가나 · 기질', max: 6, score: ganaScore,
    detail: `${GANA_KO[ga]} ↔ ${GANA_KO[gb]}`,
    good: ganaScore >= 5,
    text: ganaScore === 6 ? '타고난 기질의 온도가 같아요. 기분이 좋을 때와 다운될 때의 리듬까지 닮아서 함께 있으면 편안합니다.'
      : ganaScore === 5 ? '기질이 서로를 보완해요. 한쪽은 하늘을 보고 한쪽은 땅을 봐서, 같이 있으면 균형이 잡힙니다.'
        : '기질이 대조적이에요. 서로를 자극하는 힘은 크지만, 다툴 때 한 박자 쉬어 가는 규칙 하나쯤 정해 두면 좋아요.',
  });

  // 7) 바쿠트 (7점)
  const dB = ((B.sign - A.sign + 12) % 12) + 1;
  const badBhakoot = [[2, 12], [12, 2], [5, 9], [9, 5], [6, 8], [8, 6]].some(([x, y]) => dB === x && (13 - dB) === y);
  const bhakootScore = badBhakoot ? 0 : 7;
  items.push({
    key: 'bhakoot', name: '바쿠트 · 생활 흐름', max: 7, score: bhakootScore,
    detail: `${SIGN_KO[A.sign]} ↔ ${SIGN_KO[B.sign]} (${dB}번째 자리)`,
    good: bhakootScore === 7,
    text: bhakootScore === 7 ? '생활 리듬과 돈을 쓰는 감각이 잘 맞아요. 같이 살림을 꾸려도 큰 마찰이 적은 배열입니다.'
      : '생활 리듬과 소비 감각이 다르다는 신호예요. "안 맞는다"가 아니라 "각자의 규칙을 정해 두면 편해진다"는 뜻입니다. 돈·집안일 규칙을 서로 말로 확인해 보세요.',
  });

  // 8) 나디 (8점)
  const na = NADI[A.n0], nb = NADI[B.n0];
  const nadiScore = na === nb ? 0 : 8;
  items.push({
    key: 'nadi', name: '나디 · 체질과 리듬', max: 8, score: nadiScore,
    detail: `${NADI_KO[na]} ↔ ${NADI_KO[nb]}`,
    good: nadiScore === 8,
    text: nadiScore === 8 ? '체질과 컨디션의 리듬이 다르게 짜여 있어 서로의 빈 곳을 채워 줘요. 한쪽이 지칠 때 다른 쪽이 건강하게 받칩니다.'
      : '체질과 리듬이 같아서 피로·컨디션의 기복이 같은 날 겹치기 쉬워요. 한 사람이 무리하면 둘 다 흔들리니, 쉬는 날을 서로 챙겨 주세요. (같은 나디는 0점이지만 "안 맞음"이 아니라 "박자가 겹침"을 뜻합니다.)',
  });

  const total = Math.round(items.reduce((s, it) => s + it.score, 0) * 10) / 10;
  const grade = total >= 28 ? { key: 'best', label: '천생연분 ✨', text: '여덟 항목이 고르게 받쳐 주는, 보기 드문 배열이에요.' }
    : total >= 22 ? { key: 'good', label: '잘 맞는 인연 💛', text: '서로의 다른 점까지 관계의 재료로 바꿀 수 있는 사이예요.' }
      : total >= 18 ? { key: 'ok', label: '18점 이상 · 양호 🌙', text: '기본은 잘 맞아요. 약한 항목 하나만 알면 훨씬 편해집니다.' }
        : total >= 12 ? { key: 'mid', label: '노력형 궁합 🌿', text: '맞지 않는 게 아니라, 서로의 리듬을 배워 가는 사이예요.' }
          : { key: 'low', label: '다른 별에서 온 두 사람 🪐', text: '점수가 낮아도 인연은 이어질 수 있어요. 어디서 부딪히는지가 이 지도의 핵심입니다.' };

  return { total, items, grade, moonA: A, moonB: B };
}

// ── ② 태국 요일 바퀴(탁사 자리) ───────────────────────────────────────────────
const PLACE_MEANING = [
  { ko: '시종(브리완) 자리', short: '시종', kind: 'good', text: '상대가 나를 바라보고 곁을 따르는 자리예요. 함께 있으면 내 편이 하나 늘어난 느낌, 내가 주도하면 편안하게 따라와 줍니다.' },
  { ko: '수명(아유) 자리', short: '수명', kind: 'good', text: '서로에게 활력을 주는 자리예요. 힘들 때 곁에 있으면 다시 일어서게 해 주는, 오래 가는 인연의 결입니다.' },
  { ko: '권력(테차) 자리', short: '권력', kind: 'good', text: '내가 상대에게 힘을 실어 주는 자리예요. 내가 밀어주면 상대가 빛나고, 그 빛이 다시 나에게 돌아옵니다.' },
  { ko: '영광(씨) 자리', short: '영광', kind: 'good', text: '상대가 내게 복과 영광을 주는 최고의 자리예요. 함께 있으면 운이 트이고, 주변에서도 잘 어울린다고 말해 줍니다.' },
  { ko: '근본(무라) 자리', short: '근본', kind: 'good', text: '재물과 안정을 함께 쌓는 자리예요. 살림·저축처럼 "같이 모으는 일"이 잘 맞습니다.' },
  { ko: '노력(웃사하) 자리', short: '노력', kind: 'good', text: '함께 애써야 빛나는 자리예요. 각자 노력한 만큼 관계가 단단해지고, 흐지부지되지 않습니다.' },
  { ko: '조언(몬뜨리) 자리', short: '조언', kind: 'good', text: '좋은 조력자·상담자의 자리예요. 중요한 결정을 앞두고 서로의 조언이 큰 힘이 됩니다.' },
  { ko: '그늘(깐라끼니) 자리', short: '그늘', kind: 'caution', text: '엇갈림의 자리예요. 서운함이 쌓이기 쉬우니, 말 한 마디를 아끼지 말고 그날그날 풀어 주는 게 좋습니다.' },
];

export function weekdayWheel(weekdayA, weekdayB) {
  const pa = weekdayA.planet, pb = weekdayB.planet;
  const iA = TAKSA_ORDER.indexOf(pa), iB = TAKSA_ORDER.indexOf(pb);
  const dAB = (iB - iA + 8) % 8; // 내(나) 요일에서 상대까지 몇 번째 자리
  const dBA = (iA - iB + 8) % 8;
  const make = (d) => ({
    steps: d + 1, placeIdx: d, place: PLACE_MEANING[d].ko, short: PLACE_MEANING[d].short,
    kind: PLACE_MEANING[d].kind, text: PLACE_MEANING[d].text,
  });
  const aToB = make(dAB), bToA = make(dBA);
  const harmony = (aToB.kind === 'good' ? 1 : 0) + (bToA.kind === 'good' ? 1 : 0);
  const summary = harmony === 2
    ? '두 방향 모두 길한 자리예요. 서로에게 기운을 주고받는, 요일 궁합이 아주 부드러운 배열입니다.'
    : harmony === 1
      ? '한 방향은 영광의 자리, 한 방향은 그늘의 자리예요. 먼저 다가가는 쪽이 정해져 있는 관계입니다. 한쪽만 애쓰지 않도록 번갈아 표현해 보세요.'
      : '두 방향 모두 그늘(깐라끼니) 자리예요. 요일만 보면 엇갈리기 쉬운 배열이지만, 서로의 다름을 미리 안다는 게 오히려 무기입니다.';
  return { aToB, bToA, harmony, summary };
}

// ── ③ 끌림과 부딪힘 — 행성 각도 5포인트 ──────────────────────────────────────
function rel(a, b) {
  const n = ((b.sign - a.sign + 12) % 12) + 1;
  if (n === 1) return 95; // 겹침
  if (n === 7) return 86; // 마주봄
  if (n === 5 || n === 9) return 82; // 삼각
  if (n === 3 || n === 11) return 62;
  if (n === 2 || n === 12) return 44;
  if (n === 4 || n === 10) return 34;
  return 24; // 6·8
}
function avg(arr) { return Math.round(arr.reduce((s, x) => s + x, 0) / arr.length); }

export function attraction(chartA, chartB) {
  const a = chartA.bodies, b = chartB.bodies;
  const items = [];

  const spark = avg([rel(a.venus, b.mars), rel(b.venus, a.mars), rel(a.venus, b.venus)]);
  items.push({
    key: 'spark', glyph: '💘', name: '설렘', score: spark,
    label: spark >= 78 ? '첫눈에 끌리는 전기' : spark >= 55 ? '천천히 데워지는 온기' : '느긋하게 피는 불꽃',
    text: spark >= 78 ? '두 사람의 금성과 화성이 서로 정면으로 닿아요. 눈이 마주치는 것만으로 공기가 바뀌는, 시작부터 심장이 뛰는 배열입니다.'
      : spark >= 55 ? '설렘이 서서히 올라오는 배열이에요. 자주 보고 함께 웃다 보면 어느새 빠져들어 있습니다.'
        : '전기처럼 튀는 설렘보다는 대화와 신뢰에서 끌림이 자라는 타입이에요. 서두르지 않을수록 오래갑니다.',
  });

  const comfort = avg([rel(a.moon, b.moon), rel(a.moon, b.venus), rel(b.moon, a.venus)]);
  items.push({
    key: 'comfort', glyph: '🌙', name: '편안함', score: comfort,
    label: comfort >= 78 ? '끌어안으면 잠드는 안식' : comfort >= 55 ? '나란히 있으면 좋은 사이' : '각자만의 공간이 필요한 사이',
    text: comfort >= 78 ? '달과 달이 고개를 끄덕이는 배열이에요. 아무 말 없이 곁에 있어도 마음이 데워지는, 집 같은 사람입니다.'
      : comfort >= 55 ? '함께 있을 때 어깨에 힘이 빠지는 편이에요. 다만 피곤할 때는 각자 쉬는 시간을 꼭 챙겨 주세요.'
        : '감정의 온도 차가 있어요. 서로 조용함을 "삐짐"으로 오해하지 않도록, 쉬는 시간을 말로 알려 주면 좋아요.',
  });

  const talk = avg([rel(a.mercury, b.mercury), rel(a.mercury, b.moon), rel(a.jupiter, b.mercury), rel(a.mercury, b.jupiter)]);
  items.push({
    key: 'talk', glyph: '💬', name: '대화', score: talk,
    label: talk >= 78 ? '밤새도 모자란 수다' : talk >= 55 ? '주제가 잘 통하는 대화' : '다른 언어를 쓰는 두 사람',
    text: talk >= 78 ? '수성과 목성이 서로의 말문을 열어 줘요. 별것 아닌 이야기도 재미있어지는, 대화의 밀도가 높은 사이입니다.'
      : talk >= 55 ? '취향과 관심사가 꽤 겹쳐요. 상대가 좋아하는 것을 하나 배워 보면 대화가 더 즐거워집니다.'
        : '말의 속도와 방식이 달라요. 결론부터 말하는 쪽과 과정을 이야기하는 쪽이 만나면, 한 박자 기다려 주는 게 최고의 표현입니다.',
  });

  const tension = avg([rel(a.mars, b.mars), rel(a.sun, b.saturn), rel(b.sun, a.saturn), rel(a.saturn, b.saturn)]);
  items.push({
    key: 'tension', glyph: '🔥', name: '긴장·자극', score: tension,
    label: tension >= 78 ? '불꽃 튀는 자극' : tension >= 55 ? '가끔 부딪히는 긴장' : '잔잔한 안정',
    tension: true,
    text: tension >= 78 ? '화성과 토성이 서로의 경계를 긁는 배열이에요. 자극은 강하지만 말다툼이 불이 되기 쉬우니, 화가 올라오면 20분 쉬었다가 이야기하세요.'
      : tension >= 55 ? '서로를 자극하는 긴장감이 적당히 있어요. 그 에너지가 관계를 지루하지 않게 만들지만, 지칠 때는 한 걸음 물러서는 지혜가 필요합니다.'
        : '잔잔하고 안정된 배열이에요. 자극이 적은 대신 지루하지 않도록, 새로운 일을 함께 시도해 보세요.',
  });

  const bond = avg([rel(a.sun, b.moon), rel(a.moon, b.sun), rel(a.jupiter, b.moon), rel(a.saturn, b.jupiter)]);
  items.push({
    key: 'bond', glyph: '⛓️', name: '유대·믿음', score: bond,
    label: bond >= 78 ? '오래 가는 단단한 인연' : bond >= 55 ? '쌓아 가는 신뢰' : '시간이 필요한 관계',
    text: bond >= 78 ? '태양과 달, 목성과 토성이 서로를 받쳐 주는 배열이에요. 함께 오래 갈수록 더 단단해지는, "운명"이라는 말이 어울리는 사이입니다.'
      : bond >= 55 ? '신뢰는 쌓아 가는 타입이에요. 작은 약속을 지키는 일이 이 관계에 가장 큰 약속입니다.'
        : '약속과 책임에 대한 기준이 달라요. 기대하는 것을 말로 정확히 해 두면 서운함이 크게 줄어듭니다.',
  });

  const overall = Math.round(((spark + comfort + talk + (100 - tension * 0.55) + bond) / 5));
  return { items, overall };
}

// ── 앞으로 30일 데이트 좋은 날 ────────────────────────────────────────────────
function dayTransit(y, m, d) {
  const ms = localToUtcMs(y, m, d, 12, 0, 'Asia/Seoul');
  const mo = momentFromUtcMs(ms);
  const out = {};
  for (const b of ['moon', 'venus', 'sun', 'mercury', 'mars', 'jupiter']) out[b] = position(longitude(b, mo));
  return out;
}

const TARA_BAD = [false, true, false, true, false, true, false, true, true];

export function datePicks(chartA, chartB, startDate, days = 30) {
  const A = moonOf(chartA), B = moonOf(chartB);
  const wa = chartA.weekday, wb = chartB.weekday;
  const picks = [];
  const cursor = new Date(Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()));
  for (let i = 0; i < days; i++) {
    const dt = new Date(cursor.getTime() + i * 86400000);
    const y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, d = dt.getUTCDate();
    const tr = dayTransit(y, m, d);
    const jdnW = Math.floor(Date.UTC(y, m - 1, d) / 86400000) + 2440588;
    const dow = mod(jdnW + 1, 7); // 0 일 … 6 토
    const dowPlanet = dow + 1; // 1 일 … 7 토
    let score = 42;
    const reasons = [];

    // 1) 오늘의 별이 두 사람의 탁사 자리에서 어떤 자리인가
    const pa = taksaPlace(wa.planet, dowPlanet), pb = taksaPlace(wb.planet, dowPlanet);
    const placeBonus = [5, 7, 12, 14, 6, 8, 10, -16];
    const bonus = Math.round((placeBonus[pa] + placeBonus[pb]) / 2);
    score += bonus;
    if (pa === 3 || pb === 3) reasons.push('오늘의 별이 ' + (pa === 3 ? '내' : '상대') + ' 영광(씨) 자리에 들어요');
    if (pa === 2 || pb === 2) reasons.push('권력(테차) 자리 — 한쪽이 다른 쪽을 빛내 주는 날');
    if (pa === 7 && pb === 7) reasons.push('둘 다 그늘 자리 — 약속은 가볍게, 큰 이야기는 피하세요');

    // 2) 오늘 달의 별자리가 두 사람의 금성·달과 이루는 관계
    const mvA = rel(tr.moon, chartA.bodies.venus), mvB = rel(tr.moon, chartB.bodies.venus);
    const mmA = rel(tr.moon, chartA.bodies.moon), mmB = rel(tr.moon, chartB.bodies.moon);
    const moonScore = (mvA + mvB + mmA + mmB) / 4;
    score += Math.round((moonScore - 60) * 0.55);
    if (mvA >= 82 && mvB >= 82) reasons.push('달이 두 사람의 금성을 함께 비춰요 — 데이트하기 딱 좋아요');
    else if (mvA >= 82 || mvB >= 82) reasons.push('달이 ' + (mvA >= 82 ? '내' : '상대') + ' 금성에 닿아요 — 설레는 분위기');
    if (mmA >= 86 && mmB >= 86) reasons.push('달이 두 사람의 달을 감싸요 — 말이 잘 통하는 날');
    if (mmA <= 34 && mmB <= 34) reasons.push('달의 각도가 날카로워요 — 예민해지기 쉬운 날');

    // 3) 오늘 달의 낙샤트라가 각자의 달 낙샤트라에서 타라로 길한가
    const n0 = Math.floor(tr.moon.longitude / 800);
    const tA = (((n0 - A.n0 + 27) % 27) + 1) % 9 || 9;
    const tB = (((n0 - B.n0 + 27) % 27) + 1) % 9 || 9;
    const goodA = TARA_BAD[tA - 1], goodB = TARA_BAD[tB - 1];
    if (goodA && goodB) { score += 8; reasons.push('두 사람 모두에게 길한 타라의 날'); }
    else if (goodA || goodB) score += 3;
    else { score -= 8; reasons.push('타라가 흔들리는 날 — 큰 약속보다 가벼운 만남'); }

    // 4) 주말 가산
    const isWeekend = dow === 0 || dow === 6;
    if (isWeekend) { score += 4; }
    score = Math.max(12, Math.min(98, Math.round(score)));
    picks.push({
      date: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      month: m, day: d, dow, dowKo: WEEKDAY_KO[dow], dowPlanet, isWeekend, score,
      reasons: reasons.slice(0, 3),
      moonSignKo: SIGN_KO[tr.moon.sign], moonNak: nakshatra(tr.moon.longitude).th,
    });
  }
  const sorted = [...picks].sort((a, b) => b.score - a.score);
  const top = sorted.slice(0, 6).sort((a, b) => a.date.localeCompare(b.date));
  return { all: picks, top };
}

// ── 마하보테(미얀마) 미니 운세 ────────────────────────────────────────────────
const MB_PLANETS_ORDER = ['sun', 'mercury', 'saturn', 'mars', 'venus', 'moon', 'jupiter'];
const MB_HOUSES = [
  { ko: '빙가(무상의 집)', short: '무상', good: false, text: '변화와 무상함을 뜻하는 집이에요. 시작보다는 흐름을 읽는 자리입니다.' },
  { ko: '극한의 집', short: '극한', good: false, text: '고비와 한계를 뜻해요. 버티는 힘이 필요한 자리입니다.' },
  { ko: '명예의 집', short: '명예', good: true, text: '이름이 알려지는 집이에요. 빛나고 싶은 힘이 여기서 나옵니다.' },
  { ko: '재물의 집', short: '재물', good: true, text: '돈과 자원이 모이는 집이에요. 손에 쥐는 복이 있습니다.' },
  { ko: '왕좌의 집', short: '왕좌', good: true, text: '권위와 책임의 집이에요. 리더의 그릇이 보입니다.' },
  { ko: '질병의 집', short: '질병', good: false, text: '노동과 피로의 집이에요. 건강과 체력을 살펴야 합니다.' },
  { ko: '스승의 집', short: '스승', good: true, text: '지도와 인도의 집이에요. 좋은 스승·귀인을 만납니다.' },
];
const MB_TYPES = [
  { ko: '빙가(Binga)', text: '변화를 타고 흐르는 사람. 고정된 것보다 흐름에 몸을 맡길 때 운이 열립니다.' },
  { ko: '아툰(Atun)', text: '한계를 뚫고 크는 사람. 어려운 조건일수록 잠재력이 드러납니다.' },
  { ko: '야자(Yaza)', text: '이름을 얻는 사람. 사람들 앞에 설 때 가장 빛납니다.' },
  { ko: '아디파티(Adhipati)', text: '중심에 서는 사람. 책임을 질수록 권위가 자랍니다.' },
  { ko: '마라나(Marana)', text: '비움과 재생의 사람. 하나를 내려놓을 때 다음 문이 열립니다.' },
  { ko: '투케(Thike)', text: '단단하게 버티는 사람. 꾸준함이 가장 큰 무기입니다.' },
  { ko: '뿌띠(Puti)', text: '지혜로 길을 밝히는 사람. 배움과 가르침에서 복이 옵니다.' },
];

/** 미얀마 마하보테: 연도·요일로 7궁에 별을 배치. */
export function mahabote(y, m, d, hour = 12) {
  const beforeApr15 = m < 4 || (m === 4 && d <= 15);
  const my = beforeApr15 ? y - 639 : y - 638;
  const jdn = Math.floor(Date.UTC(y, m - 1, d) / 86400000) + 2440588;
  const dow = mod(jdn + 1, 7); // 0 일 … 6 토
  // cool-emerald 코드: 0=토, 1=일, …, 6=금
  const wdCode = dow === 6 ? 0 : dow + 1;
  const rem = mod(my, 7);
  const typeIdx = mod(my - wdCode, 7); // 0 Binga … 6 Puti
  const firstPlanetByRem = ['saturn', 'sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus'][rem]; // rem 0→토성, 1→일 …
  const start = MB_PLANETS_ORDER.indexOf(firstPlanetByRem);
  const houses = [];
  for (let h = 0; h < 7; h++) {
    houses.push({ house: h + 1, ...MB_HOUSES[h], planet: MB_PLANETS_ORDER[(start + h) % 7] });
  }
  // 생일 별: 수요일 오후(12시 이후)는 라후
  const birthPlanet = dow === 3 && hour >= 12 ? 'rahu' : BODIES[dow];
  let birthHouse = houses.find((h) => h.planet === birthPlanet);
  if (!birthHouse) birthHouse = houses.find((h) => h.planet === 'mercury'); // 라후는 수성을 대신함
  const goodCount = houses.filter((h) => h.good).length;
  return {
    myanmarYear: my, weekdayCode: wdCode, remainder: rem,
    type: MB_TYPES[typeIdx], typeIdx, houses, birthPlanet, birthHouse: birthHouse.house,
    birthHouseInfo: birthHouse, goodCount,
    summary: `태어난 별(${BODY_KO[birthPlanet]})이 ${birthHouse.house}궁 '${birthHouse.short}'에 앉았어요. ${birthHouse.text} 이 궁은 ${birthHouse.good ? '길한 자리(상승 궁)' : '부담이 되는 자리(하강 궁)'}로, 긍정 궁 ${goodCount}개 중 ${birthHouse.good ? '하나' : '0개'}를 차지합니다.`,
  };
}
