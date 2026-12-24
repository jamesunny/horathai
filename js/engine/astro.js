// 호라타이 · 수리야얏(สุริยยาตร์) 계산 엔진
// 고전 태국 점성술 공식 구현. 수리야얏/마낫 행성 위치·상승점(ลัคนา)·탄누락·탄누셋·탁사·요일 경계.
// 계산 공식 참고: Apache-2.0 오픈소스 `suriyayatra` (Lucifer-911GT) 를 바탕으로 우리 앱용으로 이식·확장.
// 모든 황경은 황도 0°(메사) 기준 호분(arcminute, 0–21599) 정수.

export const FULL = 21600;
export const SIGN = 1800;
export const MINUTES_PER_DAY = 1440;
/** 방콕 지방평균시(UTC+06:42). 수리야얏 표의 기준 시계. */
export const LMT_OFFSET_MINUTES = 6 * 60 + 42;

export const mod = (a, n) => ((a % n) + n) % n;

// ── 율리우스일 ────────────────────────────────────────────────────────────────
const MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

export function isValidYmd(y, m, d) {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
  if (m < 1 || m > 12 || d < 1) return false;
  return d <= (m === 2 && leap(y) ? 29 : MDAYS[m - 1]);
}

/** 양력 달력 날짜 → 율리우스일 번호. */
export function toJdn(y, m, d) {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

export function fromJdn(jdn) {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    year: 100 * b + d - 4800 + Math.floor(m / 10),
    month: m + 3 - 12 * Math.floor(m / 10),
    day: e - Math.floor((153 * m + 2) / 5) + 1,
  };
}

// ── 시간대 변환 (IANA 시간대, 역사적 DST 포함) ────────────────────────────────
const _dtfCache = new Map();
function tzOffsetMs(utcMs, tz) {
  let dtf = _dtfCache.get(tz);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    _dtfCache.set(tz, dtf);
  }
  const map = {};
  for (const p of dtf.formatToParts(new Date(utcMs))) map[p.type] = p.value;
  const hh = map.hour === '24' ? 0 : +map.hour;
  const asUTC = Date.UTC(+map.year, +map.month - 1, +map.day, hh, +map.minute, +map.second);
  return asUTC - Math.floor(utcMs / 1000) * 1000;
}

/** 현지 벽시계 시각(연월일시분, IANA tz) → UTC 밀리초. */
export function localToUtcMs(y, m, d, h, mi, tz) {
  const guess = Date.UTC(y, m - 1, d, h, mi, 0);
  const off1 = tzOffsetMs(guess, tz);
  let utc = guess - off1;
  const off2 = tzOffsetMs(utc, tz);
  if (off2 !== off1) utc = guess - off2;
  return utc;
}

/** UTC 밀리초 → 방콕 지방평균시(UTC+06:42) 수리야얏 시계의 Moment {jdn, minute}. */
export function momentFromUtcMs(ms) {
  const t = Math.floor(ms / 60000) + LMT_OFFSET_MINUTES;
  const day = Math.floor(t / MINUTES_PER_DAY);
  return { jdn: day + 2440588, minute: t - day * MINUTES_PER_DAY };
}

function normMinute(jdn, minute) {
  if (minute === MINUTES_PER_DAY) return { jdn, minute };
  const dd = Math.floor(minute / MINUTES_PER_DAY);
  return { jdn: jdn + dd, minute: minute - dd * MINUTES_PER_DAY };
}

/** 현지 시간대 기준 달력 날짜/시각을 방콕 LMT Moment 로. */
export function momentFromLocal(y, m, d, h, mi, tz) {
  return momentFromUtcMs(localToUtcMs(y, m, d, h, mi, tz));
}

// ── 수리야얏 기수 ─────────────────────────────────────────────────────────────
export const KAMMACAPHON_PER_YEAR = 292207;
export const KAMMACAPHON_PER_DAY = 800;
export const EPOCH_OFFSET = 373;
/** หรคุณ 0 = JDN 1954167 (638 CE). */
export const HORAKHUN_JDN = 1954167;

