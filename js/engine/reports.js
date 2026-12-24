// 호라타이 · 심층 유료 리포트 5종 (잠금 해제 시 전문 생성)
import {
  BODY_KO, BODY_BY_NUMBER, BODY_GLYPH, SIGN_KO, SIGN_GLYPH, HOUSE_SHORT, DIGNITY_KO,
  taksaTransitYear, taksaPlace, signAspect, mod, currentAge, WEEKDAY_KO,
} from './astro.js';
import {
  PLANET_NATURE, SIGN_FLAVOR, HOUSE_TOPIC, lordOfHouse, placement, placementLine, dignityLine,
  monthScores, dayun, loveReading, careerReading, wealthReading,
} from './interpret.js';

export const PROMO_CODES = ['HORATHAI', 'HORA2026', '체험'];

export const REPORTS = [
  {
    id: 'match', emoji: '💘', title: '나와 맞는 인연 찾기', sub: '누구를, 어디서, 몇 년 몇 월에 만날지 11장의 리포트로',
    price: 3900, origPrice: 7800, img: 'report-love.webp',
    sample: [
      '이상형의 별 — 7궁과 금성이 가리키는 사람의 결',
      '만나는 장소 — 9궁과 4궁이 말하는 첫 만남의 지점',
      '창이 열리는 시기 — 대운과 탁사자르가 겹치는 달',
    ],
    pages: 11,
  },
  {
    id: 'wealth', emoji: '💰', title: '올해의 재물 흐름 12개월', sub: '올해 열두 달, 언제 벌리고 언제 새는지 그래프로',
    price: 1900, origPrice: 3800, img: 'report-wealth.webp',
    sample: ['12개월 재물 점수 그래프', '돈이 새는 달·들어오는 달 캘린더', '재물궁 지배성으로 읽는 3가지 수입 전략'],
    pages: 6,
  },
  {
    id: 'career', emoji: '💼', title: '일과 명예·이직 물때', sub: '맞는 일과 조직·독립, 이직과 승진의 물때까지 9장으로',
    price: 4900, origPrice: 9800, img: 'report-career.webp',
    sample: ['맞는 일의 결 — 10궁 지배성이 말하는 직무', '조직 vs 독립 판정과 이직 타이밍', '승진·연봉 협상 길일'],
    pages: 9,
  },
  {
    id: 'dayun', emoji: '⏳', title: '인생 대운 80년 시간표', sub: '여든 해 시간표, 여덟 대운 전부를 한 장씩 전부 폅니다',
    price: 4900, origPrice: 9800, img: 'report-dayun.webp',
    sample: ['여덟 대운(10년 × 8) 전부 열람', '지금 걷는 대운의 과제와 선물', '인생의 3번 터닝포인트'],
    pages: 10,
  },
  {
    id: 'reunion', emoji: '💞', title: '다시 만날 수 있을까? 재회 리포트', sub: '재회 가능성 판정과 창이 열리는 시기, 놓아줄 기한까지',
    price: 6900, origPrice: 13800, img: 'report-reunion.webp',
    sample: ['재회 가능성 판정 (0~100점)', '상대의 지금 마음과 연락이 오는 시기', '30·60·90일 재회 작전'],
    pages: 8,
  },
];

export function isPromoCode(code) { return PROMO_CODES.includes(String(code || '').trim().toUpperCase()) || String(code || '').trim() === '체험'; }

// ── 리포트 빌더 ───────────────────────────────────────────────────────────────
function p(text) { return text; }

