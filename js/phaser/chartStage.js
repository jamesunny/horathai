// 호라타이 · Phaser 3 무대 — 12궁 천체 차트 휠 + 10행성 + 호라삿 점성가 캐릭터
// Phaser.CANVAS 렌더러 · 모바일 세로뷰 · 점성가/휠 탭 시 운세 한마디 + 별빛 파티클 + 휠 회전.
import { BODIES, BODY_GLYPH, BODY_KO, BODY_NUMBER, SIGN_GLYPH, SIGN } from '../engine/astro.js';

const PLANET_COLOR = {
  sun: 0xffb347, moon: 0xe8e6ff, mars: 0xff6b6b, mercury: 0x6ee7a8, jupiter: 0xffd97a,
  venus: 0x7dd3fc, saturn: 0xb794f6, rahu: 0x9aa3b2, ketu: 0xf9a8d4, uranus: 0x67e8f9,
};

export function bootChartStage(container, opts) {
  const Phaser = window.Phaser;
  if (!Phaser) return null;
  if (window.__horathaiPhaser) {
    try { window.__horathaiPhaser.destroy(true); } catch (e) { /* ignore */ }
    window.__horathaiPhaser = null;
  }
  container.innerHTML = '';

  class StageScene extends Phaser.Scene {
    constructor() { super('stage'); }
    preload() {
      this.load.image('astrologer', 'assets/art/astrologer.webp');
    }
    create() {
      const W = 720, H = 720, cx = W / 2, cy = H / 2;
      const chart = this.registry.get('chart');
      const lines = this.registry.get('lines') || [];
      this.lineIdx = 0;
      this.cameras.main.setBackgroundColor('#0d0a2c');

      // 밤하늘 별
      this.stars = [];
      for (let i = 0; i < 70; i++) {
        const r = Phaser.Math.Between(1, 3);
        const s = this.add.circle(Phaser.Math.Between(0, W), Phaser.Math.Between(0, H), r / 2, 0xffffff, Phaser.Math.FloatBetween(0.25, 0.9));
        this.tweens.add({ targets: s, alpha: 0.15, duration: Phaser.Math.Between(900, 2600), yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 1500) });
        this.stars.push(s);
      }

      // 회전하는 수레바퀴 컨테이너
      this.wheel = this.add.container(cx, cy);
      const R = 300;
      const g = this.add.graphics();
      // 바깥 원과 궁 분할선
      g.lineStyle(4, 0xf2c86b, 0.95); g.strokeCircle(0, 0, R);
      g.lineStyle(2, 0xd9a441, 0.8); g.strokeCircle(0, 0, R - 46);
      g.lineStyle(2, 0xd9a441, 0.55); g.strokeCircle(0, 0, R - 92);
      g.lineStyle(1.5, 0xf2c86b, 0.35); g.strokeCircle(0, 0, R - 152);
      for (let i = 0; i < 12; i++) {
        const a = (i * 30 - 90) * Math.PI / 180;
        g.lineStyle(2, 0xf2c86b, 0.55);
        g.lineBetween(Math.cos(a) * (R - 48), Math.sin(a) * (R - 48), Math.cos(a) * R, Math.sin(a) * R);
        // 궁 호(弧)
        g.lineStyle(1.5, 0xd9a441, 0.3);
        g.beginPath();
        g.arc(0, 0, R - 92, (i * 30 - 90) * Math.PI / 180, ((i + 1) * 30 - 90) * Math.PI / 180);
        g.strokePath();
      }
      this.wheel.add(g);

      // 12궁 별자리 글리프
      for (let i = 0; i < 12; i++) {
        const a = (i * 30 + 15 - 90) * Math.PI / 180;
        const t = this.add.text(Math.cos(a) * (R - 24), Math.sin(a) * (R - 24), SIGN_GLYPH[i], {
          fontFamily: 'Segoe UI Symbol, Arial Unicode MS, Arial, sans-serif', fontSize: '34px', color: '#f2c86b',
        }).setOrigin(0.5);
        this.wheel.add(t);
        const nm = this.add.text(Math.cos(a) * (R - 70), Math.sin(a) * (R - 70), String(i + 1), {
          fontFamily: 'Arial, sans-serif', fontSize: '16px', color: '#b9b2d8',
        }).setOrigin(0.5);
        this.wheel.add(nm);
      }

      // 10행성 마커 — 같은 별자리에 몰린 별은 바깥/안쪽으로 번갈아 배치해 겹침을 줄인다
      this.markers = [];
      if (chart && chart.bodies) {
        const sorted = [...BODIES].sort((x, y) => chart.bodies[x].longitude - chart.bodies[y].longitude);
        // 같은 별자리 근처에 몰린 별들은 각도만 살짝씩 옮겨 겹침을 줄인다
        const clusters = [];
        for (const b of sorted) {
          const lon = chart.bodies[b].longitude;
          const last = clusters[clusters.length - 1];
          if (last && lon - last[last.length - 1].lon < 560) last.push({ b, lon }); else clusters.push([{ b, lon }]);
        }
        const offsets = {};
        for (const cl of clusters) {
          cl.forEach((it, i) => { offsets[it.b] = (i - (cl.length - 1) / 2) * 3.4; });
        }
        for (const b of sorted) {
          const p = chart.bodies[b];
          const lon = p.longitude;
          const a = (((lon / SIGN) * 30 + offsets[b]) - 90) * Math.PI / 180;
          const rrFinal = R - 124;
          const col = PLANET_COLOR[b] || 0xf2c86b;
          const c = this.add.container(Math.cos(a) * rrFinal, Math.sin(a) * rrFinal);
          const halo = this.add.circle(0, 0, 21, col, 0.22);
          const disc = this.add.circle(0, 0, 15, 0x171243, 0.98);
          disc.setStrokeStyle(2.5, col, 1);
          const gl = this.add.text(0, 0, BODY_GLYPH[b], {
            fontFamily: 'Segoe UI Symbol, Arial Unicode MS, Arial, sans-serif', fontSize: '20px', color: '#fff3d3',
          }).setOrigin(0.5);
          const num = this.add.text(0, 25, String(BODY_NUMBER[b]), {
            fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#f2c86b', fontStyle: 'bold',
          }).setOrigin(0.5);
          c.add([halo, disc, gl, num]);
          this.wheel.add(c);
          this.markers.push(c);
          this.tweens.add({ targets: halo, scale: 1.5, alpha: 0.05, duration: 1500 + (BODY_NUMBER[b] * 90), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }
      }

      // 수레바퀴를 천천히 회전
      this.wheelSpin = this.tweens.add({ targets: this.wheel, angle: 360, duration: 140000, repeat: -1 });

      // 가운데 점성가 메달리온
      this.master = this.add.container(cx, cy);
      const ringOuter = this.add.circle(0, 0, 132, 0x0b0826, 1);
      ringOuter.setStrokeStyle(5, 0xf2c86b, 1);
      const ring2 = this.add.circle(0, 0, 122, 0x0b0826, 0);
      ring2.setStrokeStyle(2, 0xd9a441, 0.8);
      this.master.add([ringOuter, ring2]);
      if (this.textures.exists('astrologer')) {
        const img = this.add.image(0, 0, 'astrologer').setDisplaySize(244, 244);
        const maskG = this.make.graphics({ x: 0, y: 0, add: false });
        maskG.fillStyle(0xffffff, 1); maskG.fillCircle(cx, cy, 120);
        img.setMask(maskG.createGeometryMask());
        this.master.add(img);
      } else {
        this.master.add(this.add.text(0, 0, '🔮', { fontSize: '70px' }).setOrigin(0.5));
      }
      // 점성가 위 별 장식
      for (let i = 0; i < 8; i++) {
        const a = (i * 45 - 90) * Math.PI / 180;
        const st = this.add.text(Math.cos(a) * 150, Math.sin(a) * 150, '✦', { fontSize: '16px', color: '#ffe9b0' }).setOrigin(0.5).setAlpha(0.85);
        this.master.add(st);
        this.tweens.add({ targets: st, alpha: 0.25, scale: 0.8, duration: 1200 + i * 120, yoyo: true, repeat: -1 });
      }

      // 상호작용 — 점성가/휠 탭
      const hit = this.add.circle(cx, cy, 150, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => this.onTap());
      const hitRing = this.add.circle(cx, cy, 300, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hitRing.on('pointerdown', () => this.onTap());

      // 탭하면 나타나는 운세 말풍선은 DOM(#stageBubble)이 담당 — 캔버스는 별빛 파티클과 휠 회전만.
      this.lineIdx = 0;
      this.registry.set('lines', lines);
      this.registry.set('onTap', opts && opts.onMasterTap);
    }
    onTap() {
      const lines = this.registry.get('lines') || [];
      const cb = this.registry.get('onTap');
      const line = lines.length ? lines[this.lineIdx % lines.length] : '별이 조용히 빛나고 있어요.';
      this.lineIdx++;
      // 별빛 파티클
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 120;
        const p = this.add.text(360, 360, i % 2 ? '✦' : '✧', { fontSize: (12 + Math.random() * 14) + 'px', color: i % 3 ? '#ffe9b0' : '#7bf0c8' }).setOrigin(0.5);
        this.tweens.add({ targets: p, x: 360 + Math.cos(a) * d, y: 360 + Math.sin(a) * d, alpha: 0, scale: 0.2, duration: 800 + Math.random() * 500, onComplete: () => p.destroy() });
      }
      // 휠 빠른 회전
      this.tweens.add({ targets: this.wheel, angle: '+=180', duration: 900, ease: 'Cubic.easeOut' });
      this.master.setScale(1.06);
      this.tweens.add({ targets: this.master, scale: 1, duration: 320, ease: 'Back.easeOut' });
      this.registry.set('taps', (this.registry.get('taps') || 0) + 1);
      if (cb) cb(line, this.lineIdx - 1);
    }
  }

  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    width: 720,
    height: 720,
    parent: container,
    backgroundColor: '#0d0a2c',
    transparent: false,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: 720, height: 720 },
    scene: [StageScene],
    banner: false,
    audio: { noAudio: true },
  });
  game.registry.set('chart', opts && opts.chart);
  game.registry.set('lines', (opts && opts.lines) || []);
  game.registry.set('onTap', opts && opts.onMasterTap);
  window.__horathaiPhaser = game;
  return game;
}