export function totalKammacaphon(m) {
  const h = m.jdn - HORAKHUN_JDN;
  return KAMMACAPHON_PER_DAY * (h - 1) - EPOCH_OFFSET + Math.floor((m.minute * KAMMACAPHON_PER_DAY) / MINUTES_PER_DAY);
}

/** 평균 태양(มัธยมอาทิตย์) 호분. */
export function meanSunRaw(K) {
  const k = mod(K, KAMMACAPHON_PER_YEAR);
  const sign = Math.floor(k / 24350);
  const r = k - sign * 24350;
  const deg = Math.floor(r / 811);
  return (sign * 30 + deg) * 60 + Math.floor((r - deg * 811) / 14) - 3;
}

function fold(x) {
  const a = mod(x, FULL);
  const q = Math.floor(a / 5400);
  return { arc: [a, 10800 - a, a - 10800, FULL - a][q], subtract: a < 10800 };
}

export const SUN_EQUATION = Object.freeze([0, 35, 67, 94, 116, 129, 134]);
export const MOON_EQUATION = Object.freeze([0, 77, 148, 209, 256, 286, 296]);

function equation(arc, table) {
  const i = Math.floor(arc / 900);
  if (i >= 6) return table[6];
  return table[i] + Math.floor(((arc - i * 900) * (table[i + 1] - table[i])) / 900);
}

export function sunLongitude(m) {
  const mean = meanSunRaw(totalKammacaphon(m));
  const { arc, subtract } = fold(mean - 4800); // 원지 80°
  const e = equation(arc, SUN_EQUATION);
  return mod(subtract ? mean - e : mean + e, FULL);
}

export function moonLongitude(m) {
  const h = m.jdn - HORAKHUN_JDN - 1;
  const n = mod(h * 703 + 650 + Math.floor((m.minute * 703) / MINUTES_PER_DAY), 20760);
  const tithi = Math.floor(n / 692);
  const avoman = n - tithi * 692;
  const mean = tithi * 720 + avoman + Math.floor(avoman / 25) - 40 + meanSunRaw(totalKammacaphon(m));
  const u = mod(h - 621, 3232);
  const apogee = Math.floor(((u * MINUTES_PER_DAY + m.minute) * FULL) / (3232 * MINUTES_PER_DAY)) + 2;
  const { arc, subtract } = fold(mean - apogee);
  const e = equation(arc, MOON_EQUATION);
  return mod(subtract ? mean - e : mean + e, FULL);
}

export function solarAccumulation(K) {
  return (Math.floor(K / KAMMACAPHON_PER_YEAR) - 610) * FULL + meanSunRaw(K) - 23;
}

export function rahuLongitude(m) {
  const S = solarAccumulation(totalKammacaphon(m));
  return mod(15150 - Math.floor(S / 20) - Math.floor(S / 265), FULL);
}

export function ketuLongitude(m) {
  const c = mod(m.jdn - HORAKHUN_JDN - 1 - 344, 679);
  return mod(FULL - Math.floor(((c * MINUTES_PER_DAY + m.minute) * FULL) / (679 * MINUTES_PER_DAY)), FULL);
}

export const PLANET_SHADOW = Object.freeze([0, 244, 427, 488]);
function shadow(arc) {
  const i = Math.floor(arc / 1800);
  if (i >= 3) return PLANET_SHADOW[3];
  return PLANET_SHADOW[i] + ((arc - i * 1800) * (PLANET_SHADOW[i + 1] - PLANET_SHADOW[i])) / 1800;
}
function quadrant(x) {
  const a = mod(x, FULL);
  const q = Math.floor(a / 5400);
  return {
    arc: [a, 10800 - a, a - 10800, FULL - a][q],
    dir: q < 2 ? -1 : 1,
    coDir: q === 0 || q === 3 ? 1 : -1,
  };
}
function twoCorrections(base, anchor, divisor, against, secondDivisor) {
  const p = quadrant(base - anchor);
  const num1 = Math.floor(shadow(p.arc) * 60);
  const co1 = Math.floor(shadow(5400 - p.arc) + 0.5);
  const d1 = divisor + Math.floor(co1 / 2) * p.coDir;
  const first = base + Math.floor((num1 * 60) / d1) * p.dir;

  const s = quadrant(mod(first, FULL) - against);
  const num2 = Math.floor(shadow(s.arc) * 60);
  const co2 = Math.floor(shadow(5400 - s.arc) + 0.5);
  const d2 = Math.floor(Math.floor(num2 / 60 + 0.5) / 3) + secondDivisor(d1) + co2 * s.coDir;
  return mod(first + Math.floor((num2 * 60) / d2) * s.dir, FULL);
}

