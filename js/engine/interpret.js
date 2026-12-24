// 호라타이 · 무료 인생 차트 해설 엔진
// 수리야얏으로 계산한 행성 위치·별자리 품위·12궁·탁사·대운을 한국어 해설로 풀어낸다.
import {
  BODIES, BODY_BY_NUMBER, BODY_KO, BODY_KO_SUB, BODY_GLYPH, SIGN_KO, SIGN_GLYPH,
  HOUSE_KO, HOUSE_SHORT, SIGN_LORD, DIGNITY_KO, TAKSA_PLACES_SHORT, TAKSA_ORDER,
  taksaTransitYear, taksaPlace, signAspect, transitAt, nakshatra, currentAge, mod,
} from './astro.js';

export const PLANET_NATURE = {
  sun: { nature: '자존심과 존재감', gift: '사람들 앞에 서는 순간 힘이 솟고, 결정을 내려야 할 때 중심을 잡아 줍니다.', shadow: '인정받지 못하면 누구보다 크게 상처받고, 고집이 세질 수 있어요.' },
  moon: { nature: '감정과 돌봄', gift: '분위기를 읽는 촉이 좋고, 상대의 말하지 않은 마음까지 헤아립니다.', shadow: '기분의 파도가 오면 판단이 흔들리니, 쉬는 시간이 꼭 필요합니다.' },
  mars: { nature: '추진력과 용기', gift: '망설이지 않고 부딪히는 힘이 있어, 남들이 못 여는 문을 열어요.', shadow: '성급하게 밀어붙이면 관계에 상처를 내기 쉬워요.' },
  mercury: { nature: '지혜와 말', gift: '배움이 빠르고 말과 글로 사람을 설득하는 재주가 있어요.', shadow: '생각이 너무 많아 행동이 늦어질 수 있으니, 메모하고 하나만 먼저 하세요.' },
  jupiter: { nature: '복덕과 스승', gift: '어려울 때 도와주는 귀인이 따라오고, 넓게 베풀수록 복이 커집니다.', shadow: '호의가 과하면 상대에겐 부담이니, 선을 넘지 않는 다정함이 필요해요.' },
  venus: { nature: '사랑과 취향', gift: '보는 눈이 높고 사람을 편안하게 만드는 매력이 있어요.', shadow: '싫은 것을 참다가 한 번에 폭발하니, 작은 불편함을 그때그때 말하세요.' },
  saturn: { nature: '인내와 책임', gift: '한번 마음먹으면 끝까지 가는 끈기와 신뢰를 줍니다.', shadow: '혼자 다 짊어지려다 지치니, 도움을 요청하는 것도 실력입니다.' },
  rahu: { nature: '변화와 비밀', gift: '남들이 보지 못하는 기회를 찾아내고, 위기를 판으로 뒤집는 힘이 있어요.', shadow: '조급한 욕심이 화를 부르니, 큰 판단은 하루 자고 결정하세요.' },
  ketu: { nature: '해방과 직관', gift: '집착을 내려놓을 때 오히려 길이 열리고, 영적인 감각이 예민합니다.', shadow: '현실의 디테일을 흘려보기 쉬우니, 체크리스트를 곁에 두세요.' },
  uranus: { nature: '공허와 소멸', gift: '낡은 것을 비워 내고 새 판을 짜는 혁명의 별 — 끊어야 할 것을 끊게 합니다.', shadow: '갑작스러운 단절과 파괴운이 있으니, 충동적인 결별·중단은 피하세요.' },
};

export const SIGN_FLAVOR = [
  '불의 시동처럼 먼저 부딪히는 결', '땅의 감각처럼 천천히 쌓는 결', '바람의 말발처럼 호기심으로 뻗는 결', '물의 보살핌처럼 기억으로 품는 결',
  '불의 무대처럼 빛나고 싶은 결', '땅의 정교함처럼 하나하나 다듬는 결', '바람의 균형처럼 아름다움을 재는 결', '물의 집중처럼 끝까지 파고드는 결',
  '불의 확장처럼 멀리 보고 달리는 결', '땅의 성취처럼 높이 쌓아 올리는 결', '바람의 자유처럼 남다른 시선으로 보는 결', '물의 직관처럼 경계를 녹이는 결',
];

