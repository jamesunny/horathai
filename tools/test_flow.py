#!/usr/bin/env python3
"""호라타이(horathai) 로컬 E2E — Playwright (390×844 모바일 세로 + 390×660 iOS Safari 짧은 뷰포트 + 데스크톱 1320×900).

검증 범위
  · 홈(히어로 아트 · 무료 3모드 · 유료 리포트 5종 · 호라삿 타이란)
  · 인생 차트: 입력(이름·생년월일·시간·성별·도시) → 수리야얏 계산 → 요약 배지 · 10행성 · 무료 해설 6종 · 12개월 그래프 · 10년 대운 그래프
  · Phaser 3 캔버스(12궁 휠 + 10행성 + 점성가) 부팅 · 점성가 탭 → 운세 한마디 + 별빛 파티클
  · 유료 리포트: 잠금 시트(샘플·가격·결제수단·PG 훅·프로모 코드) → 체험 코드로 잠금해제 → 전문 열람
  · 궁합: 나/상대 입력(이름·시간 모름 체크) → 36점 아슈타쿠타 8항목 · 요일 바퀴 · 끌림 5포인트 · 30일 데이트 날 · 공유 카드
  · 오늘: 요일 운세 · 탁사 색 3종 · 8요일 도감 · 마하보테
  · 이미지 200 OK · 콘솔/페이지 에러 0 · 가로 넘침 없음 · 짧은 뷰포트에서 하단 버튼 안 잘림
"""
import http.server
import json
import os
import socketserver
import sys
import threading
import time

_VL = '/workspace/vendor-libs/root/usr/lib/x86_64-linux-gnu'
if os.path.isdir(_VL):
    os.environ['LD_LIBRARY_PATH'] = _VL + ':/workspace/vendor-libs/root/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH', '')

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('SHOT_DIR', '/workspace/downloads')
os.makedirs(OUT, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


handler = lambda *a, **kw: Quiet(*a, directory=ROOT, **kw)
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), handler)
srv.daemon_threads = True
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{port}/index.html'

results = []


def check(name, cond, extra=''):
    results.append((name, bool(cond), extra))
    print(('PASS ' if cond else 'FAIL ') + name + ((' — ' + str(extra)) if extra else ''))


def wait_until(fn, timeout=8.0, step=0.15):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            if fn():
                return True
        except Exception:
            pass
        time.sleep(step)
    return False