const OUTER = {
  mars: { mean: (S) => Math.floor(S / 2) + Math.floor((S * 16) / 505) + 5420, apogee: 7620, divisor: 2700, second: (d) => Math.floor((d * 4) / 15) },
  jupiter: { mean: (S) => Math.floor(S / 12) + Math.floor(S / 1032) + 14297, apogee: 10320, divisor: 5520, second: (d) => Math.floor((d * 3) / 7) },
  saturn: { mean: (S) => Math.floor(S / 30) + Math.floor((S * 6) / 10000) + 11944, apogee: 14820, divisor: 3780, second: (d) => Math.floor((d * 7) / 6) },
  uranus: { mean: (S) => Math.floor(S / 84) + Math.floor(S / 7224) + 16277, apogee: 7440, divisor: 38640, second: (d) => Math.floor((d * 3) / 7) },
};
const INNER = {
  mercury: { mean: (S) => Math.floor((S * 7) / 46) + S * 4 + 10642, apogee: 13200, divisor: 6000, second: 21 * 60 },
  venus: { mean: (S) => Math.floor((S * 5) / 3) - Math.floor((S * 10) / 243) + 10944, apogee: 4800, divisor: 19200, second: 11 * 60 },
};
const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

export function planetLongitude(name, m) {
  const K = totalKammacaphon(m);
  const S = solarAccumulation(K);
  const ravi = mod(meanSunRaw(K) - 23, FULL);
  if (hasOwn(INNER, name)) {
    const p = INNER[name];
    return twoCorrections(ravi, p.apogee, p.divisor, mod(p.mean(S), FULL), () => p.second);
  }
  const p = OUTER[name];
  return twoCorrections(mod(p.mean(S), FULL), p.apogee, p.divisor, ravi, p.second);
}

export const BODIES = Object.freeze(['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu', 'uranus']);
export const BODY_NUMBER = Object.freeze({ sun: 1, moon: 2, mars: 3, mercury: 4, jupiter: 5, venus: 6, saturn: 7, rahu: 8, ketu: 9, uranus: 0 });
export const BODY_BY_NUMBER = Object.freeze({ 0: 'uranus', 1: 'sun', 2: 'moon', 3: 'mars', 4: 'mercury', 5: 'jupiter', 6: 'venus', 7: 'saturn', 8: 'rahu', 9: 'ketu' });

export const SIGN_KO = Object.freeze(['양자리', '황소자리', '쌍둥이자리', '게자리', '사자자리', '처녀자리', '천칭자리', '전갈자리', '사수자리', '염소자리', '물병자리', '물고기자리']);
export const SIGN_GLYPH = Object.freeze(['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓']);
export const SIGN_TH = Object.freeze(['เมษ', 'พฤษภ', 'มิถุน', 'กรกฎ', 'สิงห์', 'กันย์', 'ตุลย์', 'พิจิก', 'ธนู', 'มกร', 'กุมภ์', 'มีน']);