export const HOUSE_TOPIC = [
  '나를 드러내는 방식과 첫인상', '돈을 벌고 쓰는 방식과 재물 운', '말·배움·형제와 가까운 인연', '집·가족·마음의 뿌리',
  '창조·연애·자녀와 즐거움', '일상의 노동·건강·작은 고비', '동반자·결혼·계약 상대', '변화·상속·남이 주는 몫',
  '행운·스승·먼 곳으로의 확장', '일과 명예·사회적 위치', '성취·친구·바라는 일이 이뤄지는 곳', '휴식·해방·비밀스러운 세계',
];

function lordBodyOfSign(sign) { return BODY_BY_NUMBER[SIGN_LORD[sign]]; }

/** 궁(1–12)을 관장하는 별 = 그 궁 별자리의 지배성(호라삿 방식: 물병=라후). */
export function lordOfHouse(chart, house) {
  const sign = (chart.ascendant.sign + house - 1) % 12;
  return lordBodyOfSign(sign);
}

export function placement(chart, body) {
  const p = chart.bodies[body];
  const n = PLANET_NATURE[body];
  return {
    body, p, ...n,
    signKo: p.signKo, glyph: BODY_GLYPH[body], house: p.house,
    houseKo: HOUSE_SHORT[p.house - 1], place: HOUSE_KO[p.house - 1],
    degText: `${p.degree}°${String(p.minute).padStart(2, '0')}′`,
    dignityKo: p.dig.length ? p.dig.map((d) => DIGNITY_KO[d]).join('·') : '일반 자리',
  };
}

/** 한 행성이 어느 궁·별자리에 앉았는지 문장으로. */
export function placementLine(chart, body) {
  const q = placement(chart, body);
  return `${q.glyph} ${BODY_KO[body]}은 ${q.signKo} ${q.degText}(${q.place})에 앉아 ${SIGN_FLAVOR[q.p.sign]}으로 ${q.nature}을 펼칩니다.`;
}

export function placementRead(chart, body, topic) {
  const q = placement(chart, body);
  return {
    q,
    text: `${placementLine(chart, body)} 그리고 ${topic}은 ${q.houseKo} 궁에서 드러납니다. ${q.gift} 다만 ${q.shadow}`,
  };
}

export function dignityLine(chart, body) {
  const q = placement(chart, body);
  if (q.p.dig.includes('uch')) return `${BODY_KO[body]}이 ${q.signKo}에서 고양(อุจ)의 품위를 얻었어요. 별이 가장 높이 떠오른 자리라, 이 기운을 쓰는 일에서 남보다 앞섭니다.`;
  if (q.p.dig.includes('kaset')) return `${BODY_KO[body]}이 ${q.signKo}라는 본궁(เกษตร)에 들어 편안히 힘을 냅니다. 집안일처럼 익숙한 자리에서 특히 강해요.`;
  if (q.p.dig.includes('nich')) return `${BODY_KO[body]}이 ${q.signKo}에서 몰락(นิจ)의 자리에 있어요. 약해 보이는 별이지만, 이 영역만큼은 천천히 연습과 경험으로 채워야 하는 숙제입니다.`;
  if (q.p.dig.includes('mahachak')) return `${BODY_KO[body]}이 대길(มหาจักร)의 자리에 들어 큰 흐름을 타요. 한 번 기회가 오면 크게 쓰는 별입니다.`;
  if (q.p.dig.includes('rachachok') || q.p.dig.includes('thewichok')) return `${BODY_KO[body]}이 재운(ราชาโชค) 계열의 자리에 들어, 남들이 알아보는 복을 받침합니다.`;
  if (q.p.dig.includes('uchawilat') || q.p.dig.includes('uchaphimuk')) return `${BODY_KO[body]}이 귀인의 문(อุจจาวิลาส) 자리에 들어, 어려울 때 도와주는 사람이 나타납니다.`;
  return `${BODY_KO[body]}은 ${q.signKo}의 일반 자리에 앉아 무난하지만 주변 별의 힘에 따라 결과가 달라집니다.`;
}

