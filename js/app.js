// 호라타이 · HORATHAI — 앱 컨트롤러
import {
  castChart, BODIES, BODY_KO, BODY_GLYPH, BODY_NUMBER, BODY_BY_NUMBER, SIGN_KO, SIGN_GLYPH,
  HOUSE_SHORT, TAKSA_PLACES_SHORT, TAKSA_ORDER, DIGNITY_KO, WEEKDAY_KO, currentAge, mod,
} from './engine/astro.js';
import {
  temperament, wealthReading, careerReading, loveReading, thisYearReading, dayun, monthScores,
  placement, PLANET_NATURE, SIGN_FLAVOR,
} from './engine/interpret.js';
import { ashtakoota, weekdayWheel, attraction, datePicks, mahabote, YONI_EMOJI } from './engine/compat.js';
import { todayThaiFortune, weekdayReading, personalToday, WEEKDAY_BY_INDEX, WEEKDAY_INFO } from './engine/daily.js';
import { REPORTS, buildReport, isPromoCode } from './engine/reports.js';
import { CITIES, findCity, searchCities, DEFAULT_CITY_ID } from './data/cities.js';
import { bootChartStage } from './phaser/chartStage.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const won = (n) => '₩' + Number(n).toLocaleString('ko-KR');
const pad2 = (n) => String(n).padStart(2, '0');

