// 호라타이 엔진 대조 테스트 — node tools/test_engine.mjs
// 1) 2026-12-01 24:00 방콕(จ.ศ. 1388) 태국 역서 기준표와 10행성 황경 일치
// 2) 상승점 도시 의존성 · 06:00 요일 경계 · 수요일 밤(라후) · 탄누셋 결정성
import { longitude, position, toJdn, BODIES, castChart } from '../js/engine/astro.js';

const ref = { sun: 13489, moon: 8350, mars: 7678, mercury: 12733, jupiter: 7468, venus: 11408, saturn: 20238, rahu: 17968, ketu: 11071, uranus: 2868 };
const m = { jdn: toJdn(2026, 12, 2), minute: 0 }; // 2026-12-01 24:00 방콕 지방평균시
let fail = 0;
for (const b of BODIES) {
  const got = position(longitude(b, m)).longitude;
  const ok = got === ref[b];
  if (!ok) fail++;
  console.log((ok ? 'PASS ' : 'FAIL ') + b + ' ' + got + "'" + (ok ? '' : ' (ref ' + ref[b] + "')"));
}
const mk = (o) => castChart(Object.assign({ tz: 'Asia/Seoul', lat: 37.5665, lon: 126.978, cityName: '서울' }, o));
const seoul = mk({ y: 1981, m: 11, d: 17, hour: 8, minute: 30 });
const bkk = mk({ y: 1981, m: 11, d: 17, hour: 8, minute: 30, tz: 'Asia/Bangkok', lat: 13.7563, lon: 100.5018 });
const c1 = seoul.ascendant.degree !== bkk.ascendant.degree || seoul.ascendant.minute !== bkk.ascendant.minute;
console.log((c1 ? 'PASS ' : 'FAIL ') + 'ascendant varies by place: seoul ' + seoul.ascendant.degree + '°' + seoul.ascendant.minute + ' vs bkk ' + bkk.ascendant.degree + '°' + bkk.ascendant.minute);
if (!c1) fail++;
const dawn = mk({ y: 1981, m: 11, d: 17, hour: 5, minute: 30 }).weekday.dayKo === '월요일' && mk({ y: 1981, m: 11, d: 17, hour: 6, minute: 30 }).weekday.dayKo === '화요일';
console.log((dawn ? 'PASS ' : 'FAIL ') + '06:00 day boundary (05:30 Mon / 06:30 Tue)');
if (!dawn) fail++;
const wed = mk({ y: 2026, m: 12, d: 23, hour: 19, minute: 0 }).weekday;
const wedOk = wed.dayKo === '수요일 밤' && wed.planet === 8;
console.log((wedOk ? 'PASS ' : 'FAIL ') + 'Wednesday night is Rahu (8)');
if (!wedOk) fail++;
const ts = seoul.tanusesh;
const tsOk = ts.planet >= 1 && ts.planet <= 7 && ts.c1 >= 1 && ts.c1 <= 12 && ts.c2 >= 1 && ts.c2 <= 12;
console.log((tsOk ? 'PASS ' : 'FAIL ') + `tanusesh ${ts.planet} (c1=${ts.c1}, c2=${ts.c2})`);
if (!tsOk) fail++;
console.log(fail ? `\nFAILED ${fail}` : '\nALL PASS');
process.exit(fail ? 1 : 0);