// ── 기질: 겉(탄누락)과 속(탄누셋) ─────────────────────────────────────────────
export function temperament(chart) {
  const asc = chart.ascendant;
  const lakBody = BODY_BY_NUMBER[chart.tanuLak];
  const lakQ = placement(chart, lakBody);
  const tsBody = BODY_BY_NUMBER[chart.tanusesh.planet];
  const tsQ = placement(chart, tsBody);
  const ascLordSign = lakQ.p.sign;
  const outer = {
    title: '겉으로 보이는 기질 — 탄누락(ตนุลัคน์)',
    sign: asc.signKo, glyph: SIGN_GLYPH[asc.sign],
    summary: `${asc.signKo}가 상승점(락나)에 떠올랐어요. 겉으로는 ${SIGN_FLAVOR[asc.sign]}이 첫인상으로 드러나고, 그 별자리를 관장하는 ${BODY_KO[lakBody]}이 기질의 주인공입니다.`,
    paras: [
      `락나가 ${asc.signKo} — 처음 만나는 사람에게는 ${SIGN_FLAVOR[asc.sign]}처럼 비칩니다. ${BODY_KO[lakBody]}(${lakQ.place})이 이 별자리를 관장하니, ${lakQ.nature}이 곧 당신의 인상과 체격·말투에 묻어나요.`,
      `${placementLine(chart, lakBody)} ${lakQ.gift}`,
      `${dignityLine(chart, lakBody)} 그러므로 겉으로는 ${tsQ.p.sign === ascLordSign ? '속마음과 겉이 한결같은 사람' : '겉과 속이 서로 다른 두 겹의 매력을 가진 사람'}으로 읽힙니다.`,
    ],
  };
  const inner = {
    title: '속마음 — 탄누셋(ตนุเศษ)',
    planet: tsBody, planetKo: BODY_KO[tsBody], glyph: BODY_GLYPH[tsBody],
    summary: `탄누셋은 ${BODY_KO[tsBody]}이에요. 실제로 생각하고 움직이는 진짜 엔진은 ${tsQ.nature}입니다.`,
    paras: [
      `태국식으로 탄누셋을 구하면 ${BODY_KO[tsBody]} 번 별이 나와요. 상승 별자리의 지배성이 앉은 자리까지 ${chart.tanusesh.c1}칸, 다시 그 자리의 지배성이 앉은 곳까지 ${chart.tanusesh.c2}칸 — 두 수를 곱해 7로 나눈 나머지가 ${chart.tanusesh.planet === 7 ? '0이어서 토성(7)' : tsBody && chart.tanusesh.planet}입니다.`,
      `그래서 겉으로는 ${asc.signKo}의 ${SIGN_FLAVOR[asc.sign]}을 보여 주지만, 속에서는 ${BODY_KO[tsBody]}의 ${tsQ.nature}이 결정을 내립니다. ${tsQ.gift}`,
      `${placementLine(chart, tsBody)} ${dignityLine(chart, tsBody)} 이 별이 ${tsQ.houseKo} 궁에 있어, 속마음은 ${HOUSE_TOPIC[tsQ.house - 1]}에서 가장 크게 움직여요.`,
    ],
  };
  return { outer, inner };
}