function buildMatch(chart) {
  const l7 = lordOfHouse(chart, 7), l5 = lordOfHouse(chart, 5), l9 = lordOfHouse(chart, 9), l4 = lordOfHouse(chart, 4);
  const p7 = placement(chart, l7), p5 = placement(chart, l5), p9 = placement(chart, l9), p4 = placement(chart, l4);
  const ven = placement(chart, 'venus'), moon = placement(chart, 'moon'), jup = placement(chart, 'jupiter');
  const last = chart.bodies.moon.longitude % 1800 > 900; // 달의 전갈~물고기 쪽이면 야간형
  const run = dayun(chart, chart.gender || 'M');
  const love = loveReading(chart);
  const attractive = [p7, ven, moon];
  const pages = [
    { title: '1. 인연의 별 — 7궁의 주인', paras: [
      `당신의 7궁(동반자궁)은 ${SIGN_KO[(chart.ascendant.sign + 6) % 12]}이고, 그 지배성은 ${BODY_KO[l7]}이에요. ${p7.place}(에) 앉은 ${BODY_KO[l7]}이(가) 끌어오는 인연은 ${SIGN_FLAVOR[p7.p.sign]}을 가진 사람입니다. ${p7.gift}`,
      `그래서 당신의 이상형은 겉모습보다 "${BODY_KO[l7]}의 ${p7.nature}"이 느껴지는 사람이에요. 조건표를 세우기보다, 대화를 나눌 때 ${p7.houseKo} 궁의 주제(${HOUSE_TOPIC[p7.house - 1]})가 자연스럽게 통하는 사람에게 마음이 갑니다.`,
    ]},
    { title: '2. 이상형의 외형·분위기 키워드', paras: [
      `금성이 ${ven.signKo} ${ven.houseKo} 궁에 앉아 있으니, 당신의 눈은 ${SIGN_FLAVOR[ven.p.sign]}에 먼저 반응합니다. ${ven.p.score >= 65 ? '당신은 첫인상이 좋아 먼저 다가오는 사람이 많고, 세련된 옷차림·말투에 약합니다.' : '당신은 화려함보다 손끝·시선 같은 디테일에서 매력을 봅니다.'}`,
      `달은 ${moon.signKo} ${moon.houseKo} 궁 — 마음이 편해지는 상대는 ${SIGN_FLAVOR[moon.p.sign]}의 사람입니다. ${moon.p.score >= 65 ? '정서적으로 안정된 사람과 있을 때 당신의 매력이 가장 커져요.' : '반대로 감정 기복이 큰 사람과 엮이면 내 에너지가 먼저 닳으니, 컨디션을 챙겨 주는 사람을 고르세요.'}`,
      `키워드: ${SIGN_FLAVOR[p7.p.sign].split('처럼')[0]} · ${SIGN_FLAVOR[ven.p.sign].split('처럼')[0]} · ${SIGN_FLAVOR[moon.p.sign].split('처럼')[0]} — 이 세 가지 결이 겹치는 사람이 '운명 같은 사람'입니다.`,
    ]},
    { title: '3. 어디서 만나나 — 첫 만남의 지점', paras: [
      `9궁의 주인 ${BODY_KO[l9]}은 ${p9.signKo} ${p9.houseKo} 궁, 4궁의 주인 ${BODY_KO[l4]}은 ${p4.signKo} ${p4.houseKo} 궁이에요. 첫 만남은 ${p9.house === 9 || p9.house === 12 ? '여행·유학·온라인처럼 평소 생활권 밖' : '배움·자격증·모임처럼 새로운 것을 배우는 자리'}에서 열리기 쉽습니다.`,
      `4궁이 ${p4.houseKo} 궁에 있어, ${p4.house === 4 || p4.house === 10 ? '집 근처·동네 카페·직장과 연결된 소개' : '아는 사람의 소개나 가족 행사'}를 통한 만남도 높은 확률로 이어집니다.`,
      `장소 힌트: ${['햇살 드는 창가가 있는 카페', '오래된 책이 있는 도서관·서점', '물가 산책로와 강변', '공연·전시회장', '조용한 산책길과 공원', '직장 근처의 작은 식당', '도시의 야경이 보이는 루프탑', '해가 진 뒤의 산책로'][(p7.p.sign + ven.p.sign) % 8]}.`,
    ]},
    { title: '4. 언제 만나나 — 창이 열리는 시기', paras: [
      `다이한(10년 대운)은 ${run.direction}으로 흐르고, 지금 당신은 ${run.current.index}번째 대운(${run.current.ageRange}, ${run.current.signKo})을 걷고 있어요. ${run.nowText}`,
      `인연의 문은 7궁·5궁의 별이 대운에서 힘을 받는 해에 가장 크게 열립니다. 지금 대운의 ${run.current.signKo}와 7궁(동반자궁)의 관계를 보면, ${signAspect(7 + (chart.ascendant.sign - 1) % 12, run.current.sign).power >= 80 ? '이 대운 안에 인연의 문이 활짝 열립니다. 특히 대운이 바뀌는 앞뒤 1년을 주목하세요.' : '이 대운은 나를 세우는 시기예요. 다음 대운으로 넘어가는 해에 인연의 문이 크게 열립니다.'}`,
      `월 단위로는 달이 7궁 자리를 지나고 금성이 당신의 락나와 삼각(뜨리꼰)을 이루는 달이 창이 열리는 때입니다. 올해는 ${monthScores(chart, new Date().getFullYear()).sort((a, b) => b.score - a.score).slice(0, 2).map((m) => `${m.month}월`).join('·')}이(가) 가장 좋은 달로 나와요. 그달의 주말 저녁 약속을 잡아 보세요.`,
    ]},
    { title: '5. 당신이 끌리는 함정', paras: [
      `금성이 ${ven.signKo}에 있어 "${SIGN_FLAVOR[ven.p.sign]}"인 사람에게 약해요. ${ven.p.dig.includes('nich') ? '특히 금성이 몰락 자리에 있어 화려한 사람에게 한 번쯤 크게 마음이 다칠 수 있습니다.' : '그러니 첫인상의 설렘만으로 결정하지 말고, 세 번의 만남 뒤에 마음을 정하세요.'}`,
      `${PLANET_NATURE[l5].shadow} 5궁의 주인 ${BODY_KO[l5]}이 ${p5.signKo}에 있어, ${p5.house === 12 || p5.house === 8 ? '비밀스러운 만남·드라마 같은 관계에 끌리기 쉬워요. 비밀 연애는 오래가기 어렵습니다.' : '설레는 감정을 사랑으로 착각하지 않도록, "같이 있을 때 편안한가"를 꼭 확인하세요.'}`,
    ]},
    { title: '6. 좋은 인연을 알아보는 법', paras: [
      `당신의 복덕성 목성은 ${jup.signKo} ${jup.houseKo} 궁. ${jup.p.score >= 65 ? '목성이 힘을 받아, 좋은 사람은 주변의 추천·소개로 나타납니다. 혼자 찾으려 하지 말고 주변에 "좋은 사람 있으면 소개해 줘"라고 말해 두세요.' : '목성이 약한 자리라 첫인상으로는 판별이 어려워요. 최소 세 번의 만남에서 약속을 지키는지, 종업원에게 친절한지, 돈 이야기를 할 때 태도가 어떤지를 보세요.'}`,
      `좋은 인연은 ${SIGN_FLAVOR[p7.p.sign].split('처럼')[0]}의 결을 가졌으면서도, 당신의 달(${moon.signKo})을 편안하게 해 주는 사람입니다. 함께 있을 때 "말을 아껴도 어색하지 않은" 사람이 정답이에요.`,
    ]},
    { title: '7. 곁에 있는 사람 점검', paras: [
      `지금 곁에 누군가가 있다면, 그 사람의 요일과 당신의 요일이 탁사(요일 바퀴)에서 어떤 자리에 있는지 봐 보세요. 당신에게 영광(씨)이나 권력(테차) 자리라면 밀어주는 사이, 그늘(깐라끼니) 자리라면 서운함이 쌓이기 쉬운 사이입니다.`,
      `당신의 7궁 지배성 ${BODY_KO[l7]}은 ${p7.houseKo} 궁 — 지금의 관계가 ${p7.house === 7 || p7.house === 1 ? '이미 운명의 자리 안에 있습니다. 관계의 이름을 정할 때가 온 건지 스스로에게 물어보세요.' : '아직 서로를 알아 가는 단계예요. 서두르지 말고 6개월 뒤의 마음이 같은지 확인하면 됩니다.'}`,
    ]},
    { title: '8. 먼저 다가가는 법', paras: [
      `${love.summary}`,
      `대화는 상대의 관심사에서 시작하세요. ${BODY_KO[l7]}의 ${p7.nature}을 살리면, 당신은 말보다 "다정한 눈빛과 한 번 더 묻는 질문"으로 마음을 열 수 있습니다. 첫 약속은 가벼운 ${['차 한 잔', '산책', '전시회', '시장 구경', '영화', '되기 쉬운 카페 방문'][(ven.p.sign + moon.p.sign) % 6]}(으)로 짧게 잡고, 다음 약속의 명분을 남겨 두세요.`,
    ]},
    { title: '9. 열두 달 인연 캘린더', paras: monthScores(chart, new Date().getFullYear()).map((m) => `${m.month}월 (${m.score}점): ${m.reasons.length ? m.reasons.join(', ') : '무난한 달 — 작은 만남을 이어 가기 좋아요.'}`) },
    { title: '10. 한 번 더 기억할 것', paras: [
      `지금의 당신은 ${chart.ascendant.signKo} 락나에 ${BODY_KO[BODY_BY_NUMBER[chart.tanusesh.planet]]} 탄누셋 — 겉으로는 ${SIGN_FLAVOR[chart.ascendant.sign]}을 보여 주지만, 속에서는 ${PLANET_NATURE[BODY_BY_NUMBER[chart.tanusesh.planet]].nature}이 사람을 고르게 합니다. 그 목소리를 믿으세요.`,
      `운명의 인연은 "완벽한 사람"이 아니라 "당신의 결점까지 함께 걷겠다고 말해 주는 사람"입니다. 조건을 하나 내려놓을 때 문이 더 넓게 열립니다.`,
    ]},
    { title: '11. 마지막 한 줄', paras: [
      `📍 보고서 요약: 인연의 별 ${BODY_KO[l7]} · 마음의 별 ${BODY_KO.moon} · 사랑의 별 금성(${ven.signKo}) · 만남의 자리 ${p9.houseKo} 궁. 좋은 달은 ${monthScores(chart, new Date().getFullYear()).sort((a, b) => b.score - a.score).slice(0, 3).map((m) => `${m.month}월`).join('·')}.`,
      `"${['좋은 인연은 기다리는 것이 아니라, 내가 나다워지는 자리에서 만난다.', '설렘은 사람을 만나고, 마음은 시간이 확인한다.', '당신의 별은 이미 길을 알고 있으니, 조급하지 않아도 됩니다.'][chart.ascendant.sign % 3]}"`,
    ]},
  ];
  return { id: 'match', title: '나와 맞는 인연 찾기', pages };
}