// ── 저장소 ─────────────────────────────────────────────────────────────────────
const LS = {
  get(key, def) { try { const v = localStorage.getItem('horathai.' + key); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
  set(key, val) { try { localStorage.setItem('horathai.' + key, JSON.stringify(val)); } catch (e) { /* ignore */ } },
};

const state = {
  screen: 'home',
  chart: null,        // 계산된 차트
  gender: 'M',
  chartName: '',
  cityId: DEFAULT_CITY_ID,
  compat: null,       // { chartA, chartB, a, b, names, koota, wheel, attr, picks }
  unlocked: LS.get('unlocked', []),
  sheet: null,        // { id, ctx }
  pendingReport: null,
  todayBirthIdx: null,
};

// PG 연동 준비 훅 — 정식 오픈 시 여기에 결제 SDK(카카오페이/토스페이/카드/휴대폰)를 연결합니다.
window.HorathaiPG = {
  async requestPayment(order) {
    // order = { reportId, title, amount, method, orderId }
    const err = new Error('PG_NOT_CONNECTED');
    err.code = 'PG_NOT_CONNECTED';
    err.order = order;
    throw err;
  },
};

// ── 토스트 ─────────────────────────────────────────────────────────────────────
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

// ── 화면 전환 ──────────────────────────────────────────────────────────────────
function navigate(name, scrollTop = true) {
  state.screen = name;
  $$('.screen').forEach((s) => s.classList.toggle('active', s.dataset.screen === name));
  $$('.navbtn').forEach((b) => b.classList.toggle('active', b.dataset.nav === name));
  const sc = $('#screens');
  if (scrollTop) sc.scrollTop = 0;
  if (name === 'home') renderHomeReports();
  if (name === 'today') { renderToday(); }
}

// ── 시간 선택 채우기 ───────────────────────────────────────────────────────────
function fillTimeSelects() {
  const hSel = $('#chartHour'), mSel = $('#chartMinute');
  hSel.innerHTML = Array.from({ length: 24 }, (_, i) => `<option value="${i}"${i === 12 ? ' selected' : ''}>${pad2(i)}시</option>`).join('');
  mSel.innerHTML = Array.from({ length: 60 }, (_, i) => `<option value="${i}"${i === 0 ? ' selected' : ''}>${pad2(i)}분</option>`).join('');
}

// ── 도시 선택 ──────────────────────────────────────────────────────────────────
function cityLabel(c) { return `${c.ko} · ${c.country}`; }
function renderCityOptions(q = '') {
  const list = searchCities(q);
  $('#chartCityOptions').innerHTML = list.map((c) => `<button type="button" data-city="${c.id}" class="${c.id === state.cityId ? 'on' : ''}"><span style="color:var(--cream)">${esc(c.ko)}</span><span>${esc(c.country)} · ${c.lat.toFixed(2)}, ${c.lon.toFixed(2)}</span></button>`).join('') || '<div style="padding:12px;color:var(--muted);font-size:13px">검색 결과가 없어요. 가장 가까운 도시를 골라 주세요.</div>';
}

// ── 차트 입력 읽기 ─────────────────────────────────────────────────────────────
function readDateVal(v) { const [y, m, d] = v.split('-').map(Number); return { y, m, d }; }
function readTimeVal(v) { const [h, mi] = v.split(':').map(Number); return { h, mi }; }

function doChartSubmit() {
  const dv = readDateVal($('#chartDate').value);
  if (!dv.y || !dv.m || !dv.d) { toast('생년월일을 골라 주세요'); return; }
  const unknown = $('#chartUnknownTime').checked;
  let h = +$('#chartHour').value, mi = +$('#chartMinute').value;
  if (unknown) { h = 12; mi = 0; }
  const city = findCity(state.cityId);
  const name = $('#chartName').value.trim();
  try {
    const chart = castChart({ y: dv.y, m: dv.m, d: dv.d, hour: h, minute: mi, tz: city.tz, lat: city.lat, lon: city.lon, cityName: city.ko, timeKnown: !unknown });
    state.chart = chart;
    state.gender = $('#chartGender .chip.on').dataset.g;
    state.chartName = name;
    chart.gender = state.gender;
    LS.set('chartInput', { name, date: $('#chartDate').value, hour: h, minute: mi, unknown, gender: state.gender, cityId: state.cityId });
    renderChartResult();
    $('#chartInput').style.display = 'none';
    $('#chartResult').style.display = '';
    $('#screens').scrollTop = 0;
    if (state.pendingReport) { const id = state.pendingReport; state.pendingReport = null; unlockReport(id); }
  } catch (e) {
    console.error(e);
    toast('계산 중 문제가 생겼어요. 생년월일을 확인해 주세요.');
  }
}

function buildChartLines(chart) {
  const tsBody = BODY_BY_NUMBER[chart.tanusesh.planet];
  const ty = thisYearReading(chart, new Date().getFullYear());
  const run = dayun(chart, state.gender || 'M');
  const love = loveReading(chart);
  return [
    `${chart.ascendant.signKo} 락나 — 첫인상은 ${SIGN_FLAVOR[chart.ascendant.sign]}이에요.`,
    `겉은 ${BODY_KO[BODY_BY_NUMBER[chart.tanuLak]]}, 속은 ${BODY_KO[tsBody]} — 이중 무늬의 사람이에요.`,
    `태어난 요일은 ${chart.weekday.dayKo}, 수호 천체는 ${BODY_KO[BODY_BY_NUMBER[chart.weekday.planet]]}이에요.`,
    `올해의 문이 열리는 달은 ${ty.bestMonths.join('·')}월이에요.`,
    `지금은 ${run.current.index}번 대운 ${run.current.ageRange} — ${run.current.title}.`,
    `${love.title}: ${love.summary.split('.')[0]}.`,
    `강한 별은 ${strongestBody(chart)} — ${PLANET_NATURE[strongestBody(chart)].nature}을 믿으세요.`,
    `별이 말해요: ${['조급해하지 않아도 길은 이미 놓여 있어요.', '오늘 한 걸음이면 충분해요.', '당신의 별은 뒤에서 빛나고 있어요.', '내 결을 믿을 때 운이 따라와요.'][chart.weekday.index % 4]}`,
  ];
}
function strongestBody(chart) {
  let best = 'sun', sc = -1;
  for (const b of BODIES) { if (chart.bodies[b].score > sc) { sc = chart.bodies[b].score; best = b; } }
  return best;
}

function renderChartResult() {
  const chart = state.chart;
  if (!chart) return;
  const name = state.chartName || '나';
  const c = chart.input;
  const asc = chart.ascendant;
  const tsBody = BODY_BY_NUMBER[chart.tanusesh.planet];
  const lakBody = BODY_BY_NUMBER[chart.tanuLak];
  $('#chartSummary').innerHTML = `
    <div class="who"><b>${esc(name)}</b><span>${c.y}.${pad2(c.m)}.${pad2(c.d)} ${pad2(c.hour)}:${pad2(c.minute)}${c.timeKnown ? '' : ' (시간 모름·정오 기준)'} · ${esc(c.cityName)}</span></div>
    <div class="badge-row">
      <span class="badge">태어난 요일 <b>${chart.weekday.dayKo}</b></span>
      <span class="badge em">락나(상승) <b>${asc.signGlyph} ${asc.signKo} ${asc.degree}°${pad2(asc.minute)}′</b></span>
      <span class="badge">탄누락 <b>${BODY_GLYPH[lakBody]} ${BODY_KO[lakBody]}</b></span>
      <span class="badge">탄누셋 <b>${BODY_GLYPH[tsBody]} ${BODY_KO[tsBody]}</b></span>
      <span class="badge rb">나이 <b>${chart.age}세</b></span>
    </div>`;

  // 행성 표
  $('#chartPlanets').innerHTML = BODIES.map((b) => {
    const p = chart.bodies[b];
    const dig = p.dig.length ? p.dig.map((d) => DIGNITY_KO[d]).join('·') : '일반';
    return `<div class="planet-row">
      <span class="p-glyph">${BODY_GLYPH[b]}</span>
      <span class="p-name"><b>${BODY_KO[b]}</b><small>${BODY_NUMBER[b]}번${b === 'rahu' || b === 'ketu' ? '' : ''} · ${dig}</small></span>
      <span class="p-pos">${p.signGlyph} ${p.signKo} ${p.degree}°${pad2(p.minute)}′<small>${p.house}궁 · ${HOUSE_SHORT[p.house - 1]} · ${p.nakshatra.th}</small></span>
      <span class="p-score">${p.score}<span class="bar"><i style="width:${p.score}%"></i></span></span>
    </div>`;
  }).join('');

  // 무료 해설
  const temp = temperament(chart);
  const wealth = wealthReading(chart);
  const career = careerReading(chart);
  const love = loveReading(chart);
  const year = new Date().getFullYear();
  const ty = thisYearReading(chart, year);
  const run = dayun(chart, state.gender || 'M');
  const mMax = Math.max(...ty.months.map((m) => m.score)), mMin = Math.min(...ty.months.map((m) => m.score));
  const bestSet = new Set(ty.bestMonths.map((s) => parseInt(s)));
  const hardSet = new Set(ty.hardMonths.map((s) => parseInt(s)));
  const monthBar = (m) => `<div class="m ${bestSet.has(m.month) ? 'best' : hardSet.has(m.month) ? 'hard' : ''}"><i style="height:${Math.round(8 + ((m.score - 10) / 88) * 76)}%" title="${m.month}월 ${m.score}점"></i><em>${m.month}</em></div>`;
  const dayunBars = run.periods.map((d) => `<div class="d ${d.index === run.current.index ? 'now' : ''}"><i style="height:${Math.round(10 + d.power * 0.72)}%" title="${d.ageRange} ${d.power}점"></i><span>${d.startAge}~${d.endAge}</span></div>`).join('');
  const dayunItems = run.periods.map((d) => `<div class="dayun-item ${d.index === run.current.index ? 'now' : ''}">
      <div><b>${d.index}번 대운</b><small>${d.ageRange}</small><small>${d.signGlyph} ${d.signKo}</small><small>${d.power}점</small></div>
      <div><p><b style="color:#fff3d3">${d.title}</b> · ${esc(d.text.split('—')[1] ? d.text.split('—')[1].trim() : d.text)}</p><small>${esc(d.advice)}</small></div>
    </div>`).join('');

  $('#chartFree').innerHTML = `
    <div class="read-card">
      <h3>🪞 ${temp.outer.title}</h3>
      <p class="lead">${esc(temp.outer.summary)}</p>
      ${temp.outer.paras.map((p) => `<p>${esc(p)}</p>`).join('')}
    </div>
    <div class="read-card">
      <h3>🌒 ${temp.inner.title} <span class="sc">${temp.inner.glyph} ${temp.inner.planetKo}</span></h3>
      <p class="lead">${esc(temp.inner.summary)}</p>
      ${temp.inner.paras.map((p) => `<p>${esc(p)}</p>`).join('')}
    </div>
    <div class="read-card mini">
      <h3>💰 ${wealth.title} <span class="sc">${wealth.score}점</span></h3>
      ${wealth.paras.map((p) => `<p>${esc(p)}</p>`).join('')}
    </div>
    <div class="read-card mini">
      <h3>💼 ${career.title} <span class="sc">${career.score}점</span></h3>
      ${career.paras.map((p) => `<p>${esc(p)}</p>`).join('')}
    </div>
    <div class="read-card mini">
      <h3>💗 ${love.title} <span class="sc">${love.score}점</span></h3>
      ${love.paras.map((p) => `<p>${esc(p)}</p>`).join('')}
    </div>
    <div class="read-card">
      <h3>🌤 ${year}년의 흐름 <span class="sc">${ty.age}세</span></h3>
      <p class="lead">${esc(ty.summary)}</p>
      <div class="mlegend"><span><i style="background:#2fbf8f"></i>잘 풀리는 달</span><span><i style="background:#e0476b"></i>조심할 달</span></div>
      <div class="mchart">${ty.months.map(monthBar).join('')}</div>
      ${ty.paras.map((p) => `<p>${esc(p)}</p>`).join('')}
    </div>
    <div class="read-card" id="dayunCard">
      <h3>⏳ 10년 대운(다이한) <span class="sc">${run.direction} · ${run.current.index}번 대운</span></h3>
      <p class="lead">${esc(run.summary)}</p>
      <div class="dayun-chart">${dayunBars}</div>
      <p>${esc(run.nowText)}</p>
      <div class="dayun-list">${dayunItems}</div>
    </div>`;

  renderReportsInto($('#chartReports'));

  // Phaser 무대 부팅
  const lines = buildChartLines(chart);
  bootChartStage($('#astroStage'), {
    chart, lines,
    onMasterTap: (line) => {
      const bubble = $('#stageBubble');
      bubble.innerHTML = `<b>🔮 호라삿 점성가</b> — ${esc(line)}`;
      bubble.classList.add('show');
    },
  });
}

// ── 리포트 카드 목록 ───────────────────────────────────────────────────────────
function reportCardHTML(r) {
  const un = state.unlocked.includes(r.id);
  return `<button type="button" class="report-card ${un ? 'unlocked' : ''}" data-report="${r.id}">
    <span class="report-thumb"><span>${r.emoji}</span><span class="disc">50%</span><img src="assets/art/${r.img}" alt="" loading="lazy" decoding="async" width="208" height="192" onerror="this.remove()"></span>
    <span class="report-info">
      <b>${r.emoji} ${esc(r.title)}</b>
      <small>${esc(r.sub)}</small>
      <span class="price"><span class="now">${won(r.price)}</span><span class="was">${won(r.origPrice)}</span><span class="lock">${un ? '열림 ✓' : '🔒 잠금'}</span></span>
    </span>
  </button>`;
}
function renderReportsInto(container) {
  if (!container) return;
  container.innerHTML = REPORTS.map(reportCardHTML).join('');
  $$('.report-card', container).forEach((el) => el.addEventListener('click', () => openSheet(el.dataset.report)));
}
function renderHomeReports() { renderReportsInto($('#homeReports')); }

// ── 결제/잠금해제 시트 ────────────────────────────────────────────────────────
const PAY_METHODS = [
  { id: 'kakaopay', label: '💛 카카오페이' },
  { id: 'tosspay', label: '💙 토스페이' },
  { id: 'card', label: '💳 신용·체크카드' },
  { id: 'phone', label: '📱 휴대폰 결제' },
];
let selectedPay = 'kakaopay';

function openSheet(id) {
  const meta = REPORTS.find((r) => r.id === id);
  if (!meta) return;
  state.sheet = { id };
  $('#sheetEmoji').textContent = meta.emoji;
  $('#sheetTitle').textContent = meta.title;
  $('#sheetSub').textContent = meta.sub;
  const banner = $('#sheetBanner');
  banner.innerHTML = `<span class="em-fallback">${meta.emoji}</span><img src="assets/art/${meta.img}" alt="" width="640" height="360" onerror="this.remove()">`;
  $('#sheetSample').innerHTML = meta.sample.map((s) => `<li>${esc(s)}</li>`).join('');
  $('#sheetPrice').innerHTML = `<span class="now">${won(meta.price)}</span><span class="was">${won(meta.origPrice)}</span><span class="disc">50% OFF</span>`;
  $('#sheetPay').innerHTML = PAY_METHODS.map((m) => `<button type="button" class="pay-m ${m.id === selectedPay ? 'on' : ''}" data-pay="${m.id}">${m.label}</button>`).join('');
  $$('#sheetPay .pay-m').forEach((b) => b.addEventListener('click', () => { selectedPay = b.dataset.pay; $$('#sheetPay .pay-m').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#sheetMsg').textContent = '';
  $('#sheetPromo').value = '';
  if (state.unlocked.includes(id)) $('#sheetMsg').textContent = '이미 잠금 해제된 리포트예요. 아래 버튼으로 바로 열람할 수 있어요.';
  $('#sheetBack').classList.add('open');
  $('#sheetBack').setAttribute('aria-hidden', 'false');
}
function closeSheet() { $('#sheetBack').classList.remove('open'); $('#sheetBack').setAttribute('aria-hidden', 'true'); }

async function onPayClick() {
  const meta = REPORTS.find((r) => r.id === state.sheet?.id);
  if (!meta) return;
  const msg = $('#sheetMsg');
  try {
    await window.HorathaiPG.requestPayment({ reportId: meta.id, title: meta.title, amount: meta.price, method: selectedPay, orderId: 'HORA-' + Date.now() });
    msg.textContent = '결제가 완료되었어요.';
  } catch (e) {
    msg.textContent = '💳 PG 결제 연동 준비 중이에요. 지금은 아래 체험 코드(HORATHAI)를 입력하면 전체 리포트를 바로 열람할 수 있어요.';
  }
}

function onPromoClick() {
  const meta = REPORTS.find((r) => r.id === state.sheet?.id);
  if (!meta) return;
  const code = $('#sheetPromo').value.trim();
  if (!isPromoCode(code)) {
    $('#sheetMsg').textContent = '코드가 올바르지 않아요. 체험 코드는 HORATHAI 입니다.';
    return;
  }
  unlockReport(meta.id);
}

function unlockReport(id) {
  if (!state.unlocked.includes(id)) { state.unlocked.push(id); LS.set('unlocked', state.unlocked); }
  if (!state.chart) {
    state.pendingReport = id;
    closeSheet();
    toast('먼저 생년월일을 넣어 인생 차트를 만들어 주세요');
    navigate('chart');
    return;
  }
  closeSheet();
  openReport(id);
}

function monthChartHTML(months) {
  const best = new Set([...months].sort((a, b) => b.score - a.score).slice(0, 3).map((m) => m.month));
  const worst = new Set([...months].sort((a, b) => a.score - b.score).slice(0, 3).map((m) => m.month));
  return `<div class="mchart">${months.map((m) => `<div class="m ${best.has(m.month) ? 'best' : worst.has(m.month) ? 'hard' : ''}"><i style="height:${Math.round(8 + ((m.score - 10) / 88) * 76)}%"></i><em>${m.month}</em></div>`).join('')}</div>`;
}
function dayunChartHTML(run) {
  return `<div class="dayun-chart">${run.periods.map((d) => `<div class="d ${d.index === run.current.index ? 'now' : ''}"><i style="height:${Math.round(10 + d.power * 0.72)}%"></i><span>${d.startAge}~${d.endAge}</span></div>`).join('')}</div>`;
}

function openReport(id) {
  const meta = REPORTS.find((r) => r.id === id);
  if (!meta || !state.chart) return;
  let rep;
  try {
    rep = buildReport(id, { chart: state.chart, gender: state.gender, compat: state.compat });
  } catch (e) {
    console.error(e);
    toast('리포트를 만드는 중 문제가 생겼어요');
    return;
  }
  $('#rvTitle').textContent = `${meta.emoji} ${rep.title}`;
  const parts = [];
  parts.push(`<div class="rv-hero"><img src="assets/art/${meta.img}" alt="" width="640" height="360" loading="lazy" decoding="async" onerror="this.remove()"></div>`);
  if (rep.verdict) parts.push(`<div class="rv-verdict"><small>재회 가능성</small><b>${rep.chance}점</b><span>${esc(rep.verdict)}</span></div>`);
  for (const pg of rep.pages) {
    parts.push(`<div class="rv-page"><h3>${esc(pg.title)}</h3>${pg.paras.map((p) => `<p>${esc(p)}</p>`).join('')}${pg.chart && pg.chart.months ? monthChartHTML(pg.chart.months) : ''}${pg.chart && pg.chart.dayun ? dayunChartHTML(pg.chart.dayun) : ''}</div>`);
  }
  parts.push(`<div class="rv-foot">호라타이 HORATHAI · 태국 점성술 호라삿 타이<br>수리야얏 계산과 전통 해석 틀을 바탕으로 한 자기성찰 콘텐츠입니다.</div>`);
  $('#reportBody').innerHTML = parts.join('');
  $('#reportBack').classList.add('open');
  $('#reportBack').setAttribute('aria-hidden', 'false');
  $('.report-view').scrollTop = 0;
}
function closeReport() { $('#reportBack').classList.remove('open'); $('#reportBack').setAttribute('aria-hidden', 'true'); }

// ── 궁합 ──────────────────────────────────────────────────────────────────────
function chartFromFields(prefix, nameDefault, city) {
  const dv = readDateVal($(`#${prefix}Date`).value);
  if (!dv.y) throw new Error('date');
  const unknown = $(`#${prefix}Unknown`).checked;
  let h, mi;
  if (prefix === 'ca' || prefix === 'cb') {
    const tv = readTimeVal($(`#${prefix}Time`).value || '12:00');
    h = unknown ? 12 : tv.h; mi = unknown ? 0 : tv.mi;
  } else { h = 12; mi = 0; }
  const nm = $(`#${prefix}Name`).value.trim() || nameDefault;
  const chart = castChart({ y: dv.y, m: dv.m, d: dv.d, hour: h, minute: mi, tz: city.tz, lat: city.lat, lon: city.lon, cityName: city.ko, timeKnown: !unknown });
  return { chart, name: nm, unknown };
}

function doCompatSubmit() {
  try {
    const city = findCity('seoul');
    const A = chartFromFields('ca', '나', city);
    const B = chartFromFields('cb', '상대', city);
    const koota = ashtakoota(A.chart, B.chart);
    const wheel = weekdayWheel(A.chart.weekday, B.chart.weekday);
    const attr = attraction(A.chart, B.chart);
    const now = new Date(Date.now() + 9 * 3600 * 1000);
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const picks = datePicks(A.chart, B.chart, new Date(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()), 30);
    state.compat = { chartA: A.chart, chartB: B.chart, a: A.chart, b: B.chart, names: { a: A.name, b: B.name }, koota, wheel, attr, picks, unknownA: A.unknown, unknownB: B.unknown };
    LS.set('compatInput', { caDate: $('#caDate').value, caTime: $('#caTime').value, caUnknown: $('#caUnknown').checked, caName: $('#caName').value, cbDate: $('#cbDate').value, cbTime: $('#cbTime').value, cbUnknown: $('#cbUnknown').checked, cbName: $('#cbName').value });
    renderCompatResult();
    $('#compatInput').style.display = 'none';
    $('#compatResult').style.display = '';
    $('#screens').scrollTop = 0;
  } catch (e) {
    console.error(e);
    toast('두 사람의 생년월일을 모두 골라 주세요');
  }
}

function weekdayWheelSVG(wheel, wa, wb) {
  const order = TAKSA_ORDER; // 1,2,3,4,7,5,8,6
  const SHORT = { 1: '일', 2: '월', 3: '화', 4: '수(낮)', 7: '토', 5: '목', 8: '수(밤)', 6: '금' };
  const GLYPH = { 1: '☉', 2: '☽', 3: '♂', 4: '☿', 7: '♄', 5: '♃', 8: '☊', 6: '♀' };
  const COL = { 1: '#e5484d', 2: '#eab308', 3: '#ec4899', 4: '#16a34a', 7: '#7c3aed', 5: '#f97316', 8: '#6b7280', 6: '#38bdf8' };
  const cx = 160, cy = 152, R = 104;
  const pos = (planet) => { const i = order.indexOf(planet); const a = (i * 45 - 90) * Math.PI / 180; return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R }; };
  const pa = wa.planet, pb = wb.planet;
  let nodes = '';
  order.forEach((p, i) => {
    const { x, y } = pos(p);
    const isA = p === pa, isB = p === pb;
    const ring = isA ? '#f2c86b' : isB ? '#e0476b' : 'rgba(242,200,107,.35)';
    nodes += `<circle cx="${x}" cy="${y}" r="${isA || isB ? 21 : 17}" fill="#171243" stroke="${ring}" stroke-width="${isA || isB ? 3 : 1.5}"/>`;
    nodes += `<text x="${x}" y="${y + 1}" text-anchor="middle" dominant-baseline="middle" font-size="16" fill="${COL[p]}">${GLYPH[p]}</text>`;
    nodes += `<text x="${x}" y="${y + (Math.sin((i * 45 - 90) * Math.PI / 180) > 0 ? 34 : -26)}" text-anchor="middle" font-size="11" fill="#d8d2f5">${SHORT[p]}${isA ? '·나' : ''}${isB ? '·상대' : ''}</text>`;
  });
  const A = pos(pa), B = pos(pb);
  const arrows = pa === pb ? '' : `<path d="M ${A.x} ${A.y} Q ${cx + (A.x + B.x) / 2 - cx} ${cy + (A.y + B.y) / 2 - cy - 34} ${B.x} ${B.y}" fill="none" stroke="#f2c86b" stroke-width="2" stroke-dasharray="5 4" opacity=".85" marker-end="url(#arrG)"/>
    <path d="M ${B.x} ${B.y} Q ${cx + (A.x + B.x) / 2 - cx} ${cy + (A.y + B.y) / 2 - cy + 34} ${A.x} ${A.y}" fill="none" stroke="#e0476b" stroke-width="2" stroke-dasharray="3 4" opacity=".85" marker-end="url(#arrR)"/>`;
  return `<svg class="wheel-svg" viewBox="0 0 320 304" role="img" aria-label="태국 요일 바퀴 — ${esc(wa.dayKo)}와 ${esc(wb.dayKo)}">
    <defs>
      <marker id="arrG" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#f2c86b"/></marker>
      <marker id="arrR" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#e0476b"/></marker>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(242,200,107,.35)" stroke-width="1.5"/>
    <circle cx="${cx}" cy="${cy}" r="${R - 42}" fill="none" stroke="rgba(242,200,107,.16)" stroke-width="1"/>
    <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="12" fill="#f2c86b">탁사 요일 바퀴</text>
    <text x="${cx}" y="${cy + 10}" text-anchor="middle" font-size="10" fill="#b9b2d8">나 → 상대</text>
    ${arrows}${nodes}
  </svg>`;
}

function renderCompatResult() {
  const { koota, wheel, attr, picks, names, chartA, chartB } = state.compat;
  const na = esc(names.a), nb = esc(names.b);
  $('#compatHero').innerHTML = `
    <div class="compat-art"><img src="assets/art/couple.webp" width="720" height="987" loading="lazy" decoding="async" alt="인연의 실로 이어진 두 사람과 태국 별자리 수레바퀴"></div>
    <div class="names">${na}<span class="heart">♥</span>${nb}</div>
    <div class="big">${koota.total}<small> / 36</small></div>
    <div class="grade">${koota.grade.label}</div>
    <p>${esc(koota.grade.text)} ${na}의 달은 ${SIGN_KO[koota.moonA.sign]} ${esc(koota.moonA.nakKo)} · ${nb}의 달은 ${SIGN_KO[koota.moonB.sign]} ${esc(koota.moonB.nakKo)}</p>`;

  $('#compatKoota').innerHTML = koota.items.map((it) => `
    <div class="ko-item">
      <div class="top"><b>${esc(it.name)}</b><span class="val ${it.score === 0 ? 'zero' : ''}">${it.score} / ${it.max}</span></div>
      <div class="detail">${esc(it.detail)}</div>
      <div class="bar"><i style="width:${Math.round((it.score / it.max) * 100)}%"></i></div>
      <p>${esc(it.text)}</p>
    </div>`).join('');

  const wA = chartA.weekday, wB = chartB.weekday;
  $('#compatWheel').innerHTML = `
    <div class="wheel-box">
      <h3>② 태국 요일 바퀴 — 탁사 자리</h3>
      <p class="sub">${esc(wA.dayKo)}생(${BODY_KO[BODY_BY_NUMBER[wA.planet]]} · ${BODY_GLYPH[BODY_BY_NUMBER[wA.planet]]})과 ${esc(wB.dayKo)}생(${BODY_KO[BODY_BY_NUMBER[wB.planet]]} · ${BODY_GLYPH[BODY_BY_NUMBER[wB.planet]]})이 여덟 자리 바퀴에서 어디에 서는지 봐요.</p>
      ${weekdayWheelSVG(wheel, wA, wB)}
      <div class="wheel-read">
        <div class="wheel-line ${wheel.aToB.kind === 'caution' ? 'caution' : ''}"><b>${na} → ${nb}: ${wheel.aToB.steps}번째 자리 · ${esc(wheel.aToB.place)}</b><br>${esc(wheel.aToB.text)}</div>
        <div class="wheel-line ${wheel.bToA.kind === 'caution' ? 'caution' : ''}"><b>${nb} → ${na}: ${wheel.bToA.steps}번째 자리 · ${esc(wheel.bToA.place)}</b><br>${esc(wheel.bToA.text)}</div>
        <div class="wheel-line"><b>종합</b> ${esc(wheel.summary)}</div>
      </div>
    </div>`;

  $('#compatAttract').innerHTML = `
    <div class="attr-item" style="margin-top:2px">
      <div class="top"><b>✨ 끌림과 부딪힘 종합</b><span class="val">${attr.overall}점</span></div>
      <div class="bar"><i style="width:${attr.overall}%"></i></div>
      <p>${attr.overall >= 72 ? '서로를 끌어당기는 힘과 편안함이 함께 좋은 배열이에요. 다만 긴장 포인트도 함께 읽어 두면 오래갑니다.' : attr.overall >= 52 ? '설렘과 편안함이 균형 잡힌 배열이에요. 대화와 약속을 쌓아 가면 관계가 단단해집니다.' : '서로 다른 별에서 온 두 사람이에요. 그래서 끌림도 있지만, 각 포인트의 조언을 천천히 읽어 보세요.'}</p>
    </div>` + attr.items.map((it) => `
    <div class="attr-item ${it.tension ? 'tension' : ''}">
      <div class="top"><b>${it.glyph} ${esc(it.name)}</b><span class="val">${it.score}</span></div>
      <div class="label">${esc(it.label)}</div>
      <div class="bar"><i style="width:${it.score}%"></i></div>
      <p>${esc(it.text)}</p>
    </div>`).join('');

  $('#compatDates').innerHTML = picks.top.map((d) => `
    <div class="date-chip">
      <div class="d">${d.month}/${d.day}</div>
      <div class="w">${esc(d.dowKo)}${d.isWeekend ? ' · 주말' : ''}</div>
      <div class="s">${d.score}점</div>
      <div class="bar"><i style="width:${d.score}%"></i></div>
      <p>${esc(d.reasons[0] || (d.isWeekend ? '주말 — 가벼운 데이트에 좋은 날' : '무난한 날 — 짧은 만남이 좋아요'))}</p>
    </div>`).join('');

  // 공유 카드
  $('#compatShare').innerHTML = `
    <h3>💌 궁합 요약 카드</h3>
    <div class="big-score">${koota.total}<span style="font-size:16px;color:var(--muted)"> / 36점</span> · ${koota.grade.label}</div>
    <div style="font-size:13px;color:#e8e1ff;margin-top:6px">${na} ♥ ${nb}</div>
    <div class="mini">
      ${koota.items.map((it) => `<span>${esc(it.name.split(' · ')[0])} ${it.score}/${it.max}</span>`).join('')}
      <span>요일 ${esc(wheel.aToB.short)}↔${esc(wheel.bToA.short)}</span>
      <span>끌림 ${attr.overall}</span>
    </div>
    <p style="font-size:12px;color:#cfc8f0;line-height:1.55;margin:10px 0 0">${esc(wheel.summary)}</p>
    <div class="acts">
      <button type="button" class="btn small" id="shareCopy">📋 요약 복사</button>
      <button type="button" class="btn small ghost" id="shareShare">📤 공유하기</button>
    </div>`;

  $('#compatUpsell').innerHTML = `
    <h3>💞 더 깊이 — 재회와 인연의 때</h3>
    <p>${na}와 ${nb}의 가능성을 더 알고 싶다면, <b>다시 만날 수 있을까? 재회 리포트</b>와 <b>나와 맞는 인연 찾기</b>에서 창이 열리는 시기와 놓아줄 기한까지 확인해 보세요.</p>
    <div class="lockrow">
      <button type="button" class="btn small ruby" data-report="reunion" style="flex:1">💞 재회 리포트 ₩6,900</button>
      <button type="button" class="btn small" data-report="match" style="flex:1">💘 인연 찾기 ₩3,900</button>
    </div>`;
  $$('#compatUpsell [data-report]').forEach((b) => b.addEventListener('click', () => openSheet(b.dataset.report)));

  const copyText = () => {
    const t = `💞 ${names.a} ♥ ${names.b} — 태국 점성술 36점 궁합 ${koota.total}/36 (${koota.grade.label})\n` +
      koota.items.map((it) => `· ${it.name}: ${it.score}/${it.max}`).join('\n') +
      `\n· 요일 바퀴: ${wheel.aToB.place} ↔ ${wheel.bToA.place}\n· 끌림과 부딪힘: ${attr.overall}점\n` +
      `· 데이트 좋은 날: ${picks.top.slice(0, 3).map((d) => `${d.month}/${d.day}(${d.dowKo})`).join(', ')}\n` +
      `— 호라타이 HORATHAI 호라삿 타이`;
    return t;
  };
  const copy = async () => {
    const t = copyText();
    try { await navigator.clipboard.writeText(t); toast('궁합 요약을 복사했어요 📋'); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('궁합 요약을 복사했어요 📋'); } catch (e2) { toast('복사에 실패했어요'); }
      ta.remove();
    }
  };
  $('#shareCopy').addEventListener('click', copy);
  $('#shareShare').addEventListener('click', async () => {
    if (navigator.share) { try { await navigator.share({ title: `💞 ${names.a} ♥ ${names.b} 태국 궁합`, text: copyText(), url: location.href }); } catch (e) { /* cancel */ } }
    else copy();
  });

  // 결과 화면 재노출 시 호환 리포트용
  if (state.sheet) closeSheet();
}

// ── 오늘의 운세 ────────────────────────────────────────────────────────────────
function renderToday() {
  const tf = todayThaiFortune();
  const info = tf.info;
  const tc = tf.taksaColors;
  $('#todayHero').innerHTML = `
    <div class="date">${tf.y}년 ${tf.m}월 ${tf.d}일 · 한국/방콕 기준</div>
    <div class="day">${info.ko} <span style="font-size:22px;color:var(--gold)">${info.glyph}</span></div>
    <div class="planet">${info.planetKo}의 날 · ${esc(info.line)}</div>
    <div class="swatch" style="--sw:${info.hex}"></div>
    <div class="colorline">오늘의 요일 색 — <b style="color:${info.hex}">${info.colorKo}</b></div>
    <div class="animal">수호 동물 ${esc(info.animal)} · 힘의 수 ${info.power}</div>
    <p><b>${esc(info.keyword)}</b> — ${esc(info.trait)}</p>`;
  $('#todayColors').innerHTML = [
    { t: '영향력 (데차)', c: tc.influence }, { t: '길한 색 (씨)', c: tc.lucky }, { t: '주의 색 (깐라끼니)', c: tc.caution },
  ].map(({ t, c }) => `<div class="tc"><div class="ttl">${t}</div><div class="dot" style="background:${c.hex}"></div><b>${c.colorKo}</b><small>${BODY_KO[BODY_BY_NUMBER[c.planet]]} · ${esc(c.place)} 자리</small></div>`).join('');
  $('#todaySmall').innerHTML = `🎯 <b>오늘 해볼 작은 일 한 가지</b> — ${esc(info.luck)}. ${state.chart ? `당신(${state.chart.weekday.dayKo}생)에게 오늘은 <b>${esc(personalToday(state.chart.weekday.index, tf.dow).short)}</b> 자리 — ${esc(personalToday(state.chart.weekday.index, tf.dow).line)}` : '내 생일 요일을 아래에서 골라 보면 오늘 운세를 더 정확히 읽어 드려요.'}`;

  const grid = [0, 1, 2, 3, 4, 5, 6, 7];
  const sel = state.todayBirthIdx == null ? tf.dow : state.todayBirthIdx;
  $('#weekdayGrid').innerHTML = grid.map((i) => { const w = WEEKDAY_BY_INDEX[i]; return `<button type="button" class="weekday-btn ${i === sel ? 'on' : ''}" data-wd="${i}"><span class="g" style="color:${w.hex}">${w.glyph}</span>${esc(w.ko)}</button>`; }).join('');
  $$('#weekdayGrid .weekday-btn').forEach((b) => b.addEventListener('click', () => { state.todayBirthIdx = +b.dataset.wd; renderToday(); }));
  renderWeekdayDetail(sel, tf);

  // 마하보테 기본 날짜
  if (state.chart) {
    const c = state.chart.input;
    $('#mbDate').value = `${c.y}-${pad2(c.m)}-${pad2(c.d)}`;
  }
  renderMahabote();
}

function renderWeekdayDetail(idx, tf) {
  const r = weekdayReading(idx);
  const tc = r.taksaColors;
  let personal = '';
  if (state.chart) {
    const p = personalToday(state.chart.weekday.index, idx <= 6 ? idx : 3);
    personal = `<p>🔗 ${state.chart.weekday.dayKo}생인 당신에게 이 요일은 <b>${esc(p.short)}</b> 자리 — ${esc(p.line)}</p>`;
  }
  $('#weekdayDetail').innerHTML = `
    <h3 style="color:${r.hex}">${r.glyph} ${esc(r.ko)}생 — ${esc(r.line)}</h3>
    <p><b>${esc(r.planetKo)}</b> · ${esc(r.keyword)} · 수호 동물 ${esc(r.animal)} · 요일 색 ${esc(r.colorKo)} · 힘의 수 ${r.power}</p>
    <p>${esc(r.trait)}</p>
    <p>이 요일의 탁사 색: 영향력 <b>${tc.influence.colorKo}</b>(${BODY_KO[BODY_BY_NUMBER[tc.influence.planet]]}) · 길한 색 <b>${tc.lucky.colorKo}</b>(${BODY_KO[BODY_BY_NUMBER[tc.lucky.planet]]}) · 주의 색 <b>${tc.caution.colorKo}</b>(${BODY_KO[BODY_BY_NUMBER[tc.caution.planet]]})</p>
    <p>🎯 오늘 해볼 한 가지 — ${esc(r.luck)}</p>
    ${personal}`;
}

function renderMahabote() {
  const v = $('#mbDate').value;
  if (!v) return;
  const [y, m, d] = v.split('-').map(Number);
  const mb = mahabote(y, m, d, 12);
  // 마하보테 배치: 윗줄 [7][3][4][5] / 아랫줄 [2][1][6][빈칸]
  const layout = [7, 3, 4, 5, 2, 1, 6];
  const cell = (h) => {
    const c = mb.houses.find((x) => x.house === h);
    return `<div class="mb-cell ${c.good ? 'good' : 'bad'} ${c.house === mb.birthHouse ? 'birth' : ''}"><b>${BODY_GLYPH[c.planet]}</b><small style="color:#fff3d3">${BODY_KO[c.planet]} · ${c.short} ${c.house}궁</small><small>${c.house === mb.birthHouse ? '★ 태어난 별' : (c.good ? '상승 궁' : '하강 궁')}</small></div>`;
  };
  $('#mbResult').innerHTML = `
    <div class="tip-box" style="margin-top:0"><b>${esc(mb.type.ko)}</b> — ${esc(mb.type.text)}<br>미얀마력 ${mb.myanmarYear}년 · 나머지 ${mb.remainder} · 요일 코드 ${mb.weekdayCode}</div>
    <div class="mb-chart">${layout.map(cell).join('')}<div class="mb-cell empty"></div></div>
    <p style="font-size:12.5px;color:#ddd7fa;line-height:1.6;margin:0">${esc(mb.summary)}</p>`;
}

// ── 이벤트 바인딩 ──────────────────────────────────────────────────────────────
function bind() {
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.go)));
  $$('.navbtn').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.nav)));
  $('#topReset').addEventListener('click', () => { navigate('home'); toast('홈으로 돌아왔어요'); });

  // 차트 폼
  $('#chartUnknownTime').addEventListener('change', (e) => {
    const on = e.target.checked;
    $('#chartHour').disabled = on; $('#chartMinute').disabled = on;
    if (on) { $('#chartHour').value = '12'; $('#chartMinute').value = '0'; }
  });
  $('#chartGender').addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    $$('#chartGender .chip').forEach((x) => x.classList.toggle('on', x === b));
  });
  $('#chartCityBtn').addEventListener('click', () => {
    const list = $('#chartCityList');
    list.classList.toggle('open');
    if (list.classList.contains('open')) { renderCityOptions($('#chartCitySearch').value); $('#chartCitySearch').focus(); }
  });
  $('#chartCitySearch').addEventListener('input', (e) => renderCityOptions(e.target.value));
  $('#chartCityOptions').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-city]'); if (!b) return;
    state.cityId = b.dataset.city;
    const c = findCity(state.cityId);
    $('#chartCityLabel').textContent = `${c.country === '대한민국' ? '🇰🇷' : '🌏'} ${cityLabel(c)}`;
    renderCityOptions($('#chartCitySearch').value);
    $('#chartCityList').classList.remove('open');
  });
  $('#chartSubmit').addEventListener('click', doChartSubmit);
  $('#chartAgain').addEventListener('click', () => {
    state.chart = null;
    $('#chartResult').style.display = 'none'; $('#chartInput').style.display = '';
    $('#screens').scrollTop = 0;
  });

  // 시트/리포트
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#sheetBack').addEventListener('click', (e) => { if (e.target === $('#sheetBack')) closeSheet(); });
  $('#sheetPayBtn').addEventListener('click', onPayClick);
  $('#sheetPromoBtn').addEventListener('click', onPromoClick);
  $('#sheetPromo').addEventListener('keydown', (e) => { if (e.key === 'Enter') onPromoClick(); });
  $('#reportClose').addEventListener('click', closeReport);
  $('#reportBack').addEventListener('click', (e) => { if (e.target === $('#reportBack')) closeReport(); });

  // 궁합
  $('#compatSubmit').addEventListener('click', doCompatSubmit);
  $('#compatAgain').addEventListener('click', () => { $('#compatResult').style.display = 'none'; $('#compatInput').style.display = ''; $('#screens').scrollTop = 0; });
  ['caUnknown', 'cbUnknown'].forEach((id) => {
    $('#' + id).addEventListener('change', (e) => {
      const t = $('#' + id.replace('Unknown', 'Time'));
      t.disabled = e.target.checked;
      if (e.target.checked) t.value = '12:00';
    });
  });

  // 오늘
  $('#mbBtn').addEventListener('click', renderMahabote);
  $('#mbDate').addEventListener('change', renderMahabote);
}