export const BODY_KO = Object.freeze({
  sun: '태양', moon: '달', mars: '화성', mercury: '수성', jupiter: '목성',
  venus: '금성', saturn: '토성', rahu: '라후', ketu: '케투', uranus: '므릿따유',
});
export const BODY_KO_SUB = Object.freeze({
  sun: '일요일·권위의 별', moon: '월요일·마음의 별', mars: '화요일·돌파의 별', mercury: '수요일·지혜의 별',
  jupiter: '목요일·복덕의 별', venus: '금요일·사랑의 별', saturn: '토요일·수행의 별',
  rahu: '수요일 밤·라후', ketu: '케투·해방의 별', uranus: '0번·므릿따유',
});
export const BODY_GLYPH = Object.freeze({ sun: '☉', moon: '☽', mars: '♂', mercury: '☿', jupiter: '♃', venus: '♀', saturn: '♄', rahu: '☊', ketu: '☋', uranus: '♅' });

export function longitude(body, m) {
  switch (body) {
    case 'sun': return sunLongitude(m);
    case 'moon': return moonLongitude(m);
    case 'rahu': return rahuLongitude(m);
    case 'ketu': return ketuLongitude(m);
    default: return planetLongitude(body, m);
  }
}

export function position(arcminutes) {
  const l = mod(Math.floor(arcminutes), FULL);
  const sign = Math.floor(l / SIGN);
  const inSign = l - sign * SIGN;
  return { longitude: l, sign, degree: Math.floor(inSign / 60), minute: inSign % 60 };
}

// ── 상승점(ลัคนา) · 현지 일출 ────────────────────────────────────────────────
export const MAHANATI_MINUTES = 24;
/** อันโตนาทีสามัญ: 양자리 5, 황소 4, 쌍둥이 3, 게 5, 사자 6, 처녀 7, 천칭 7, 전갈 6, 사수 5, 염소 3, 물병 4, 물고기 5 มหานาที. */
export const RISING_SAMANYA = Object.freeze([5, 4, 3, 5, 6, 7, 7, 6, 5, 3, 4, 5].map((n) => n * MAHANATI_MINUTES));

export function ascendantFromSun(sunArcmin, minutesAfterSunrise, table = RISING_SAMANYA) {
  const total = table.reduce((a, b) => a + b, 0);
  let t = mod(minutesAfterSunrise, total);
  let sign = Math.floor(mod(sunArcmin, FULL) / SIGN);
  let inSign = mod(sunArcmin, FULL) - sign * SIGN;
  let left = ((SIGN - inSign) / SIGN) * table[sign];
  while (t >= left) {
    t -= left;
    sign = (sign + 1) % 12;
    inSign = 0;
    left = table[sign];
  }
  return mod(sign * SIGN + inSign + (t / table[sign]) * SIGN, FULL);
}

const RAD = Math.PI / 180;
/** NOAA 태양 위치식: jdn(UTC 날짜)에서의 일출 UTC 분(자정 기준) 또는 null(백야·극야). */
function riseUtcMinutes(jdn, lat, lon) {
  let t = 720 - 4 * lon;
  for (let i = 0; i < 3; i++) {
    const T = (jdn - 0.5 + t / MINUTES_PER_DAY - 2451545) / 36525;
    const L0 = (((280.46646 + T * (36000.76983 + T * 0.0003032)) % 360) + 360) % 360;
    const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    const C = Math.sin(M * RAD) * (1.914602 - T * (0.004817 + 0.000014 * T))
      + Math.sin(2 * M * RAD) * (0.019993 - 0.000101 * T) + Math.sin(3 * M * RAD) * 0.000289;
    const omega = 125.04 - 1934.136 * T;
    const lambda = L0 + C - 0.00569 - 0.00478 * Math.sin(omega * RAD);
    const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
    const eps = eps0 + 0.00256 * Math.cos(omega * RAD);
    const decl = Math.asin(Math.sin(eps * RAD) * Math.sin(lambda * RAD));
    const y = Math.tan((eps / 2) * RAD) ** 2;
    const eqTime = 4 / RAD * (y * Math.sin(2 * L0 * RAD) - 2 * e * Math.sin(M * RAD)
      + 4 * e * y * Math.sin(M * RAD) * Math.cos(2 * L0 * RAD)
      - 0.5 * y * y * Math.sin(4 * L0 * RAD) - 1.25 * e * e * Math.sin(2 * M * RAD));
    const cosH = Math.cos(90.833 * RAD) / (Math.cos(lat * RAD) * Math.cos(decl)) - Math.tan(lat * RAD) * Math.tan(decl);
    if (cosH > 1 || cosH < -1) return null;
    t = 720 - 4 * (lon + Math.acos(cosH) / RAD) - eqTime;
  }
  return t;
}