function buildWealth(chart) {
  const year = new Date().getFullYear();
  const months = monthScores(chart, year);
  const w = wealthReading(chart);
  const l2 = lordOfHouse(chart, 2), l11 = lordOfHouse(chart, 11);
  const p2 = placement(chart, l2), p11 = placement(chart, l11);
  const sorted = [...months].sort((a, b) => b.score - a.score);
  const best = sorted.slice(0, 3).map((m) => m.month);
  const worst = sorted.slice(-3).map((m) => m.month);
  const pages = [
    { title: '1. 재물궁의 지배성 — 돈의 그릇', paras: w.paras },
    { title: '2. 12개월 재물 점수 한눈에', paras: [months.map((m) => `${m.month}월 ${m.score}점`).join(' · ')], chart: { months } },
    { title: '3. 들어오는 달 — 벌고 키우는 시기', paras: [
      `${best.join('·')}월은 재물의 문이 가장 넓게 열리는 달이에요. 이 달에는 ${p2.p.score >= 60 ? '협상을 걸거나, 새 수입원을 시작하거나, 연봉·단가를 올려 달라고 말하기 좋습니다.' : '작은 부수입이라도 손에 쥐어 보는 경험이 다음 달을 부릅니다.'}`,
      `특히 ${best[0]}월은 달이 재물궁과 삼각을 이루는 흐름이 겹칩니다. 이달에 들어온 제안은 하루 안에 답하지 말고, 다음 날 아침에 판단하세요.`,
    ]},
    { title: '4. 새는 달 — 지출과 손실을 막아라', paras: [
      `${worst.join('·')}월은 돈이 새기 쉬운 달이에요. 이 달에는 충동구매·고가 구독·보증·대출을 모두 피하고, 현금을 넉넉히 남겨 두세요. ${p11.p.dig.includes('nich') ? '특히 11궁 지배성이 몰락 자리에 있어 동업·공동투자 제안에 약점이 있습니다.' : '11궁 지배성이 괜찮은 자리라 사람으로 인한 수입은 있지만, 그 사람 때문에 지출이 생기지 않게 선을 그으세요.'}`,
      `새는 달의 대표 신호: ${['주말 지출이 평일의 3배', '누군가의 부탁으로 생긴 지출', '구독 갱신 알림', '큰 명절·선물 시즌', '기분 전환 쇼핑', '수리·병원비 같은 갑작스러운 지출'][(p2.p.sign + worst[0]) % 6]} — 이번 달엔 미리 별도 계좌에 금액을 정해 두세요.`,
    ]},
    { title: '5. 수입 전략 3가지', paras: [
      `전략 ① ${HOUSE_SHORT[p2.house - 1]}을 값으로 바꾸세요. ${p2.houseKo} 궁이 가리키는 ${HOUSE_TOPIC[p2.house - 1]}을(를) 돈으로 환전하는 일이 당신의 가장 쉬운 돈벌이예요.`,
      `전략 ② ${p11.p.score >= 60 ? '사람·평판을 관리하세요. 소개와 추천에서 매출이 옵니다. 한 달에 한 명에게라도 "요즘 뭐 해?"라고 물어보세요.' : '작은 거래를 자주 하세요. 한 번의 큰 수입보다 작은 반복 수입이 당신에게 쌓입니다.'}`,
      `전략 ③ ${w.score >= 70 ? '쌓이는 돈을 일으키세요. 수입의 20%는 자동이체, 10%는 공부·건강처럼 나를 키우는 곳에 쓰세요.' : '먼저 지출을 통제하세요. 통장 3개(쓰는 돈·모으는 돈·비상금)로 나누면 재물운이 훨씬 안정됩니다.'}`,
    ]},
    { title: '6. 마무리 — 재물의 한 줄', paras: [
      `재물점 ${w.score}점. 좋은 달은 ${best.join('·')}월, 조심할 달은 ${worst.join('·')}월입니다. "${w.score >= 70 ? '돈은 내 편이다. 다만 크게 쓰기 전에 하루만 생각하자.' : '돈은 적게 벌고 적게 새는 쪽이 이긴다. 작은 누수를 막는 사람이 결국 웃는다.'}"`,
    ]},
  ];
  return { id: 'wealth', title: `올해의 재물 흐름 12개월 (${year})`, pages };
}