function restoreInputs() {
  const ci = LS.get('chartInput', null);
  if (ci) {
    if (ci.date) $('#chartDate').value = ci.date;
    if (ci.name) $('#chartName').value = ci.name;
    if (typeof ci.hour === 'number') $('#chartHour').value = String(ci.hour);
    if (typeof ci.minute === 'number') $('#chartMinute').value = String(ci.minute);
    if (ci.unknown) { $('#chartUnknownTime').checked = true; $('#chartHour').disabled = true; $('#chartMinute').disabled = true; }
    if (ci.gender) { $$('#chartGender .chip').forEach((x) => x.classList.toggle('on', x.dataset.g === ci.gender)); state.gender = ci.gender; }
    if (ci.cityId) { state.cityId = ci.cityId; const c = findCity(ci.cityId); $('#chartCityLabel').textContent = `${c.country === '대한민국' ? '🇰🇷' : '🌏'} ${cityLabel(c)}`; }
  }
  const co = LS.get('compatInput', null);
  if (co) {
    if (co.caDate) $('#caDate').value = co.caDate;
    if (co.caTime) $('#caTime').value = co.caTime;
    if (co.caUnknown) { $('#caUnknown').checked = true; $('#caTime').disabled = true; $('#caTime').value = '12:00'; }
    if (co.caName) $('#caName').value = co.caName;
    if (co.cbDate) $('#cbDate').value = co.cbDate;
    if (co.cbTime) $('#cbTime').value = co.cbTime;
    if (co.cbUnknown) { $('#cbUnknown').checked = true; $('#cbTime').disabled = true; $('#cbTime').value = '12:00'; }
    if (co.cbName) $('#cbName').value = co.cbName;
  }
}

function init() {
  fillTimeSelects();
  restoreInputs();
  bind();
  renderHomeReports();
  renderToday();
  renderCityOptions('');
  // 디버그/테스트 훅
  window.Horathai = {
    state, navigate, doChartSubmit, doCompatSubmit, openSheet, openReport, unlockReport, closeSheet,
    buildReport, isPromoCode, REPORTS, castChart, todayThaiFortune,
  };
}

init();