// ── 재물 ─────────────────────────────────────────────────────────────────────
export function wealthReading(chart) {
  const l2 = lordOfHouse(chart, 2), l11 = lordOfHouse(chart, 11);
  const p2 = placement(chart, l2), p11 = placement(chart, l11);
  const jup = placement(chart, 'jupiter'), ven = placement(chart, 'venus');
  const h2 = chart.bodies[l2].house, h11 = chart.bodies[l11].house;
  let grade = 55 + (p2.p.score - 55) * 0.5 + (p11.p.score - 55) * 0.4 + (jup.p.score - 55) * 0.25 + (ven.p.score - 55) * 0.15;
  grade = Math.max(20, Math.min(98, Math.round(grade)));
  return {
    score: grade,
    title: '재물의 그릇',
    summary: `돈 그릇은 ${grade}점. 재물궁(2궁)의 주인은 ${BODY_KO[l2]}, 성취궁(11궁)의 주인은 ${BODY_KO[l11]}이에요.`,
    paras: [
      `2궁(재물궁)의 지배성은 ${BODY_KO[l2]}, 그 별은 ${p2.signKo} ${p2.houseKo} 궁에 앉아 있어요. ${p2.gift} 돈은 "일해서 버는 돈"보다 ${h2 === 2 || h2 === 11 || h2 === 9 || h2 === 5 ? '흐름을 타고 굴리는 돈' : '기술과 경험을 값으로 바꾸는 돈'}에서 커집니다.`,
      `11궁(성취궁)의 지배성 ${BODY_KO[l11]}은 ${p11.signKo} ${p11.houseKo} 궁에 있어, ${p11.gift} ${h11 === 10 || h11 === 9 ? '사회적 위치가 올라갈 때 수입의 천장도 같이 열립니다.' : '사람·관계를 통해 기회가 들어오니 인맥을 재산처럼 관리하세요.'}`,
      `복덕의 별 목성은 ${jup.signKo} ${jup.houseKo} 궁, 재물의 별 금성은 ${ven.signKo} ${ven.houseKo} 궁이에요. ${jup.p.score >= 65 ? '목성이 힘을 받아 귀인의 도움과 큰 흐름이 따라옵니다.' : '목성의 힘이 약하니 한 번에 크게 버는 것보다 쪼개서 쌓는 편이 안전합니다.'} ${ven.p.score >= 65 ? '금성도 좋아서 취향·아름다움을 돈으로 바꾸는 감각이 있어요.' : '금성은 평범한 자리라, 충동 지출을 막는 장치가 필요합니다.'}`,
      `현실 조언: ${grade >= 70 ? '수입의 20~30%를 자동이체로 떼어 두고, 달리는 보기보다 "돈이 나가는 구멍"을 먼저 막으세요.' : '지출을 작은 단위로 나눠 기록하고, 부채·보증은 최대한 피하는 것이 재물을 지키는 길입니다.'}`,
    ],
  };
}

// ── 직업 ─────────────────────────────────────────────────────────────────────
export function careerReading(chart) {
  const l10 = lordOfHouse(chart, 10), l6 = lordOfHouse(chart, 6);
  const p10 = placement(chart, l10), p6 = placement(chart, l6);
  const sun = placement(chart, 'sun'), sat = placement(chart, 'saturn'), mar = placement(chart, 'mars'), mer = placement(chart, 'mercury');
  let grade = 55 + (p10.p.score - 55) * 0.55 + (sun.p.score - 55) * 0.25 + (sat.p.score - 55) * 0.2 + (mar.p.score - 55) * 0.15;
  grade = Math.max(20, Math.min(98, Math.round(grade)));
  return {
    score: grade,
    title: '일과 명예의 방향',
    summary: `명예궁(10궁)의 주인은 ${BODY_KO[l10]} — ${p10.signKo} ${p10.houseKo} 궁. 맞는 일의 결은 ${p10.nature}입니다.`,
    paras: [
      `10궁(명예궁)의 지배성은 ${BODY_KO[l10]}이고, ${p10.signKo} ${p10.houseKo} 궁에 앉아 있어요. ${p10.gift} 이 별의 결을 살리면 ${p10.house >= 9 || p10.house <= 4 ? '조직 안에서 전문가·책임자로 인정받는 길' : '자신의 이름을 걸고 바깥에서 성과를 내는 길'}이 잘 맞습니다.`,
      `태양은 ${sun.signKo} ${sun.houseKo} 궁 — ${sun.p.score >= 65 ? '사람 위에 서는 자리, 발표·리더 역할에서 빛납니다.' : '앞에서 이끌기보다 뒤에서 판을 짜는 쪽이 오래갑니다.'} 토성은 ${sat.signKo} ${sat.houseKo} 궁 — ${sat.p.score >= 65 ? '오래 버틴 자리가 결국 명예가 됩니다. 30대 후반 이후가 기대됩니다.' : '책임을 너무 무겁게 지지 않도록 경계를 정하는 연습이 필요합니다.'}`,
      `수성은 ${mer.signKo} ${mer.houseKo} 궁, 화성은 ${mar.signKo} ${mar.houseKo} 궁이에요. ${mer.p.score >= 65 ? '말·글·기획·상담처럼 머리를 쓰는 일에 재능이 있어요.' : '배운 것을 손으로 직접 해 보는 쪽에서 더 빨리 늘어요.'} ${mar.p.score >= 65 ? '행동력이 강해 영업·개발·현장처럼 밀어붙이는 일이 잘 맞습니다.' : '무리한 경쟁보다 내 속도로 깊이 파는 일이 오래갑니다.'}`,
      `현실 조언: ${grade >= 70 ? '지금 자리에서 "내가 없으면 안 되는 일" 하나를 만들면 승진·스카우트가 따라옵니다.' : '큰 결심보다 작은 성공 경험을 쌓아 명예를 모으는 시기예요. 이력에 남는 결과물 하나에 집중하세요.'}`,
    ],
  };
}