function buildCareer(chart) {
  const c = careerReading(chart);
  const l10 = lordOfHouse(chart, 10), l6 = lordOfHouse(chart, 6);
  const p10 = placement(chart, l10), p6 = placement(chart, l6);
  const sun = placement(chart, 'sun'), sat = placement(chart, 'saturn'), mar = placement(chart, 'mars');
  const months = monthScores(chart, new Date().getFullYear());
  const sorted = [...months].sort((a, b) => b.score - a.score);
  const goodM = sorted.slice(0, 3).map((m) => m.month), badM = sorted.slice(-2).map((m) => m.month);
  const run = dayun(chart, chart.gender || 'M');
  const pages = [
    { title: '1. 맞는 일의 결 — 10궁 지배성', paras: c.paras },
    { title: '2. 직무 키워드', paras: [
      `당신의 일하는 방식: ${SIGN_FLAVOR[p10.p.sign]} — ${PLANET_NATURE[l10].nature}이 일의 중심에 있습니다.`,
      `잘 맞는 직무 5가지: ${['기획·전략', '영업·협상', '개발·기술', '교육·강의·콘텐츠', '의료·케어·상담', '디자인·브랜딩', '금융·회계·분석', '무역·유통·물류', '미디어·마케팅', '조직 관리·인사'][(p10.p.sign + chart.ascendant.sign) % 10]} 계열이 첫 손에 꼽히고, ${['분석·리서치', '콘텐츠 제작', '고객 응대', '현장 운영', '투자·자산관리', '법무·행정', '품질·공정 관리'][(p6.p.sign + chart.bodies.moon.sign) % 7]}도 조연으로 힘을 받습니다.`,
      `수성·화성 흐름: 수성은 ${placement(chart, 'mercury').signKo} ${placement(chart, 'mercury').houseKo} 궁, 화성은 ${mar.signKo} ${mar.houseKo} 궁. ${mar.p.score >= 65 ? '결정을 미루지 않고 밀어붙일 수 있는 일이 당신에게 유리합니다.' : '깊이 파고드는 전문 영역에서 오래 갑니다.'}`,
    ]},
    { title: '3. 조직 vs 독립', paras: [
      `10궁 지배성 ${BODY_KO[l10]}은 ${p10.houseKo} 궁 — ${p10.house >= 9 || p10.house === 10 || p10.house === 11 ? '조직의 이름보다 당신의 이름이 먼저 알려지는 사주예요. 5~7년 조직을 거쳐 독립하면 성공률이 높습니다. 지금 당장 뛰어나가기보다, 조직에서 "나를 브랜딩"하는 것이 정답입니다.' : '조직의 체계 안에서 힘을 내는 사주예요. 독립보다는 큰 조직의 핵심 자리에서 권한을 갖는 쪽이 안정적으로 명예를 줍니다.'}`,
      `토성은 ${sat.signKo} ${sat.houseKo} 궁 — ${sat.p.score >= 65 ? '30대 후반~40대에 지금까지 쌓아 온 것이 한꺼번에 인정받는 흐름입니다. 오래 버틴 사람이 결국 이깁니다.' : '토성이 약한 자리라 같은 자리에서 오래 버티면 지쳐요. 3~4년마다 역할을 살짝 바꿔 주세요.'}`,
    ]},
    { title: '4. 승진과 인정의 물때', paras: [
      `오늘의 탁사자르로 보면, 올해 승진운은 ${taksaTransitYear(chart.weekday.planet, Math.max(1, chart.age + 1)).places['เดช'] === 1 ? '강한 해' : '보통 이상'} — ${BODY_KO[BODY_BY_NUMBER[taksaTransitYear(chart.weekday.planet, Math.max(1, chart.age + 1)).planet]]}이 올해를 이끌며, ${Math.max(1, chart.age + 1)}세에는 ${taksaPlace(chart.weekday.planet, taksaTransitYear(chart.weekday.planet, Math.max(1, chart.age + 1)).planet)}번째 자리에 들어요.`,
      `올해 좋은 달: ${goodM.join('·')}월 — 발표·면접·보고·상담을 이 달에 몰아 넣으세요. 조심할 달: ${badM.join('·')}월 — 이사·이직·계약은 가능하면 다음 달로.`,
      `승진의 신호: ${p10.p.score >= 65 ? '올해 안에 "나를 뽑은 사람"이 생깁니다. 윗사람과의 1:1 대화에서 당신의 성과를 숫자로 말하세요.' : '승진보다 수평 이동이 더 이득인 해예요. 다음 자리의 사람들이 어떤 실력을 갖고 있는지 먼저 살펴보세요.'}`,
    ]},
    { title: '5. 이직 타이밍', paras: [
      `이직은 "연봉"보다 "${HOUSE_SHORT[p10.house - 1]}의 결이 바뀌는 시기"가 중요합니다. 지금의 10궁 지배성 ${BODY_KO[l10]}이 ${p10.signKo}에서 ${run.current.signKo} 대운으로 흐르는 지금이면, ${run.current.power >= 60 ? '새 자리의 문이 열려 있습니다. 2~3곳에 동시에 지원하고, 조건이 맞는 곳 하나만 결정하세요.' : '내실을 다지는 시기예요. 지금 회사에서 한 개의 프로젝트를 완수한 뒤에 옮기면 협상력이 크게 올라갑니다.'}`,
      `면접·지원 길일: ${goodM.join('·')}월의 화요일·목요일, 시간은 오전 10~12시. 피할 날: ${badM.join('·')}월의 토요일·수요일 밤.`,
    ]},
    { title: '6. 상사·동료 운', paras: [
      `6궁(노동궁) 주인 ${BODY_KO[l6]}은 ${p6.signKo} ${p6.houseKo} 궁 — ${p6.p.score >= 65 ? '일터에 좋은 동료와 유능한 상사를 만납니다. 당신의 발전을 밀어주는 사람이 곁에 있습니다.' : '직장에서 시키는 일만 하다 지칠 수 있어요. 내가 배울 것을 정하고, 동료에게 하나를 부탁하는 연습이 좋습니다.'}`,
      `${sun.signKo} ${sun.houseKo} 궁의 태양 — 상사와의 관계에서는 ${sun.p.score >= 65 ? '존경할 수 있는 상사를 만나 커리어가 자랍니다.' : '권위를 두려워하지 말고 솔직하게 말하세요. 당신이 생각보다 더 존중받을 자리입니다.'}`,
    ]},
    { title: '7. 명예와 평판', paras: [
      `명예는 "${HOUSE_TOPIC[p10.house - 1]}"에서 쌓입니다. 밖에서 보이는 당신의 이름은 ${SIGN_FLAVOR[p10.p.sign]}으로 비칩니다.`,
      `온라인·SNS·지인 사이의 평판이 곧 기회가 되는 시기예요. ${p10.house === 10 || p10.house === 9 ? '작품·글·발표물처럼 남는 결과물을 공개하세요.' : '하는 일을 사람들에게 정확하게 말하는 것만으로 신뢰가 쌓입니다.'}`,
    ]},
    { title: '8. 3년 로드맵', paras: [
      `1년 차(${new Date().getFullYear()}): ${goodM.join('·')}월에 밀어붙이고 ${badM.join('·')}월에 정비 — "하나의 결과물"을 완성하는 해.`,
      `2년 차: ${run.current.signKo} 대운의 ${run.current.title} — 지금 대운의 주제를 하나 골라 집중하세요. ${run.current.advice}`,
      `3년 차: ${p10.p.score >= 65 ? '승진·이직·확장 중 한 가지가 결정되는 해입니다. 그 전에 자격·포트폴리오를 준비하세요.' : '역할을 바꾸거나 전문 분야를 좁히는 해. 좁혀야 깊어집니다.'}`,
    ]},
    { title: '9. 마무리 — 일의 한 줄', paras: [
      `일 점수 ${c.score}점. ${c.summary} "${p10.p.score >= 65 ? '당신은 앞에 서야 빛나는 사람이다. 겸손은 뒤에 두고, 먼저 손을 들어라.' : '당신은 깊이 파야 이기는 사람이다. 남과 비교하지 말고, 한 우물에서 이름을 새기자.'}"`,
    ]},
  ];
  return { id: 'career', title: '일과 명예·이직 물때', pages };
}