/** 현지 달력 날짜(y,m,d)의 일출을 현지 시각 분(자정 기준)으로. 극야·백야 등이면 360(06:00). */
export function localSunriseMinutes(y, m, d, tz, lat, lon) {
  const jdn = toJdn(y, m, d);
  // 현지 날짜의 일출: UTC 날짜로 전후 하루를 살펴 현지 시각 0~1440분에 드는 값을 찾는다.
  const baseOffMin = Math.round(tzOffsetMs(Date.UTC(y, m - 1, d, 12, 0), tz) / 60000);
  for (const dd of [0, -1, 1]) {
    const utc = riseUtcMinutes(jdn + dd, lat, lon);
    if (utc === null) continue;
    const local = utc + baseOffMin - dd * MINUTES_PER_DAY;
    if (local >= 0 && local < MINUTES_PER_DAY) return local;
  }
  return 360;
}

/** 출생 순간의 상승점(호분) — 입력한 위도·경도·시간대로 현지 일출을 다시 반영. */
export function ascendantAt(birthUtcMs, localY, localM, localD, localHour, localMinute, tz, lat, lon) {
  const sunrise = localSunriseMinutes(localY, localM, localD, tz, lat, lon);
  const localT = localHour * 60 + localMinute;
  const before = localT < sunrise;
  const elapsed = localT + (before ? MINUTES_PER_DAY : 0) - sunrise;
  // 일출 시각의 태양(수리야얏): 일출 UTC 시각 = 현지 날짜 자정(현지) - 오프셋 + sunrise
  const dayOffsetMin = tzOffsetMs(Date.UTC(localY, localM - 1, localD, 12, 0), tz) / 60000 - (before ? MINUTES_PER_DAY : 0);
  const sunriseUtcMs = Date.UTC(localY, localM - 1, localD, 0, 0, 0) - dayOffsetMin * 60000 + Math.round(sunrise) * 60000;
  const sunAtSunrise = sunLongitude(momentFromUtcMs(sunriseUtcMs));
  return Math.floor(ascendantFromSun(sunAtSunrise, elapsed));
}

// ── 요일 · 탁사 · 품위 · 탄누셋 ────────────────────────────────────────────────
export const WEEKDAY_KO = Object.freeze(['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '수요일 밤']);
export const WEEKDAY_PLANET = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]); // 1 일 … 8 라후(수요일 밤)
export const WEEKDAY_SIGN_SYMBOL = Object.freeze(['☉', '☽', '♂', '☿', '♃', '♀', '♄', '☊']);

const DAYS_TH = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'พุธกลางคืน'];
const PLANETS_TH = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'ราหู'];

export function weekdayOf(y, m, d) { return mod(toJdn(y, m, d) + 1, 7); }

/** 태국식 생일 요일: 하루는 06:00에 바뀌고, 수요일 18:00~다음 날 06:00은 수요일 밤(라후). */
export function thaiBirthWeekday(y, m, d, h, mi) {
  const cal = weekdayOf(y, m, d);
  const t = h * 60 + mi;
  const early = t < 360;
  const day = early ? (cal + 6) % 7 : cal;
  const wedNight = day === 3 && (early || t >= 18 * 60);
  const idx = wedNight ? 7 : day;
  return {
    index: idx, calIndex: cal, previousDay: early,
    dayKo: WEEKDAY_KO[idx], planet: idx + 1, planetTh: PLANETS_TH[idx], dayTh: DAYS_TH[idx],
  };
}

