#!/usr/bin/env python3
"""호라타이(horathai) 라이브 스모크 — 배포된 URL을 모바일 세로뷰(390×844) + iOS Safari 하단바 가용 높이(390×660)로 확인.

사용법: python3 tools/test_live.py https://horathai.vercel.app/ [suffix]
  · 홈(히어로 아트 200·리포트 5종) → 차트 계산(Phaser 부팅·행성 10·대운 8) → 점성가 탭 → 유료 시트 → 프로모 코드 열람
  · 궁합(36점·8항목·요일 바퀴·끌림 5·30일 날 6·공유) → 오늘(요일 운세·마하보테)
  · 아트 이미지 200 OK · 콘솔 에러 0 · 짧은 뷰포트 하단 버튼 안 잘림
"""
import os
import sys
import time

_VL = '/workspace/vendor-libs/root/usr/lib/x86_64-linux-gnu'
if os.path.isdir(_VL):
    os.environ['LD_LIBRARY_PATH'] = _VL + ':/workspace/vendor-libs/root/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH', '')

from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'https://horathai.vercel.app/'
suffix = sys.argv[2] if len(sys.argv) > 2 else 'live'
OUT = os.environ.get('SHOT_DIR', '/workspace/downloads')
os.makedirs(OUT, exist_ok=True)
fails = []


def check(label, cond, extra=''):
    print(('PASS ' if cond else 'FAIL ') + label + (f' — {extra}' if extra else ''))
    if not cond:
        fails.append(label)


with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', is_mobile=True, has_touch=True, device_scale_factor=2)
    pg = c.new_page()
    errs, bad = [], []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.on('requestfailed', lambda r: bad.append(r.url + ' :: ' + str(r.failure)))
    pg.on('response', lambda r: bad.append(f'{r.status} {r.url}') if r.status >= 400 else None)

    pg.goto(url, wait_until='load')
    pg.wait_for_timeout(1500)
    check('title', '호라타이' in pg.title(), pg.title())
    check('hero art loaded', pg.eval_on_selector('.hero-bg', 'e => e.complete && e.naturalWidth > 0'))
    check('home reports 5', pg.locator('#homeReports .report-card').count() == 5)
    check('all report thumbs loaded', pg.evaluate("() => [...document.querySelectorAll('#homeReports img')].every(i => i.complete && i.naturalWidth > 0)"))
    pg.screenshot(path=os.path.join(OUT, f'horathai-{suffix}-home.png'))

    # 차트
    pg.click('#screen-home .mode-card[data-go="chart"]'); pg.wait_for_timeout(300)
    pg.fill('#chartName', '형선'); pg.fill('#chartDate', '1981-11-17')
    pg.select_option('#chartHour', '8'); pg.select_option('#chartMinute', '30')
    pg.click('#chartSubmit'); pg.wait_for_timeout(1300)
    check('chart result', pg.is_visible('#chartResult'))
    check('10 planet rows', pg.locator('#chartPlanets .planet-row').count() == 10)
    check('Phaser CANVAS booted', pg.evaluate("() => !!(window.__horathaiPhaser && window.__horathaiPhaser.canvas && window.__horathaiPhaser.renderer.type === 1)"))
    check('dayun 8 bars', pg.locator('#dayunCard .dayun-chart .d').count() == 8)
    box = pg.locator('#astroStage canvas').bounding_box()
    pg.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); pg.wait_for_timeout(500)
    check('master tap bubble', pg.is_visible('#stageBubble'))
    pg.evaluate("() => { const sc=document.querySelector('#screens'); sc.style.scrollBehavior='auto'; sc.scrollTop=0; }")
    pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(OUT, f'horathai-{suffix}-chart.png'))

    # 잠금 시트 → 프로모 코드 → 재물 리포트
    pg.locator('#chartReports .report-card[data-report="wealth"]').scroll_into_view_if_needed()
    pg.click('#chartReports .report-card[data-report="wealth"]'); pg.wait_for_timeout(400)
    check('sheet open', pg.is_visible('#sheetBack.open'))
    pg.fill('#sheetPromo', 'HORATHAI'); pg.click('#sheetPromoBtn'); pg.wait_for_timeout(500)
    check('report open 6 pages', pg.is_visible('#reportBack.open') and pg.locator('#reportBody .rv-page').count() == 6)
    pg.click('#reportClose'); pg.wait_for_timeout(200)

    # 궁합
    pg.click('.navbtn[data-nav="compat"]'); pg.wait_for_timeout(300)
    pg.fill('#caName', '형선'); pg.fill('#cbName', '서연')
    pg.fill('#caDate', '1981-11-17'); pg.fill('#caTime', '08:30')
    pg.fill('#cbDate', '1985-03-14'); pg.fill('#cbTime', '21:10')
    pg.click('#compatSubmit'); pg.wait_for_timeout(1000)
    check('compat result', pg.is_visible('#compatResult') and '/ 36' in pg.inner_text('#compatHero'))
    check('koota 8', pg.locator('#compatKoota .ko-item').count() == 8)
    check('wheel svg', pg.locator('#compatWheel svg.wheel-svg').count() == 1)
    check('attraction 6', pg.locator('#compatAttract .attr-item').count() == 6)
    check('date chips 6', pg.locator('#compatDates .date-chip').count() == 6)
    pg.evaluate("() => { const sc=document.querySelector('#screens'); sc.style.scrollBehavior='auto'; sc.scrollTop=0; }")
    pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(OUT, f'horathai-{suffix}-compat.png'))

    # 오늘
    pg.click('.navbtn[data-nav="today"]'); pg.wait_for_timeout(400)
    check('today hero', pg.is_visible('#todayHero') and '요일 색' in pg.inner_text('#todayHero'))
    check('weekday 8', pg.locator('#weekdayGrid .weekday-btn').count() == 8)
    check('mahabote 7', pg.locator('#mbResult .mb-chart .mb-cell:not(.empty)').count() == 7)

    # 짧은 뷰포트
    pg.set_viewport_size({'width': 390, 'height': 660})
    pg.click('.navbtn[data-nav="chart"]'); pg.wait_for_timeout(400)
    pg.evaluate("() => { const sc=document.querySelector('#screens'); sc.style.scrollBehavior='auto'; sc.scrollTop=sc.scrollHeight; }")
    pg.wait_for_timeout(300)
    r = pg.evaluate("() => { const r=document.querySelector('#chartAgain').getBoundingClientRect(); return {top:r.top,bottom:r.bottom,h:window.innerHeight}; }")
    check('short viewport chartAgain not cut', r['bottom'] <= r['h'] + 1 and r['top'] > 0, r)
    check('short viewport nav inside', pg.evaluate("() => { const r=document.querySelector('.bottomnav').getBoundingClientRect(); return r.bottom <= window.innerHeight + 1; }"))

    check('no console/page errors', len(errs) == 0, errs[:4])
    check('no failed requests', len(bad) == 0, bad[:6])
    b.close()

print(f'\n=== live smoke: {"ALL PASS" if not fails else "FAILED " + str(fails)} ===')
sys.exit(1 if fails else 0)