// ── 연애 ─────────────────────────────────────────────────────────────────────
export function loveReading(chart) {
  const l7 = lordOfHouse(chart, 7), l5 = lordOfHouse(chart, 5);
  const p7 = placement(chart, l7), p5 = placement(chart, l5);
  const ven = placement(chart, 'venus'), moon = placement(chart, 'moon');
  let grade = 55 + (p7.p.score - 55) * 0.5 + (ven.p.score - 55) * 0.3 + (moon.p.score - 55) * 0.2 + (p5.p.score - 55) * 0.15;
  grade = Math.max(20, Math.min(98, Math.round(grade)));
  return {
    score: grade,
    title: '사랑과 인연의 결',
    summary: `동반자궁(7궁)의 주인은 ${BODY_KO[l7]} — ${p7.signKo} ${p7.houseKo} 궁. 인연은 ${SIGN_FLAVOR[p7.p.sign]} 쪽에서 옵니다.`,
    paras: [
      `7궁(동반자궁)의 지배성은 ${BODY_KO[l7]}이고 ${p7.signKo} ${p7.houseKo} 궁에 있어요. ${p7.gift} 인연은 ${p7.house === 1 || p7.house === 7 || p7.house === 5 ? '가까운 곳에서 자연스럽게' : p7.house === 9 || p7.house === 12 ? '멀리서, 혹은 예상치 못한 곳에서' : '일·배움·관계의 확장 속에서'} 찾아올 가능성이 큽니다.`,
      `금성은 ${ven.signKo} ${ven.houseKo} 궁 — ${ven.gift} 당신이 사랑에 빠지는 방식은 "${SIGN_FLAVOR[ven.p.sign]}"입니다. ${ven.p.score >= 65 ? '금성이 힘이 있어 첫인상 매력이 좋고 고백을 받는 일이 많아요.' : '금성이 약한 자리라 사랑을 표현하는 데 서툰 편이니, 마음을 말로 꺼내는 연습이 필요합니다.'}`,
      `달은 ${moon.signKo} ${moon.houseKo} 궁 — ${moon.p.score >= 65 ? '정서적으로 안정된 사람에게 끌리고, 오래 가는 사랑을 만듭니다.' : '감정 기복이 큰 시기에는 관계도 흔들리니, 내 마음의 컨디션을 먼저 돌보세요.'} 5궁(연애궁)의 주인 ${BODY_KO[l5]}은 ${p5.signKo} ${p5.houseKo} 궁 — 연애의 설렘은 ${p5.nature}에서 옵니다.`,
      `현실 조언: ${grade >= 70 ? '인연이 열려 있는 때이니, 선을 넓히고 먼저 다가가는 쪽이 유리합니다.' : '서두르기보다 "같이 있을 때 편한 사람"을 기준으로 삼으면 오래가는 인연이 됩니다.'}`,
    ],
  };
}

// ── 올해 흐름 (12개월) ───────────────────────────────────────────────────────
export function monthScores(chart, year) {
  const ascSign = chart.ascendant.sign;
  const moonSign = chart.bodies.moon.sign;
  const birthPlanet = chart.weekday.planet;
  const out = [];
  for (let m = 1; m <= 12; m++) {
    const tr = transitAt(year, m, 15, 'Asia/Seoul', 12, 0);
    let score = 50;
    const reasons = [];
    // 태양의 별자리와 락나·달의 관계
    const sRel = signAspect(tr.sun.sign, ascSign), mRel = signAspect(tr.moon.sign, ascSign), jRel = signAspect(tr.jupiter.sign, ascSign), saRel = signAspect(tr.saturn.sign, ascSign);
    score += (sRel.power - 30) * 0.12 + (mRel.power - 30) * 0.1 + (jRel.power - 30) * 0.18 + (saRel.power - 40) * 0.12;
    if (jRel.power >= 80) reasons.push('목성이 락나를 비춰 큰 흐름이 열립니다');
    if (saRel.power >= 80) reasons.push('토성이 락나를 눌러 책임과 과제가 늘어요');
    // 탁사자르: 달이 지나는 별의 요일별 자리 — 월별 15일의 요일로 대표
    const jdn = Math.floor(Date.UTC(year, m - 1, 15) / 86400000) + 2440588;
    const dowPlanet = mod(jdn + 1, 7) + 1;
    const place = taksaPlace(birthPlanet, dowPlanet);
    const bonus = [4, 6, 12, 14, 5, 8, 10, -14][place];
    score += bonus;
    if (place === 3) reasons.push('영광(씨)의 자리 — 기회와 인정이 따르는 달');
    if (place === 2) reasons.push('권력(테차)의 자리 — 밀어붙이면 성과가 나는 달');
    if (place === 7) reasons.push('그늘의 자리 — 무리한 확장보다 정비가 좋은 달');
    score = Math.max(18, Math.min(96, Math.round(score)));
    out.push({ month: m, score, reasons: reasons.slice(0, 2) });
  }
  return out;
}