export const TAKSA_ORDER = Object.freeze([1, 2, 3, 4, 7, 5, 8, 6]);
export const TAKSA_PLACES = Object.freeze(['บริวาร', 'อายุ', 'เดช', 'ศรี', 'มูละ', 'อุตสาหะ', 'มนตรี', 'กาลกิณี']);
export const TAKSA_PLACES_KO = Object.freeze(['시종(브리완)', '수명(아유)', '권력(테차)', '영광(씨)', '근본(무라)', '노력(웃사하)', '조언(몬뜨리)', '그늘(깐라끼니)']);
export const TAKSA_PLACES_SHORT = Object.freeze(['시종', '수명', '권력', '영광', '근본', '노력', '조언', '그늘']);

export function taksa(birthPlanet) {
  const start = TAKSA_ORDER.indexOf(birthPlanet);
  const out = {};
  TAKSA_PLACES.forEach((place, i) => { out[place] = TAKSA_ORDER[(start + i) % 8]; });
  return out;
}
export function taksaPlace(birthPlanet, planet) {
  return (TAKSA_ORDER.indexOf(planet) - TAKSA_ORDER.indexOf(birthPlanet) + 8) % 8; // 0..7
}

/** 탁사자르(해마다 옮겨 가는 탁사): 나이(세는나이)에 따라 브리완 자리가 한 칸씩. */
export const TAKSA_TRANSIT_RING = Object.freeze([1, 9, 2, 3, 4, 7, 5, 8, 6]);
export function taksaTransitYear(birthPlanet, age) {
  const count = age % 9 || 9;
  const landed = TAKSA_TRANSIT_RING[(TAKSA_TRANSIT_RING.indexOf(birthPlanet) + count - 1) % 9];
  const planet = landed === 9 ? 5 : landed;
  return { age, count, landed, planet, places: taksa(planet) };
}

export const DIGNITY_KEYS = Object.freeze(['kaset', 'pra', 'uch', 'nich', 'mahachak', 'chulachak', 'rachachok', 'thewichok', 'uchawilat', 'uchaphimuk']);
export const DIGNITY_KO = Object.freeze({
  kaset: 'เกษตร(본궁)', pra: 'ประ(가택)', uch: 'อุจ(고양)', nich: 'นิจ(몰락)', mahachak: 'มหาจักร',
  chulachak: 'จุลจักร', rachachok: 'ราชาโชค', thewichok: 'เทวีโชค', uchawilat: 'อุจจาวิลาส', uchaphimuk: 'อุจจาภิมุข',
});
const DIGNITIES = {
  kaset: { 1: [4], 2: [3], 3: [0, 7], 4: [2, 5], 5: [8, 11], 6: [1, 6], 7: [9, 10], 8: [10] },
  pra: { 1: [10], 2: [9], 3: [6, 1], 4: [8, 11], 5: [2, 5], 6: [7, 0], 7: [3, 4], 8: [4] },
  uch: { 1: [0], 2: [1], 3: [9], 4: [5], 5: [3], 6: [11], 7: [6], 8: [7] },
  nich: { 1: [6], 2: [7], 3: [3], 4: [11], 5: [9], 6: [5], 7: [0], 8: [1] },
  mahachak: { 1: [3], 2: [0], 3: [5], 4: [4], 5: [7], 6: [8], 7: [1], 8: [9] },
  chulachak: { 1: [9], 2: [6], 3: [11], 4: [10], 5: [1], 6: [2], 7: [7], 8: [3] },
  rachachok: { 1: [2], 2: [5], 3: [1], 4: [4], 5: [0], 6: [3], 7: [7], 8: [6] },
  thewichok: { 1: [8], 2: [11], 3: [7], 4: [10], 5: [6], 6: [9], 7: [1], 8: [0] },
  uchawilat: { 1: [11], 2: [0], 3: [8], 4: [4], 5: [2], 6: [10], 7: [5], 8: [6] },
  uchaphimuk: { 1: [1], 2: [2], 3: [10], 4: [6], 5: [4], 6: [0], 7: [7], 8: [8] },
};