function buildDayun(chart, gender) {
  const run = dayun(chart, gender || chart.gender || 'M');
  const pages = [];
  pages.push({ title: '여든 해 시간표 — 다이한의 방향', paras: [
    run.summary,
    `대운은 락나(${chart.ascendant.signKo})에서 시작해 ${run.forward ? '다음 별자리로' : '이전 별자리로'} 한 칸씩 옮겨 갑니다. 한 칸이 10년 — 각 대운의 별이 그 십 년의 주제와 기회의 색깔을 정합니다.`,
    run.nowText,
  ], chart: { dayun: run } });
  for (const d of run.periods) {
    pages.push({
      title: `${d.index}. ${d.ageRange} · ${d.signKo} — ${d.title} (${d.power}점)`,
      paras: [
        d.text,
        `이 대운을 이끄는 별: ${d.lordKo} — ${d.lordHouseKo} 궁, ${d.lordDignity}. ${d.advice}`,
        `지금의 나이(${chart.age}세)가 이 구간에 ${chart.age + 1 >= d.startAge && chart.age + 1 <= d.endAge ? '들어 있습니다. 지금이 바로 이 대운의 주인공입니다.' : '아직 들어가기 전입니다. 미리 준비해 두면 좋아요.'}`,
        `기회의 결: ${SIGN_FLAVOR[d.sign]}. ${PLANET_NATURE[d.lord].gift}`,
      ],
    });
  }
  pages.push({ title: '인생의 세 번 터닝포인트', paras: [
    `가장 힘센 대운: ${[...run.periods].sort((a, b) => b.power - a.power)[0].index}번째(${[...run.periods].sort((a, b) => b.power - a.power)[0].ageRange}, ${[...run.periods].sort((a, b) => b.power - a.power)[0].signKo}, ${[...run.periods].sort((a, b) => b.power - a.power)[0].power}점) — 이 십 년에 큰 결정을 하세요.`,
    `가장 조심할 대운: ${[...run.periods].sort((a, b) => a.power - b.power)[0].index}번째(${[...run.periods].sort((a, b) => a.power - b.power)[0].ageRange}, ${[...run.periods].sort((a, b) => a.power - b.power)[0].signKo}, ${[...run.periods].sort((a, b) => a.power - b.power)[0].power}점) — 정비와 건강에 집중하세요.`,
    `대운이 바뀌는 해는 인생의 계절이 바뀌는 때입니다. 변화가 두렵더라도, 새 계절에 어울리는 옷을 갈아입어야 합니다.`,
  ] });
  return { id: 'dayun', title: '인생 대운 80년 시간표', pages };
}