export function thisYearReading(chart, year = 2026) {
  const age = currentAge(chart.input.y, chart.input.m, chart.input.d, new Date(Date.UTC(year, 11, 24)));
  const runningAge = Math.max(1, age + 1);
  const tt = taksaTransitYear(chart.weekday.planet, runningAge);
  const months = monthScores(chart, year);
  const tr = transitAt(year, 7, 1, 'Asia/Seoul', 12, 0);
  const trNow = transitAt(year, 12, 24, 'Asia/Seoul', 12, 0);
  const jupRel = signAspect(trNow.jupiter.sign, chart.ascendant.sign);
  const satRel = signAspect(trNow.saturn.sign, chart.ascendant.sign);
  const best = [...months].sort((a, b) => b.score - a.score);
  const bestMonths = best.slice(0, 3).sort((a, b) => a.month - b.month).map((x) => `${x.month}월`);
  const hardMonths = best.slice(-2).sort((a, b) => a.month - b.month).map((x) => `${x.month}월`);
  const taksaName = TAKSA_PLACES_SHORT;
  const placeName = ['시종(브리완)', '수명(아유)', '권력(테차)', '영광(씨)', '근본(무라)', '노력(웃사하)', '조언(몬뜨리)', '그늘(깐라끼니)'][taksaPlace(chart.weekday.planet, tt.planet)];
  return {
    year, age, runningAge, months, bestMonths, hardMonths,
    title: `${year}년 ${String.fromCharCode(65 + (year - 2020) % 26)}년의 흐름`,
    summary: `${year}년 나이 ${age}세(세는나이 ${runningAge}세). 올해의 탁사자르는 ${BODY_KO[BODY_BY_NUMBER[tt.planet]]}이 ${placeName}에 들어요. 잘 풀리는 달은 ${bestMonths.join('·')}, 조심할 달은 ${hardMonths.join('·')}입니다.`,
    paras: [
      `태국식 탁사자르(해마다 옮겨 가는 탁사)로 보면 ${year}년의 주인공은 ${BODY_KO[BODY_BY_NUMBER[tt.planet]]}이에요. ${BODY_KO[BODY_BY_NUMBER[tt.planet]]}의 ${PLANET_NATURE[BODY_BY_NUMBER[tt.planet]].nature}이 한 해의 키워드가 됩니다 — ${PLANET_NATURE[BODY_BY_NUMBER[tt.planet]].gift}`,
      `지금 하늘의 목성은 ${trNow.jupiter.signKo}에서 락나(${chart.ascendant.signKo})와 ${jupRel.ko} 관계예요. ${jupRel.power >= 80 ? '목성이 락나를 감싸는 해라, 배움·자격·확장에 좋은 기회가 들어옵니다.' : '목성의 힘이 보통이라 큰 확장보다 내실을 다지는 해가 됩니다.'} 토성은 ${trNow.saturn.signKo}에서 락나와 ${satRel.ko} — ${satRel.power >= 80 ? '책임이 늘지만 그만큼 자리가 단단해집니다. 무리하면 몸이 먼저 신호를 보냅니다.' : '토성의 압박이 적어 비교적 가벼운 한 해예요.'}`,
      `월별로 보면 ${bestMonths.join('·')}에 문이 열리고, ${hardMonths.join('·')}에는 결정을 미루는 게 좋습니다. 상반기에는 ${months.slice(0, 6).reduce((a, b) => a + b.score, 0) >= months.slice(6).reduce((a, b) => a + b.score, 0) ? '벌이고 세우는 일' : '배우고 준비하는 일'}에, 하반기에는 ${months.slice(0, 6).reduce((a, b) => a + b.score, 0) >= months.slice(6).reduce((a, b) => a + b.score, 0) ? '거두고 정리하는 일' : '밀어붙이고 결정하는 일'}에 힘을 주세요.`,
    ],
  };
}