export function dignities(body, sign) {
  const n = BODY_NUMBER[body];
  if (!(n >= 1 && n <= 8)) return [];
  return DIGNITY_KEYS.filter((k) => DIGNITIES[k][n].includes(sign));
}

/** 별자리 지배성(เจ้าเรือน) — 호라삿 방식: 물병자리는 라후(8). */
export const SIGN_LORD = Object.freeze([3, 6, 4, 2, 1, 4, 6, 3, 5, 7, 8, 5]);
export const SIGN_LORD_STD = Object.freeze([3, 6, 4, 2, 1, 4, 6, 3, 5, 7, 7, 5]);

/** 탄누셋(ตนุเศษ): 상승 별자리 → 그 지배성이 앉은 별자리 → 그 별자리 지배성이 앉은 별자리, 두 수의 곱 mod 7 (0→토성 7). */
export function tanusesh(ascSign, signOfPlanet) {
  const lordOf = (sign) => SIGN_LORD[sign];
  const first = signOfPlanet[lordOf(ascSign)];
  const second = signOfPlanet[lordOf(first)];
  const count = (a, b) => ((b - a + 12) % 12) + 1;
  const r = (count(ascSign, first) * count(first, second)) % 7;
  return { first, second, c1: count(ascSign, first), c2: count(first, second), planet: r === 0 ? 7 : r };
}

/** 별자리 사이 관계(태국식): กุม(같은 별), เล็ง(7번째), โยค(3·11), ตรีโกณ(5·9). */
export function signAspect(a, b) {
  const n = ((b - a + 12) % 12) + 1;
  if (n === 1) return { kind: 'kum', ko: '겹침(쿰)', power: 100 };
  if (n === 7) return { kind: 'leng', ko: '마주봄(렝)', power: 100 };
  if (n === 3 || n === 11) return { kind: 'yok', ko: '이어짐(욕)', power: 25 };
  if (n === 5 || n === 9) return { kind: 'trikon', ko: '삼각(뜨리꼰)', power: 50 };
  return { kind: 'none', ko: '중립', power: 0 };
}

export const HOUSE_KO = Object.freeze(['1궁·자아(따누)', '2궁·재물(까둠파)', '3궁·형제·표현(싸핫차)', '4궁·집·어머니(빤투)', '5궁·창조·자녀(뿟따)', '6궁·노동·질병(아리)', '7궁·동반자(빤띠니)', '8궁·변화·상속(마라나)', '9궁·행운·스승(수파)', '10궁·일·명예(깜마)', '11궁·성취·친구(라파)', '12궁·해방·비밀(위낫)']);
export const HOUSE_SHORT = Object.freeze(['자아', '재물', '표현', '가정', '창조', '노동', '동반자', '변화', '행운', '일·명예', '성취', '해방']);

export function houseOf(longitudeArcmin, ascArcmin) {
  return ((Math.floor(mod(longitudeArcmin, FULL) / SIGN) - Math.floor(mod(ascArcmin, FULL) / SIGN) + 12) % 12) + 1;
}

// 27 낙샤트라
export const NAKSHATRA_KO = Object.freeze([
  '아슈위니', '바라니', '끄릿띠까', '로히니', '므리갸시라', '아르드라', '푸나르바수', '푸슈야', '아슐레샤',
  '마가', '뿌르바 팔구니', '웃따라 팔구니', '핫타', '찌뜨라', '스와띠', '위샤카', '아누라다', '져슈타',
  '뮬라', '뿌르바 아샤다', '웃따라 아샤다', '스라와나', '다니슈타', '샤타비샤', '뿌르바 바드라', '웃따라 바드라', '레와띠',
]);
export function nakshatra(longitudeArcmin) {
  const l = mod(Math.floor(longitudeArcmin), FULL);
  const i = Math.floor(l / 800);
  return { index: i + 1, th: NAKSHATRA_KO[i], quarter: Math.floor((l % 800) / 200) + 1 };
}