function buildReunion(chart, ctx) {
  const compat = ctx && ctx.compat;
  const A = compat ? compat.ashtakoota : null;
  const att = compat ? compat.attraction : null;
  const wheel = compat ? compat.wheel : null;
  const picks = compat && compat.picks ? compat.picks.top : [];
  let chance;
  if (A) {
    chance = Math.round(Math.max(8, Math.min(96, A.total * 1.9 + (att ? (att.overall - 50) * 0.5 : 0) + (wheel && wheel.harmony === 2 ? 8 : wheel && wheel.harmony === 0 ? -8 : 0))));
  } else {
    chance = Math.round(Math.max(20, Math.min(88, 42 + (chart.bodies.venus.score - 50) * 0.5 + (chart.bodies.moon.score - 50) * 0.4)));
  }
  const verdict = chance >= 70 ? '높음 — 먼저 움직이는 쪽이 이깁니다' : chance >= 50 ? '중간 — 때와 방식이 중요합니다' : chance >= 30 ? '낮음 — 놓아줄 때를 재보세요' : '매우 낮음 — 새로운 계절을 준비하세요';
  const days = picks.length ? picks.map((d) => `${d.month}/${d.day}(${d.dowKo}) ${d.score}점`).join(' · ') : '달이 금성과 삼각을 이루는 주말';
  const ven = placement(chart, 'venus'), moon = placement(chart, 'moon');
  const run = dayun(chart, chart.gender || 'M');
  const pages = [
    { title: '1. 재회 가능성 판정', paras: [
      `재회 가능성은 ${chance}점 — "${verdict}"입니다. ${A ? `아슈타쿠타 ${A.total}점(36점 만점), 요일 바퀴 ${wheel.harmony === 2 ? '양방향 길함' : wheel.harmony === 1 ? '한쪽 길함' : '양방향 그늘'}, 끌림·부딪힘 종합 ${att.overall}점을 합쳐 계산했어요.` : '내 차트의 금성·달 배치로 계산한 재회 지수입니다.'}`,
      `${chance >= 50 ? '이 관계는 아직 끝이 아니라 "쉼표"일 가능성이 큽니다. 다만 먼저 연락하는 쪽과 시기에 따라 결과가 크게 달라져요.' : '관계의 문이 닫힌 것은 아니지만, 지금은 억지로 열면 문이 더 세게 닫힙니다. 기다리는 동안 나를 세우는 것이 가장 좋은 전략입니다.'}`,
    ]},
    { title: '2. 상대의 지금 마음', paras: [
      `당신의 달은 ${moon.signKo} ${moon.houseKo} 궁, 금성은 ${ven.signKo} ${ven.houseKo} 궁이에요. ${moon.gift}`,
      `${A ? `상대의 달은 ${A.moonB.nakKo} 낙샤트라(${SIGN_KO[A.moonB.sign]})에 있어요. 이 별은 감정의 파도가 ${A.moonB.sign % 2 === 0 ? '빠르게 오르내리는 쪽' : '천천히 깊어지는 쪽'}이라, 지금의 "연락이 없다"를 최종 마음으로 받아들이기엔 이릅니다.` : '상대의 마음은 그 사람의 달 별자리가 정합니다. 감정의 파도가 지나가는 시간이 필요합니다.'}`,
      `지금 상대는 ${['자존심 때문에 먼저 연락하지 못하고 있을 가능성', '혼자 정리하는 시간이 필요한 상태', '당신이 연락하면 바로 답하고 싶지만 타이밍을 재는 중', '다른 일로 머리가 복잡한 시기'][chance % 4]}이 가장 큽니다. 문자의 "길이"보다 "속도"를 보세요. 늦게라도 길게 답하면 마음이 남아 있는 겁니다.`,
    ]},
    { title: '3. 연락이 오는 시기 / 창이 열리는 때', paras: [
      `${run.nowText}`,
      `${A && compat ? `두 사람의 요일 바퀴로 보면 ${wheel.summary}` : '두 사람의 요일 관계가 연락의 문을 여는 열쇠입니다.'}`,
      `앞으로 30일 중 연락·화해에 좋은 날: ${days}. 이 날의 오후에서 저녁 사이, 짧고 구체적인 안부가 좋아요.`,
    ]},
    { title: '4. 먼저 연락한다면 — 첫 한마디', paras: [
      `첫 연락은 "${chance >= 50 ? '그때 함께 좋았던 작은 것 하나' : '상대의 근황을 묻는 가벼운 질문'}"으로 시작하세요. 절대 "왜 연락 안 해?"로 시작하지 마세요.`,
      `예시: "${chance >= 50 ? '어제 그 카페 지나갔는데 네가 좋아하던 라떼가 생각나서. 잘 지내?' : '오랜만에. 잘 지내는지 궁금해서 한 줄 남겨. 답장 부담 없어.'}" — 질문은 하나만, 길이는 두 줄 이내로.`,
      `답장의 온도를 보세요: 바로 답하고 대화를 이어 가면 창이 열린 것, 하루 뒤 짧게 답하면 아직 정리 중, 읽지 않으면 지금은 보내지 않는 게 좋아요.`,
    ]},
    { title: '5. 만나면 어디서 — 다시 만날 장소', paras: [
      `첫 재회 장소는 ${['조용한 카페의 창가', '산책하기 좋은 강변·공원', '두 사람이 처음 만났던 곳 근처', '밝고 사람이 적은 낮 시간의 작은 식당'][chance % 4]}. 밤 늦은 시간·술자리는 피하세요.`,
      `만나서는 ${A && compat && compat.ashtakoota.grade.key === 'good' || (A && A.total >= 22) ? '서로의 달이 잘 맞는 배열이니 2시간 이상 대화가 이어질 수 있어요. 감정보다 근황 이야기부터.' : '다시 다툴 화제(과거의 잘못·돈·약속)는 먼저 꺼내지 말고, 지금의 서로를 새로 알겠다는 태도를 보여 주세요.'}`,
    ]},
    { title: '6. 다시 깨질 수 있는 이유', paras: [
      `${A ? A.items.find((i) => i.score === 0 || i.score <= 1)?.text || '서로의 다른 리듬을 다시 한 번 확인하세요.' : '지난번에 다툰 원인이 그대로 남아 있으면 같은 장면이 반복됩니다.'}`,
      `${wheel ? `요일 바퀴의 그늘 자리: ${wheel.aToB.kind === 'caution' ? wheel.aToB.text : wheel.bToA.text}` : '연락의 빈도와 방식에 대한 약속을 정해 두세요.'}`,
      `재회 후 3개월이 고비입니다. 그때 다시 "나만 참는 건가"라는 생각이 들지 않도록, 관계의 규칙 3가지를 말로 정해 두세요.`,
    ]},
    { title: '7. 놓아줄 기한', paras: [
      `${chance >= 70 ? '가능성이 높은 편이라면, 결론을 내리기까지의 기한은 3개월이 적당해요. 3개월 동안 성실하게 한 번 더 기회를 주고, 그 안에 답이 없으면 마음을 정리하세요.' : chance >= 40 ? '6개월을 기한으로 잡으세요. 그 사이 상대가 먼저 움직이는 신호가 없다면, 당신의 다음 계절을 준비하는 게 좋습니다.' : '90일을 기한으로 잡고, 그동안의 당신의 인생을 먼저 정리하세요. 기한이 지나면 미련 대신 감사로 보내 주세요.'}`,
      `기한을 정할 때 규칙: 상대의 연락을 세는 데 하루 10분 이상 쓰지 않기. 그 시간을 당신의 일·건강·친구에게 쓰세요.`,
    ]},
    { title: '8. 30·60·90일 재회 작전', paras: [
      `0~30일: 아무것도 보내지 말고, 내 컨디션과 외모를 정비하세요. 이 시기의 침묵이 당신의 가치를 높입니다. 좋은 날(${days.split(' · ').slice(0, 2).join(', ')})에 SNS에 밝은 근황 한 컷만 올려 보세요.`,
      `31~60일: 가벼운 안부 한 줄. 답이 오면 2~3번의 짧은 대화로 온도를 올리고, 먼저 만나자고 하지 말고 상대가 그 말을 꺼내게 하세요.`,
      `61~90일: 만남. 이 만남에서 "다시 시작해 보자"고 하지 말고, 다음 약속의 이유 하나만 남기세요. 재회는 감정으로 시작하고, 관계는 규칙으로 이어집니다.`,
    ]},
  ];
  return { id: 'reunion', title: '다시 만날 수 있을까? 재회 리포트', pages, verdict, chance };
}

/** 리포트 전문 생성. ctx: { chart, gender, compat? } */
export function buildReport(id, ctx) {
  const chart = ctx.chart;
  if (id === 'match') return buildMatch(chart);
  if (id === 'wealth') return buildWealth(chart);
  if (id === 'career') return buildCareer(chart);
  if (id === 'dayun') return buildDayun(chart, ctx.gender);
  if (id === 'reunion') return buildReunion(chart, ctx);
  throw new Error('unknown report ' + id);
}