// ── 10년 대운(다이한) ─────────────────────────────────────────────────────────
const DAYUN_TITLES = [
  '첫 씨앗의 10년', '꿈이 모양을 갖는 10년', '판을 키우는 10년', '기반을 다지는 10년', '결실을 거두는 10년',
  '재편의 10년', '지혜가 깊어지는 10년', '원숙과 나눔의 10년', '이름이 남는 10년', '고요한 정수의 10년', '새로운 순환의 10년', '다시 빛나는 10년',
];

/** 성별·출생연도 음양으로 순행/역행을 정해 10년 대운 8개(80년)를 만든다. */
export function dayun(chart, gender = 'M') {
  const y = chart.input.y;
  // 태국/동아시아 공통 60갑자: 연도 천간 양(甲丙戊庚壬) = (y - 4) % 10 even
  const yangYear = ((y - 4) % 10 + 10) % 10 % 2 === 0;
  const forward = (gender === 'M' && yangYear) || (gender === 'F' && !yangYear);
  const dir = forward ? 1 : -1;
  const ascSign = chart.ascendant.sign;
  const periods = [];
  for (let i = 0; i < 8; i++) {
    const sign = mod(ascSign + dir * (i + 1), 12);
    const lord = lordBodyOfSign(sign);
    const p = chart.bodies[lord];
    // 10년 대운 점수: 별의 궁위 점수 + 그 별자리와 락나의 관계
    const rel = signAspect(ascSign, sign);
    let power = 30 + (p.score - 50) * 0.5 + (rel.power - 40) * 0.25 + (i < 2 ? 6 : i < 5 ? 3 : 0);
    power = Math.max(18, Math.min(98, Math.round(power)));
    const startAge = 1 + i * 10, endAge = 10 + i * 10; // 나이 1~10, 11~20 …
    periods.push({
      index: i + 1, sign, signKo: SIGN_KO[sign], glyph: SIGN_GLYPH[sign], lord, lordKo: BODY_KO[lord],
      lordHouse: p.house, lordHouseKo: HOUSE_SHORT[p.house - 1], lordDignity: p.dig.map((d) => DIGNITY_KO[d]).join('·') || '일반 자리',
      startAge, endAge, ageRange: `${startAge}~${endAge}세`, power,
      title: DAYUN_TITLES[(i + sign) % 12],
      text: `${SIGN_KO[sign]}의 10년 — ${BODY_KO[lord]}(${HOUSE_SHORT[p.house - 1]} 궁)이 대운을 이끕니다. ${SIGN_FLAVOR[sign]}으로 흐르는 시기예요. ${PLANET_NATURE[lord].gift}`,
      advice: p.score >= 65 ? `${BODY_KO[lord]}이 힘을 받는 자리라, 이 십 년에 ${HOUSE_SHORT[p.house - 1]} 주제의 기회를 잡으면 크게 남습니다.` : `${BODY_KO[lord]}의 힘이 약한 자리라 무리한 확장보다 ${HOUSE_SHORT[p.house - 1]} 주제를 천천히 다지는 편이 좋습니다.`,
    });
  }
  const age = chart.age;
  const current = periods.find((p) => age + 1 >= p.startAge && age + 1 <= p.endAge) || periods[0];
  return {
    forward, direction: forward ? '순행' : '역행', dir,
    yangYear, gender,
    periods, current,
    summary: `출생 연도가 ${yangYear ? '양(陽)' : '음(陰)'}년이고 ${gender === 'M' ? '남성' : '여성'}이라 다이한(10년 대운)은 ${forward ? '순행' : '역행'}으로 흐릅니다. 첫 대운은 태어난 때부터 시작해 8개 대운이 80년을 덮습니다.`,
    nowText: `지금 나이 ${age}세는 ${current.index}번째 대운(${current.ageRange}, ${current.signKo}) — ${current.title}. ${current.text}`,
  };
}