// ── 출생 차트 조립 ────────────────────────────────────────────────────────────
/**
 * @param {object} inp { y,m,d,hour,minute,tz,lat,lon,cityName,timeKnown }
 */
export function castChart(inp) {
  const { y, m, d, hour, minute, tz, lat, lon } = inp;
  const utcMs = localToUtcMs(y, m, d, hour, minute, tz);
  const moment = momentFromUtcMs(utcMs);
  const wd = thaiBirthWeekday(y, m, d, hour, minute);
  const ascArc = ascendantAt(utcMs, y, m, d, hour, minute, tz, lat, lon);
  const asc = position(ascArc);

  const bodies = {};
  const signOfPlanet = {};
  for (const b of BODIES) {
    const pos = position(longitude(b, moment));
    const house = houseOf(pos.longitude, ascArc);
    const dig = dignities(b, pos.sign);
    const nak = nakshatra(pos.longitude);
    bodies[b] = { body: b, ...pos, house, signKo: SIGN_KO[pos.sign], signGlyph: SIGN_GLYPH[pos.sign], signTh: SIGN_TH[pos.sign], dig, nakshatra: nak, number: BODY_NUMBER[b] };
    signOfPlanet[BODY_NUMBER[b]] = pos.sign;
  }
  const ts = tanusesh(asc.sign, signOfPlanet);
  const tanuLak = SIGN_LORD[asc.sign];
  const taksaMap = taksa(wd.planet);

  // 행성별 종합 점수 (0–100) — 궁위(하우스) + 품위 + 탁사 자리 기반
  const houseWeight = [90, 70, 60, 82, 80, 45, 70, 48, 86, 88, 78, 40];
  for (const b of BODIES) {
    const p = bodies[b];
    let score = houseWeight[p.house - 1];
    const dg = p.dig;
    if (dg.includes('uch')) score += 16;
    if (dg.includes('kaset')) score += 12;
    if (dg.includes('pra')) score += 6;
    if (dg.includes('mahachak')) score += 10;
    if (dg.includes('rachachok') || dg.includes('thewichok') || dg.includes('uchawilat') || dg.includes('uchaphimuk')) score += 8;
    if (dg.includes('chulachak')) score += 4;
    if (dg.includes('nich')) score -= 16;
    if (BODY_NUMBER[b] >= 1 && BODY_NUMBER[b] <= 8) {
      const place = taksaPlace(wd.planet, BODY_NUMBER[b]);
      score += [6, 8, 14, 16, 8, 10, 12, -14][place];
    }
    p.score = Math.max(15, Math.min(100, Math.round(score)));
  }

  const age = currentAge(y, m, d, new Date());

  return {
    input: { ...inp },
    utcMs, moment, weekday: wd, ascendant: { ...asc, signKo: SIGN_KO[asc.sign], signGlyph: SIGN_GLYPH[asc.sign], signTh: SIGN_TH[asc.sign], nakshatra: nakshatra(ascArc), house: 1, longitude: ascArc },
    bodies, tanuLak, tanusesh: ts, taksa: taksaMap, age,
    meta: {
      sunriseLocal: localSunriseMinutes(y, m, d, tz, lat, lon),
      tz,
    },
  };
}

export function currentAge(y, m, d, now = new Date()) {
  // 한국/현지 기준 올해 생일이 지났는지 — 월·일 비교만 사용
  const today = new Date(now.getTime() + 9 * 3600 * 1000);
  const ty = today.getUTCFullYear(), tm = today.getUTCMonth() + 1, td = today.getUTCDate();
  let a = ty - y;
  if (tm < m || (tm === m && td < d)) a -= 1;
  return Math.max(0, a);
}

/** 특정 시점(현지 날짜 정오)의 트랜짓 행성 위치(호분). */
export function transitAt(y, m, d, tz = 'Asia/Seoul', hour = 12, minute = 0) {
  const ms = localToUtcMs(y, m, d, hour, minute, tz);
  const mo = momentFromUtcMs(ms);
  const out = {};
  for (const b of BODIES) out[b] = position(longitude(b, mo));
  return out;
}