with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', is_mobile=True, has_touch=True, device_scale_factor=2)
    pg = ctx.new_page()
    errs, badreq = [], []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.on('requestfailed', lambda r: badreq.append(r.url + ' :: ' + str(r.failure)))
    pg.on('response', lambda r: badreq.append(f'{r.status} {r.url}') if r.status >= 400 else None)

    pg.goto(URL, wait_until='load')
    pg.wait_for_timeout(1200)

    # 1. 홈
    check('title', '호라타이' in pg.title(), pg.title())
    check('home active', pg.is_visible('#screen-home'))
    check('hero art loaded', pg.eval_on_selector('.hero-bg', 'e => e.complete && e.naturalWidth > 0'), pg.eval_on_selector('.hero-bg', 'e => e.naturalWidth'))
    check('home report cards = 5', pg.locator('#homeReports .report-card').count() == 5, pg.locator('#homeReports .report-card').count())
    check('home mode cards = 3', pg.locator('#screen-home .mode-card').count() == 3)
    check('mobile no horizontal overflow', pg.evaluate('document.documentElement.scrollWidth - window.innerWidth') <= 2)
    pg.screenshot(path=os.path.join(OUT, 'horathai-home.png'))

    # 2. 차트 입력
    pg.click('#screen-home .mode-card[data-go="chart"]')
    pg.wait_for_timeout(300)
    check('chart input visible', pg.is_visible('#chartInput'))
    pg.fill('#chartName', '형선')
    pg.fill('#chartDate', '1981-11-17')
    pg.select_option('#chartHour', '8')
    pg.select_option('#chartMinute', '30')
    pg.click('#chartGender .chip[data-g="M"]')
    check('city default 서울', '서울' in pg.inner_text('#chartCityLabel'), pg.inner_text('#chartCityLabel'))
    # 도시 검색: 방콕 선택 후 다시 서울
    pg.click('#chartCityBtn')
    pg.fill('#chartCitySearch', '방콕')
    pg.wait_for_timeout(200)
    check('city search finds 방콕', pg.locator('#chartCityOptions button').count() >= 1 and '방콕' in pg.inner_text('#chartCityOptions'))
    pg.click('#chartCityOptions button[data-city="bangkok"]')
    pg.wait_for_timeout(150)
    check('city changed to 방콕', '방콕' in pg.inner_text('#chartCityLabel'), pg.inner_text('#chartCityLabel'))
    pg.click('#chartCityBtn'); pg.fill('#chartCitySearch', '서울'); pg.wait_for_timeout(150)
    pg.click('#chartCityOptions button[data-city="seoul"]'); pg.wait_for_timeout(150)
    check('city back to 서울', '서울' in pg.inner_text('#chartCityLabel'))

    pg.click('#chartSubmit')
    pg.wait_for_timeout(1200)
    check('chart result visible', pg.is_visible('#chartResult'))
    summ = pg.inner_text('#chartSummary')
    check('summary shows 락나/탄누락/탄누셋', all(k in summ for k in ['락나', '탄누락', '탄누셋', '태어난 요일']), summ[:120])
    check('planet rows = 10', pg.locator('#chartPlanets .planet-row').count() == 10)
    ptxt = pg.inner_text('#chartPlanets')
    check('10 planets include 므릿따유 & 케투', '므릿따유' in ptxt and '케투' in ptxt and '라후' in ptxt)
    check('free sections present', all(k in pg.inner_text('#chartFree') for k in ['탄누락', '탄누셋', '재물의 그릇', '일과 명예의 방향', '사랑과 인연의 결', '년의 흐름', '10년 대운']))
    check('month chart 12 bars', pg.locator('#chartFree .mchart .m').count() == 12, pg.locator('#chartFree .mchart .m').count())
    check('dayun chart 8 bars', pg.locator('#dayunCard .dayun-chart .d').count() == 8, pg.locator('#dayunCard .dayun-chart .d').count())
    check('dayun list 8 items', pg.locator('#dayunCard .dayun-item').count() == 8)
    check('Phaser booted (CANVAS)', pg.evaluate("() => !!(window.__horathaiPhaser && window.__horathaiPhaser.canvas && window.Phaser)"), pg.evaluate("() => window.__horathaiPhaser && window.__horathaiPhaser.renderer && window.__horathaiPhaser.renderer.type"))
    check('Phaser renderer is CANVAS(1)', pg.evaluate("() => window.__horathaiPhaser.renderer.type") == 1, pg.evaluate("() => window.__horathaiPhaser.renderer.type"))
    check('chart report cards = 5', pg.locator('#chartReports .report-card').count() == 5)
    # 점성가 탭 → 운세 한마디
    box = pg.locator('#astroStage canvas').bounding_box()
    check('astrologer canvas box', box and box['width'] > 250, box)
    pg.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    pg.wait_for_timeout(600)
    check('master tap bubble shown', pg.is_visible('#stageBubble') and len(pg.inner_text('#stageBubble')) > 8, pg.inner_text('#stageBubble')[:80])
    pg.evaluate("() => { const sc=document.querySelector('#screens'); sc.style.scrollBehavior='auto'; sc.scrollTop = 0; }")
    pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(OUT, 'horathai-chart.png'))

    # 3. 유료 리포트 잠금 시트
    pg.locator('#chartReports .report-card[data-report="wealth"]').scroll_into_view_if_needed()
    pg.click('#chartReports .report-card[data-report="wealth"]')
    pg.wait_for_timeout(400)
    check('sheet open', pg.is_visible('#sheetBack.open'))
    check('sheet title wealth', '재물' in pg.inner_text('#sheetTitle'), pg.inner_text('#sheetTitle'))
    check('sheet sample has 3 locked bullets', pg.locator('#sheetSample li').count() == 3)
    check('sheet price 1,900 & 3,800', '1,900' in pg.inner_text('#sheetPrice') and '3,800' in pg.inner_text('#sheetPrice'), pg.inner_text('#sheetPrice'))
    check('sheet pay methods 4', pg.locator('#sheetPay .pay-m').count() == 4)
    pg.click('#sheetPayBtn')
    pg.wait_for_timeout(300)
    check('pay shows PG not connected msg', 'PG' in pg.inner_text('#sheetMsg'), pg.inner_text('#sheetMsg')[:80])
    pg.fill('#sheetPromo', 'WRONGCODE'); pg.click('#sheetPromoBtn'); pg.wait_for_timeout(200)
    check('wrong promo rejected', '올바르지' in pg.inner_text('#sheetMsg'), pg.inner_text('#sheetMsg')[:60])
    pg.fill('#sheetPromo', 'HORATHAI'); pg.click('#sheetPromoBtn')
    pg.wait_for_timeout(600)
    check('report modal opens after promo', pg.is_visible('#reportBack.open'))
    check('report has 6 pages', pg.locator('#reportBody .rv-page').count() == 6, pg.locator('#reportBody .rv-page').count())
    check('report contains month chart', pg.locator('#reportBody .rv-page .mchart .m').count() == 12)
    pg.click('#reportClose'); pg.wait_for_timeout(300)
    check('report closed', not pg.is_visible('#reportBack.open'))
    # 잠금 리포트: match (인연 찾기) — 잠금 해제 후 11페이지
    pg.evaluate('window.Horathai.unlockReport("match")')
    pg.wait_for_timeout(500)
    check('match report 11 pages', pg.locator('#reportBody .rv-page').count() == 11, pg.locator('#reportBody .rv-page').count())
    pg.click('#reportClose'); pg.wait_for_timeout(200)
    pg.evaluate('window.Horathai.unlockReport("career")'); pg.wait_for_timeout(400)
    check('career report 9 pages', pg.locator('#reportBody .rv-page').count() == 9)
    pg.click('#reportClose'); pg.wait_for_timeout(200)
    pg.evaluate('window.Horathai.unlockReport("dayun")'); pg.wait_for_timeout(400)
    check('dayun report 10 pages', pg.locator('#reportBody .rv-page').count() == 10, pg.locator('#reportBody .rv-page').count())
    check('dayun report has dayun chart', pg.locator('#reportBody .dayun-chart .d').count() >= 8)
    pg.click('#reportClose'); pg.wait_for_timeout(200)

    # 4. 궁합
    pg.click('.navbtn[data-nav="compat"]'); pg.wait_for_timeout(300)
    check('compat input visible', pg.is_visible('#compatInput'))
    tip = pg.inner_text('#compatInput')
    check('compat tip mentions 시간 모름·06:00', '시간 모름' in tip and '06:00' in tip and '정오' in tip)
    pg.fill('#caName', '형선'); pg.fill('#cbName', '서연')
    pg.fill('#caDate', '1981-11-17'); pg.fill('#caTime', '08:30')
    pg.fill('#cbDate', '1985-03-14'); pg.fill('#cbTime', '21:10')
    # 시간 모름 체크: 시간 입력 비활성화 + 정오 기준
    pg.click('#cbUnknown'); pg.wait_for_timeout(150)
    check('time-unknown disables time input', pg.is_disabled('#cbTime') and pg.input_value('#cbTime') == '12:00')
    pg.click('#cbUnknown'); pg.wait_for_timeout(150)
    check('time-unknown unchecked restores input', not pg.is_disabled('#cbTime'))
    pg.click('#compatSubmit'); pg.wait_for_timeout(1000)
    check('compat result visible', pg.is_visible('#compatResult'))
    hero = pg.inner_text('#compatHero')
    check('compat hero shows names & /36', '형선' in hero and '서연' in hero and '/ 36' in hero, hero[:80])
    total_txt = pg.inner_text('#compatHero .big').split('/')[0].strip()
    total = float(total_txt)
    check('36 score in range', 0 <= total <= 36, total)
    check('koota 8 items', pg.locator('#compatKoota .ko-item').count() == 8)
    check('koota items include 바쿠트/나디', '바쿠트' in pg.inner_text('#compatKoota') and '나디' in pg.inner_text('#compatKoota'))
    check('weekday wheel svg exists', pg.locator('#compatWheel svg.wheel-svg').count() == 1)
    check('weekday wheel has 8 nodes', pg.locator('#compatWheel svg circle').count() >= 8)
    check('wheel lines 3', pg.locator('#compatWheel .wheel-line').count() == 3)
    check('attraction 5 points + overall', pg.locator('#compatAttract .attr-item').count() == 6, pg.locator('#compatAttract .attr-item').count())
    atxt = pg.inner_text('#compatAttract')
    check('attraction includes 설렘/편안함/긴장', all(k in atxt for k in ['설렘', '편안함', '긴장']))
    check('30-day date chips = 6', pg.locator('#compatDates .date-chip').count() == 6, pg.locator('#compatDates .date-chip').count())
    dt = pg.inner_text('#compatDates')
    check('date picks in next 30 days', dt.count('점') >= 6)
    check('share card has names', '형선' in pg.inner_text('#compatShare') and '서연' in pg.inner_text('#compatShare'))
    pg.click('#shareCopy'); pg.wait_for_timeout(300)
    check('copy toast shown', pg.is_visible('#toast.show'), pg.inner_text('#toast')[:40])
    pg.wait_for_timeout(2800)
    pg.evaluate("() => { const sc=document.querySelector('#screens'); sc.style.scrollBehavior='auto'; sc.scrollTop = 0; }"); pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(OUT, 'horathai-compat.png'))
    # 궁합 → 재회 리포트 (궁합 컨텍스트)
    pg.locator('#compatUpsell [data-report="reunion"]').scroll_into_view_if_needed()
    pg.click('#compatUpsell [data-report="reunion"]'); pg.wait_for_timeout(400)
    check('reunion sheet price 6,900', '6,900' in pg.inner_text('#sheetPrice'), pg.inner_text('#sheetPrice'))
    pg.fill('#sheetPromo', 'HORATHAI'); pg.click('#sheetPromoBtn'); pg.wait_for_timeout(500)
    check('reunion report opens with verdict', pg.is_visible('#reportBack.open') and '재회 가능성' in pg.inner_text('#reportBody'))
    check('reunion report 8 pages', pg.locator('#reportBody .rv-page').count() == 8, pg.locator('#reportBody .rv-page').count())
    pg.click('#reportClose'); pg.wait_for_timeout(200)

    # 5. 오늘
    pg.click('.navbtn[data-nav="today"]'); pg.wait_for_timeout(400)
    check('today hero visible', pg.is_visible('#todayHero') and '요일 색' in pg.inner_text('#todayHero'), pg.inner_text('#todayHero')[:60])
    check('taksa colors 3', pg.locator('#todayColors .tc').count() == 3)
    check('weekday buttons 8', pg.locator('#weekdayGrid .weekday-btn').count() == 8)
    pg.click('#weekdayGrid .weekday-btn[data-wd="5"]'); pg.wait_for_timeout(200)
    check('weekday detail 금요일', '금요일' in pg.inner_text('#weekdayDetail'), pg.inner_text('#weekdayDetail')[:50])
    check('mahabote chart rendered', pg.locator('#mbResult .mb-chart .mb-cell:not(.empty)').count() == 7, pg.locator('#mbResult .mb-chart .mb-cell:not(.empty)').count())
    check('mahabote type text', '미얀마력' in pg.inner_text('#mbResult'))
    pg.screenshot(path=os.path.join(OUT, 'horathai-today.png'))

    # 6. 짧은 뷰포트(iPhone SE·iOS Safari 하단바 가용 높이) 390×660
    pg.set_viewport_size({'width': 390, 'height': 660})
    pg.click('.navbtn[data-nav="chart"]'); pg.wait_for_timeout(400)
    check('short viewport: nav bottom inside viewport', pg.evaluate("() => { const r=document.querySelector('.bottomnav').getBoundingClientRect(); return r.bottom <= window.innerHeight + 1 && r.top < window.innerHeight; }"))
    pg.evaluate("() => { const sc=document.querySelector('#screens'); sc.style.scrollBehavior='auto'; sc.scrollTop = sc.scrollHeight; }")
    pg.wait_for_timeout(300)
    again = pg.evaluate("() => { const r=document.querySelector('#chartAgain').getBoundingClientRect(); return {top:r.top,bottom:r.bottom,h:window.innerHeight}; }")
    check('short viewport: chartAgain button not cut', again['bottom'] <= again['h'] + 1 and again['top'] > 0, again)
    pg.evaluate("() => { const sc=document.querySelector('#screens'); sc.style.scrollBehavior='auto'; sc.scrollTop = 0; }")
    pg.wait_for_timeout(300)
    check('short viewport: astroStage visible & not cut', pg.evaluate("() => { const r=document.querySelector('#astroStage').getBoundingClientRect(); return r.width > 200 && r.bottom <= window.innerHeight + 1; }"))
    pg.screenshot(path=os.path.join(OUT, 'horathai-chart-se660.png'))
    # 궁합 짧은 뷰포트에서 하단까지
    pg.click('.navbtn[data-nav="compat"]'); pg.wait_for_timeout(300)
    pg.evaluate("() => { const sc=document.querySelector('#screens'); sc.style.scrollBehavior='auto'; sc.scrollTop = sc.scrollHeight; }")
    pg.wait_for_timeout(300)
    ag = pg.evaluate("() => { const r=document.querySelector('#compatAgain').getBoundingClientRect(); return {top:r.top,bottom:r.bottom,h:window.innerHeight}; }")
    check('short viewport: compatAgain button not cut', ag['bottom'] <= ag['h'] + 1 and ag['top'] > 0, ag)
    pg.set_viewport_size({'width': 390, 'height': 844})

    # 7. 데스크톱: 중앙 430px 모바일 프레임
    dctx = b.new_context(viewport={'width': 1320, 'height': 900}, locale='ko-KR')
    dpg = dctx.new_page()
    derrs = []
    dpg.on('pageerror', lambda e: derrs.append(str(e)))
    dpg.on('console', lambda m: derrs.append(m.text) if m.type == 'error' else None)
    dpg.goto(URL, wait_until='load'); dpg.wait_for_timeout(900)
    frame = dpg.evaluate("() => { const r=document.querySelector('#app').getBoundingClientRect(); return {w:r.width,l:r.left,r:r.right,vw:window.innerWidth}; }")
    check('desktop centered 430px frame', abs(frame['w'] - 430) <= 1 and abs(frame['l'] - (frame['vw'] - frame['r'])) <= 2, frame)
    dpg.screenshot(path=os.path.join(OUT, 'horathai-home-desktop.png'))
    dctx.close()

    # 8. 콘솔 에러 · 실패 요청
    check('no console/page errors', len(errs) == 0, errs[:4])
    check('no failed requests / 4xx', len(badreq) == 0, badreq[:6])
    check('desktop no errors', len(derrs) == 0, derrs[:3])

    b.close()

fails = [r for r in results if not r[1]]
print(f'\n=== {len(results) - len(fails)}/{len(results)} passed ===')
if fails:
    print('FAILED:', [f[0] for f in fails])
    sys.exit(1)
