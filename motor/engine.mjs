import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const QS = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
export const W = +(QS.get('w') || 1080), H = +(QS.get('h') || 1920);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- deterministic random
let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed & 0xffffff) / 0xffffff; };

// ---------- textures
function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function fabric(g, w, h, col, amt = 0.07) {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 6; i++) {
    g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${amt * rnd()})` : `rgba(0,0,0,${amt * rnd()})`;
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 2);
  }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(1, 'rgba(0,0,0,.16)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
function denim(g, w, h, col = '#31466e') {
  fabric(g, w, h, col, 0.16);
  const r = g.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h * 0.45, w * 0.6);
  r.addColorStop(0, 'rgba(200,215,240,.38)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(235,200,120,.7)'; g.lineWidth = 2; g.setLineDash([6, 4]);
  g.strokeRect(6, 6, w - 12, h - 12); g.setLineDash([]);
  g.fillStyle = 'rgba(10,15,30,.35)'; g.fillRect(0, h - 14, w, 14);
}
const PRINTS = {
  plain() { },
  zip(g, w, h, o) {
    g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.moveTo(w * .36, 0); g.lineTo(w * .64, 0); g.lineTo(w * .5, h * .3); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .5, h * .3); g.lineTo(w * .5, h); g.stroke();
    g.fillStyle = o.accent || '#fff'; star(g, w * .27, h * .52, 26);
    g.strokeStyle = o.accent || '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(w * .72, h * .55, 22, .3, 4.6); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h - 22, w, 22);
  },
  star(g, w, h, o) { g.fillStyle = o.accent || '#ffe14d'; star(g, w / 2, h * .48, 60); },
  planet(g, w, h, o) {
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${rnd()})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.fillStyle = '#ffb347'; g.beginPath(); g.arc(w / 2, h * .5, 44, 0, 7); g.fill();
    g.strokeStyle = '#fff2c9'; g.lineWidth = 8; g.beginPath(); g.ellipse(w / 2, h * .5, 74, 18, -.4, 0, 7); g.stroke();
  },
  plaid(g, w, h, o) {
    g.fillStyle = 'rgba(255,255,255,.22)'; for (let x = 0; x < w; x += 44) g.fillRect(x, 0, 14, h);
    g.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < h; y += 44) g.fillRect(0, y, w, 14);
    g.fillStyle = 'rgba(0,0,0,.2)'; for (let x = 22; x < w; x += 44) g.fillRect(x, 0, 4, h);
    g.fillStyle = '#e9e9e9'; g.fillRect(w * .4, 0, w * .2, h);
  },
  stripes(g, w, h, o) { g.fillStyle = o.accent || '#222'; for (let y = 14; y < h; y += 46) g.fillRect(0, y, w, 20); },
  heart(g, w, h, o) {
    g.fillStyle = o.accent || '#fff'; const x = w / 2, y = h * .42, s = 3.2; g.beginPath(); g.moveTo(x, y + 22 * s);
    g.bezierCurveTo(x - 30 * s, y, x - 14 * s, y - 16 * s, x, y - 2 * s); g.bezierCurveTo(x + 14 * s, y - 16 * s, x + 30 * s, y, x, y + 22 * s); g.fill();
  },
  apron(g, w, h, o) { g.fillStyle = '#fff'; g.fillRect(w * .2, h * .12, w * .6, h); g.fillRect(w * .28, 0, 12, h * .2); g.fillRect(w * .72 - 12, 0, 12, h * .2); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 3; g.strokeRect(w * .36, h * .5, w * .28, h * .3); },
  chief(g, w, h, o) { g.fillStyle = '#e8d44a'; g.fillRect(0, h * .3, w, 20); g.fillRect(0, h * .78, w, 20); g.fillStyle = '#c9c9c9'; g.fillRect(0, h * .3 + 6, w, 8); g.fillRect(0, h * .78 + 6, w, 8); g.fillStyle = '#111'; g.fillRect(w * .48, 0, 8, h); },
  cardigan(g, w, h, o) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w * .3, 0); g.lineTo(w * .7, 0); g.lineTo(w * .5, h * .6); g.fill(); g.fillStyle = '#333'; for (let y = h * .65; y < h; y += 26) { g.beginPath(); g.arc(w * .5, y, 5, 0, 7); g.fill(); } },
};
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }

const FACES = {};
function faceTex(skin, name) {
  const key = skin + name; if (FACES[key]) return FACES[key];
  return FACES[key] = tex(256, 256, (g, w, h) => {
    g.fillStyle = skin; g.fillRect(0, 0, w, h);
    const ex1 = 84, ex2 = 172, ey = 112; g.lineCap = 'round'; g.lineJoin = 'round';
    const eye = (x, rx = 13, ry = 19) => { g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, ey - 7, 4.5, 0, 7); g.fill(); };
    const big = (x, px = 0, py = 0) => { g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.arc(x, ey, 27, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(x + px, ey + py, 10, 0, 7); g.fill(); };
    const line = (pts, lw = 7) => { g.strokeStyle = '#111'; g.lineWidth = lw; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
    const arc = (y, r, up, lw = 7) => { g.strokeStyle = '#111'; g.lineWidth = lw; g.beginPath(); up ? g.arc(128, y + r, r, Math.PI * 1.2, Math.PI * 1.8) : g.arc(128, y - r, r, Math.PI * .2, Math.PI * .8); g.stroke(); };
    const mouthO = (rx, ry, y = 182) => { g.fillStyle = '#5a1a1a'; g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.ellipse(128, y, rx, ry, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e8707a'; g.beginPath(); g.ellipse(128, y + ry * .45, rx * .6, ry * .4, 0, 0, 7); g.fill(); };
    switch (name) {
      case 'neutral': eye(ex1); eye(ex2); line([108, 182, 148, 182]); break;
      case 'smile': eye(ex1); eye(ex2); arc(196, 40, false); break;
      case 'open': eye(ex1); eye(ex2); mouthO(17, 14); break;
      case 'shock': big(ex1); big(ex2); mouthO(22, 26, 190); break;
      case 'shockup': big(ex1, 0, -12); big(ex2, 0, -12); mouthO(16, 16, 190); break;
      case 'shockdown': big(ex1, 0, 13); big(ex2, 0, 13); mouthO(18, 20, 194); break;
      case 'sad': eye(ex1); eye(ex2); line([62, 78, 100, 88], 6); line([194, 78, 156, 88], 6); arc(176, 34, true); break;
      case 'scared': big(ex1, 0, 8); big(ex2, 0, 8); line([60, 66, 104, 76], 6); line([196, 66, 152, 76], 6); line([100, 188, 114, 180, 128, 188, 142, 180, 156, 188], 6); break;
      case 'closed': line([66, 116, 84, 104, 102, 116]); line([154, 116, 172, 104, 190, 116]); arc(196, 40, false); break;
      case 'shut': line([66, 112, 102, 112]); line([154, 112, 190, 112]); line([112, 184, 144, 184]); break;
      case 'shout': line([64, 98, 100, 112, 64, 126]); line([192, 98, 156, 112, 192, 126]); mouthO(34, 36, 186);
        g.fillStyle = '#7fd4ff'; g.beginPath(); g.ellipse(52, 140, 7, 12, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(204, 140, 7, 12, 0, 0, 7); g.fill(); break;
      case 'smug': eye(ex1); eye(ex2); g.fillStyle = skin; g.fillRect(60, 86, 140, 24); line([66, 110, 104, 110], 6); line([152, 110, 190, 110], 6); line([104, 184, 132, 188, 156, 174]); break;
      case 'tape': eye(ex1); eye(ex2); line([62, 80, 100, 90], 6); line([194, 80, 156, 90], 6); g.fillStyle = '#c9c9c9'; g.strokeStyle = '#888'; g.lineWidth = 3;
        g.save(); g.translate(128, 184); g.rotate(.35); g.fillRect(-62, -13, 124, 26); g.strokeRect(-62, -13, 124, 26); g.rotate(-.7); g.fillRect(-62, -13, 124, 26); g.strokeRect(-62, -13, 124, 26); g.restore(); break;
      case 'grin': eye(ex1); eye(ex2); g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.moveTo(88, 168); g.lineTo(168, 168); g.quadraticCurveTo(128, 222, 88, 168); g.fill(); g.stroke(); break;
      case 'x': line([68, 96, 100, 128]); line([100, 96, 68, 128]); line([156, 96, 188, 128]); line([188, 96, 156, 128]); line([104, 186, 116, 178, 128, 186, 140, 178, 152, 186], 6); break;
    }
  });
}

const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.72, metalness: 0 }, o));
export function box(w, h, d, col, r = 0) {
  const g = r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, col instanceof THREE.Material || Array.isArray(col) ? col : std({ color: col }));
  m.castShadow = m.receiveShadow = true; return m;
}
function sph(r, col, o = {}) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), std(Object.assign({ color: col }, o))); m.castShadow = m.receiveShadow = true; return m; }

// ---------- hair
function hair(style, col) {
  const g = new THREE.Group(); const M = std({ color: col, roughness: .85 });
  const cap = (sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.80, 24, 16, 0, Math.PI * 2, 0, Math.PI * .56), M); m.scale.set(sx, sy, sz); m.position.set(0, .66, -.10); m.rotation.x = -.42; m.castShadow = true; g.add(m); return m; };
  const tuft = (x, y, z, w, h, d, rx = 0, rz = 0) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * .45), M); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; g.add(m); return m; };
  const ball = (x, y, z, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), M); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  if (style === 'messy') { cap(1, 1.02, 1); tuft(-.38, 1.17, .5, .42, .3, .34, .2, .35); tuft(0, 1.22, .54, .5, .3, .34, .2, -.1); tuft(.4, 1.16, .48, .42, .3, .34, .2, -.4); tuft(-.66, .78, .1, .2, .6, .7, 0, .1); tuft(.66, .78, .1, .2, .6, .7, 0, -.1); tuft(.2, 1.42, 0, .3, .3, .3, 0, .5); tuft(-.25, 1.4, -.2, .3, .3, .3, 0, -.5); }
  else if (style === 'swoop') { cap(1, 1.05, 1); tuft(.12, 1.12, .52, .95, .4, .4, .25, .22); tuft(-.5, .98, .5, .36, .36, .3, .2, .5); tuft(-.67, .7, .05, .2, .7, .8); tuft(.67, .7, .05, .2, .7, .8); }
  else if (style === 'pig') { cap(1, 1, 1); tuft(0, 1.08, .55, 1.0, .3, .3, .25); ball(-.98, .8, -.1, .36); ball(.98, .8, -.1, .36); const t1 = ball(-.72, .9, -.1, .13), t2 = ball(.72, .9, -.1, .13); t1.material = t2.material = std({ color: '#ff5fa2' }); }
  else if (style === 'bun') { cap(1, 1, 1); ball(0, 1.5, -.3, .36); tuft(0, 1.06, .55, 1.0, .26, .3, .25); tuft(-.67, .65, 0, .2, .8, .8); tuft(.67, .65, 0, .2, .8, .8); }
  else if (style === 'long') { cap(1.02, 1.02, 1.02); tuft(0, .2, -.66, 1.4, 1.7, .25); tuft(-.7, .35, -.1, .2, 1.4, .9); tuft(.7, .35, -.1, .2, 1.4, .9); tuft(-.3, 1.08, .55, .6, .3, .3, .2, .25); tuft(.3, 1.08, .55, .6, .3, .3, .2, -.25); }
  else if (style === 'flat') { cap(1, .95, 1); tuft(0, 1.1, .5, 1.1, .22, .3, .3); }
  else if (style === 'curly') { cap(1, 1, 1); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; ball(Math.cos(a) * .62, 1.12 + (i % 2) * .16, Math.sin(a) * .58 - .05, .3); } ball(0, 1.45, -.05, .42); }
  else if (style === 'chef') { const b = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .5, 24), std({ color: '#fff' })); b.position.y = 1.4; g.add(b); const p = ball(0, 1.95, 0, .78); p.material = b.material; p.scale.y = .7; b.castShadow = true; }
  else if (style === 'helmet') { const R = std({ color: '#d92b2b', roughness: .4 }); const d = new THREE.Mesh(new THREE.SphereGeometry(.84, 24, 16, 0, 6.3, 0, 1.6), R); d.position.y = .82; g.add(d); const br = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.12, .1, 28), R); br.position.set(0, .86, -.1); g.add(br); const bd = box(.3, .34, .1, '#f2c230'); bd.position.set(0, 1.25, .8); g.add(bd); d.castShadow = br.castShadow = true; }
  return g;
}

// ---------- Actor
export class Actor {
  constructor(o) {
    this.o = o; const skin = o.skin || '#f7d2ab';
    const root = this.root = new THREE.Group(); const s = o.scale || 1; root.scale.setScalar(s);
    const inner = this.inner = new THREE.Group(); root.add(inner);
    const up = this.up = new THREE.Group(); up.position.y = 2; inner.add(up);
    const shirtSide = std({ map: tex(128, 128, (g, w, h) => fabric(g, w, h, o.shirt)) });
    const shirtFront = std({ map: tex(256, 256, (g, w, h) => { fabric(g, w, h, o.shirt); (PRINTS[o.print || 'plain'])(g, w, h, o); }) });
    const torso = box(2, 2, 1, [shirtSide, shirtSide, shirtSide, shirtSide, shirtFront, shirtSide], .07); torso.position.y = 1; up.add(torso);
    const head = this.head = new THREE.Group(); head.position.y = 2.0; up.add(head);
    const sk = std({ color: skin });
    this.faceMat = std({ map: faceTex(skin, 'neutral') }); this.skin = skin;
    const hm = box(1.36, 1.26, 1.3, [sk, sk, sk, sk, this.faceMat, sk], .36); hm.position.y = .66; head.add(hm);
    const nk = box(.5, .2, .5, sk); nk.position.y = .02; head.add(nk);
    if (o.hair) head.add(hair(o.hair, o.hairCol || '#4a3020'));
    if (o.glasses) { const G = std({ color: '#222' }); for (const x of [-.32, .32]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.2, .035, 8, 20), G); r.position.set(x, .74, .66); head.add(r); } const b = box(.26, .04, .04, G); b.position.set(0, .76, .66); head.add(b); }
    const sleeve = o.short ? .45 : .8;
    const armT = tex(64, 128, (g, w, h) => { fabric(g, w, h, o.sleeve || o.shirt); g.fillStyle = skin; g.fillRect(0, h * sleeve, w, h); if (!o.short) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h * sleeve - 8, w, 8); } });
    const aS = std({ map: armT }), aTop = std({ color: o.sleeve || o.shirt });
    this.arm = {};
    for (const [k, x] of [['l', 1.5], ['r', -1.5]]) {
      const gp = new THREE.Group(); gp.position.set(x, 1.72, 0); up.add(gp);
      const m = box(.96, 2, .96, [aS, aS, aTop, sk, aS, aS], .07); m.position.y = -.72; gp.add(m);
      const hp = new THREE.Object3D(); hp.position.y = -1.7; gp.add(hp); this.arm[k] = gp; gp.hp = hp;
    }
    const pantT = tex(128, 256, (g, w, h) => { o.denim === false ? fabric(g, w, h, o.pants) : denim(g, w, h, o.pants || '#31466e'); g.fillStyle = o.shoe || '#222'; g.fillRect(0, h * .88, w, h); });
    const pS = std({ map: pantT }), pB = std({ color: o.shoe || '#222' });
    this.leg = {};
    for (const [k, x] of [['l', .5], ['r', -.5]]) {
      const gp = new THREE.Group(); gp.position.set(x, 2, 0); inner.add(gp);
      const m = box(.98, 2, .98, [pS, pS, pS, pB, pS, pS], .06); m.position.y = -1; gp.add(m); this.leg[k] = gp;
    }
    root.visible = false;
  }
  reset() { this.root.visible = false; this.root.position.set(0, 0, 0); this.root.rotation.set(0, 0, 0); this.inner.rotation.set(0, 0, 0); this.inner.position.set(0, 0, 0); this.pose({}); this.face('neutral'); return this; }
  at(x, z, ry = 0, y = 0) { this.root.visible = true; this.root.position.set(x, y, z); this.root.rotation.y = ry; return this; }
  face(n) { this.faceMat.map = faceTex(this.skin, n); return this; }
  talk(t, a = 'open', b = 'neutral') { return this.face(Math.sin(t * 22) > -0.1 ? a : b); }
  pose(p) {
    const d = Object.assign({ la: 0, ra: 0, laz: 0, raz: 0, ll: 0, rl: 0, lean: 0, roll: 0, hx: 0, hy: 0, hz: 0, tilt: 0, twist: 0 }, p);
    this.arm.l.rotation.set(-d.la, 0, d.laz); this.arm.r.rotation.set(-d.ra, 0, -d.raz);
    this.leg.l.rotation.set(-d.ll, 0, 0); this.leg.r.rotation.set(-d.rl, 0, 0);
    this.up.rotation.set(d.lean, d.twist, d.roll); this.head.rotation.set(d.hx, d.hy, d.hz);
    this.inner.rotation.x = d.tilt; return this;
  }
  walk(t, amp = .75, f = 9, extra = {}) { const s = Math.sin(t * f) * amp; this.inner.position.y = Math.abs(Math.cos(t * f)) * .12; return this.pose(Object.assign({ la: s, ra: -s, ll: -s, rl: s }, extra)); }
  sit(extra = {}) { this.inner.position.y = -.85; return this.pose(Object.assign({ ll: 1.5, rl: 1.5 }, extra)); }
  hand(k) { this.root.updateMatrixWorld(true); return this.arm[k].hp.getWorldPosition(V3()); }
  headPos() { this.root.updateMatrixWorld(true); return this.head.getWorldPosition(V3()); }
}

// ---------- kitten
export class Kitten {
  constructor(col = '#fbfbfb') {
    const g = this.root = new THREE.Group(); const Wm = std({ color: col }), P = std({ color: '#ffb3c7' });
    const body = box(.7, .6, 1.1, Wm, .12); body.position.y = .55; g.add(body);
    const fT = (n) => tex(128, 128, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = '#222'; c.lineWidth = 6; c.lineCap = 'round';
      if (n === 'x') { for (const x of [38, 90]) { c.beginPath(); c.moveTo(x - 10, 42); c.lineTo(x + 10, 62); c.moveTo(x + 10, 42); c.lineTo(x - 10, 62); c.stroke(); } }
      else if (n === 'shock') { for (const x of [38, 90]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, 52, 17, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#222'; c.beginPath(); c.arc(x, 58, 6, 0, 7); c.fill(); } }
      else { for (const x of [38, 90]) { c.beginPath(); c.ellipse(x, 52, 8, 11, 0, 0, 7); c.fill(); } }
      c.fillStyle = '#ff8fab'; c.beginPath(); c.moveTo(58, 74); c.lineTo(70, 74); c.lineTo(64, 82); c.fill(); c.lineWidth = 4; c.strokeStyle = '#222'; c.beginPath(); n === 'shock' ? c.ellipse(64, 96, 7, 9, 0, 0, 7) : (c.moveTo(54, 90), c.quadraticCurveTo(59, 97, 64, 89), c.quadraticCurveTo(69, 97, 74, 90)); c.stroke(); });
    this.faces = { n: fT('n'), x: fT('x'), shock: fT('shock') }; this.fm = std({ map: this.faces.n });
    const head = this.head = box(.8, .7, .7, [Wm, Wm, Wm, Wm, this.fm, Wm], .14); head.position.set(0, 1.0, .65); g.add(head);
    for (const x of [-.26, .26]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.17, .3, 4), Wm); e.position.set(x, 1.45, .65); e.castShadow = true; g.add(e); const e2 = new THREE.Mesh(new THREE.ConeGeometry(.09, .18, 4), P); e2.position.set(x, 1.42, .72); g.add(e2); }
    for (const x of [-.22, .22]) for (const z of [-.35, .35]) { const l = box(.2, .32, .2, Wm, .05); l.position.set(x, .16, z); g.add(l); }
    const tail = this.tail = box(.14, .8, .14, Wm, .06); tail.position.set(0, 1.0, -.6); tail.rotation.x = -.5; g.add(tail);
    g.visible = false;
  }
  reset() { this.root.visible = false; this.root.rotation.set(0, 0, 0); this.root.scale.setScalar(1); this.fm.map = this.faces.n; }
  at(x, y, z, ry = 0) { this.root.visible = true; this.root.position.set(x, y, z); this.root.rotation.y = ry; return this; }
  face(n) { this.fm.map = this.faces[n]; return this; }
}

// ---------- world
const SEASONS = {
  summer: { ground: '#30dc5c', canopy: '#1fbf55', hill: '#49cf6c', sky: ['#1f7ff0', '#3f9cf5', '#a9d8ff'] },
  autumn: { ground: '#9bd648', canopy: '#f28a2a', hill: '#d6b84c', sky: ['#2a78e0', '#58a6f2', '#ffe6c4'] },
  winter: { ground: '#eef4ff', canopy: '#9fe0c8', hill: '#ffffff', sky: ['#4f96ea', '#86bdf6', '#e6f2ff'] },
  candy: { ground: '#5fe0a6', canopy: '#ff8fc8', hill: '#8fe6c0', sky: ['#4a8cf5', '#7fb0ff', '#ffd6ee'] },
};
export function build(canvas, cfg = {}) {
  const SE = SEASONS[cfg.season] || SEASONS.summer; const KIND = cfg.thing || 'balloon'; const PLACE = cfg.place || 'tower';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(55, W / H, .1, 900);
  // sky dome
  const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, SE.sky[0]); gr.addColorStop(.42, SE.sky[1]); gr.addColorStop(.52, SE.sky[2]); gr.addColorStop(1, SE.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
  scene.add(sky);
  const hemi = new THREE.HemisphereLight('#e8f2ff', '#9fd0a0', 2.0); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff8ea', 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const sunDir = V3(9, 15, 11).normalize();
  const setSun = (c, size = 30) => { sun.target.position.copy(c); sun.position.copy(c).addScaledVector(sunDir, 120); const s = sun.shadow.camera; s.left = -size; s.right = size; s.top = size; s.bottom = -size; s.near = 10; s.far = 260; s.updateProjectionMatrix(); };

  // ----- town
  const town = new THREE.Group(); scene.add(town);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), std({ color: SE.ground, roughness: .9 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; town.add(ground);
  const road = box(1400, .12, 9, '#8f8ea6'); road.position.set(0, 0.02, 17); town.add(road);
  const walk = box(1400, .2, 2.4, '#d9d9e3'); walk.position.set(0, 0.05, 11.2); town.add(walk);
  const house = (x, z, w, h, d, wall, roofC, ry = 0) => {
    const g = new THREE.Group(); const b = box(w, h, d, wall); b.position.y = h / 2; g.add(b);
    const sh = new THREE.Shape(); sh.moveTo(-w / 2 - .8, 0); sh.lineTo(w / 2 + .8, 0); sh.lineTo(0, h * .55); sh.closePath();
    const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d + 1.2, bevelEnabled: false }), std({ color: roofC })); rf.position.set(0, h, -d / 2 - .6); rf.castShadow = rf.receiveShadow = true; g.add(rf);
    const door = box(2.4, 4.6, .2, '#f4f4f4'); door.position.set(-w * .18, 2.3, d / 2 + .05); g.add(door);
    const kn = sph(.14, '#e8c84a'); kn.position.set(-w * .18 + .8, 2.3, d / 2 + .2); g.add(kn);
    const win = box(2.6, 2.4, .2, '#bfe6ff'); win.position.set(w * .24, h * .58, d / 2 + .05); g.add(win);
    const wf = box(3.0, .3, .3, '#fff'); wf.position.set(w * .24, h * .58 - 1.3, d / 2 + .1); g.add(wf);
    g.position.set(x, 0, z); g.rotation.y = ry; town.add(g); return g;
  };
  house(-17, -24, 14, 9, 11, '#16c7f0', '#e0a070'); house(1, -27, 12, 7.5, 10, '#f3f3f3', '#b9b9c4'); house(18, -24, 14, 10, 11, '#f5853b', '#d6336c');
  house(-42, -30, 16, 9, 12, '#f7d154', '#7a5cd6'); house(-30, -58, 14, 16, 12, '#a8b86a', '#8a6a4a'); house(8, -60, 16, 11, 12, '#ff9ecb', '#e0a070'); house(34, -62, 14, 14, 12, '#7ad6c0', '#d6336c');
  house(-70, -50, 16, 10, 12, '#f5853b', '#b9b9c4'); house(70, -40, 16, 11, 12, '#16c7f0', '#e0a070'); house(64, -75, 16, 17, 12, '#f7d154', '#8a6a4a');
  house(-20, 40, 14, 9, 11, '#ff9ecb', '#7a5cd6', Math.PI); house(10, 44, 14, 10, 11, '#7ad6c0', '#e0a070', Math.PI); house(-55, 42, 14, 9, 11, '#f3f3f3', '#d6336c', Math.PI); house(45, 46, 14, 9, 11, '#f7d154', '#d6336c', Math.PI);
  const tree = (x, z, s = 1) => { const t = box(1.3 * s, 5 * s, 1.3 * s, '#8a5a3c'); t.position.set(x, 2.5 * s, z); town.add(t); const c = sph(3.6 * s, SE.canopy, { roughness: .8 }); c.position.set(x, 6.8 * s, z); town.add(c); };
  [[-7, -9, 1.25], [9, -12, 1], [-28, -8, 1.1], [30, -30, .9], [-9, -40, .9], [22, -44, 1.1], [-50, -12, 1], [52, -18, 1.2], [-36, 28, 1], [26, 30, 1.1], [-3, 32, .9], [60, 20, 1], [-62, 16, 1.1], [44, -52, 1], [-52, -66, 1.2], [80, -10, 1]].forEach(a => tree(...a));
  for (let i = 0; i < 10; i++) { const h = sph(40 + rnd() * 30, SE.hill, { roughness: 1 }); h.position.set(-300 + i * 70, -22, -190 - rnd() * 60); h.castShadow = false; town.add(h); }
  for (let i = 0; i < 9; i++) { const c = new THREE.Group(); for (let j = 0; j < 4; j++) { const s = new THREE.Mesh(new THREE.SphereGeometry(7 + rnd() * 5, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); s.position.set(j * 8 - 12, rnd() * 3, rnd() * 4); c.add(s); } c.position.set(-320 + i * 80, 90 + rnd() * 50, -300 + rnd() * 80); town.add(c); }
  // fence
  for (let i = 0; i < 8; i++) { const p = box(.4, 2.2, .4, '#9a6a44'); p.position.set(-30 + i * 2.6, 1.1, 2); town.add(p); if (i < 7) for (const y of [.8, 1.7]) { const r = box(2.6, .3, .2, '#a87850'); r.position.set(-28.7 + i * 2.6, y, 2); town.add(r); } }
  // clock tower
  const TW = { x: 26, z: -6, h: 34 };
  { const g = new THREE.Group(); const PL = { tower: ['#c98a5e', 'rgba(90,50,30,.35)', '#e9e2d0'], tree: ['#8a5a3c', 'rgba(50,25,10,.4)', '#b9844f'], rock: ['#9aa0ad', 'rgba(40,45,60,.35)', '#c3c8d2'] }[PLACE];
    const brick = std({ map: tex(256, 512, (c, w, h) => { fabric(c, w, h, PL[0], .1); c.strokeStyle = PL[1]; c.lineWidth = 3;
      if (PLACE === 'tower') for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 32 % 2) * 32; x < w; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke(); } }
      else if (PLACE === 'tree') for (let x = 10; x < w; x += 26) { c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 14, h * .3, x - 14, h * .6, x + 6, h); c.stroke(); }
      else for (let i = 0; i < 26; i++) { c.beginPath(); const x = rnd() * w, y = rnd() * h; c.moveTo(x, y); c.lineTo(x + rnd() * 70 - 35, y + rnd() * 60); c.lineTo(x + rnd() * 90 - 45, y + 60 + rnd() * 50); c.stroke(); } }) });
    const b = box(8, TW.h, 8, brick); b.position.y = TW.h / 2; g.add(b);
    const led = box(10.4, .8, 10.4, PL[2]); led.position.y = TW.h + .4; g.add(led);
    if (PLACE === 'tower') {
      const top = box(6, 5, 6, '#e9e2d0'); top.position.y = TW.h + 3.3; g.add(top);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(5.6, 6, 4), std({ color: '#3f6fd6' })); rf.position.y = TW.h + 8.8; rf.rotation.y = Math.PI / 4; rf.castShadow = true; g.add(rf);
      const clockT = tex(256, 256, (c) => { c.fillStyle = '#fffdf2'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 12; c.stroke(); c.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); c.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); c.stroke(); } c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.moveTo(128, 128); c.lineTo(176, 150); c.stroke(); });
      for (const [x, z, ry] of [[0, 3.05, 0], [-3.05, 0, -Math.PI / 2], [3.05, 0, Math.PI / 2]]) { const f = new THREE.Mesh(new THREE.CircleGeometry(2.1, 32), std({ map: clockT })); f.position.set(x, TW.h + 3.4, z); f.rotation.y = ry; g.add(f); }
      const door = box(2.6, 4.8, .2, '#6a4630'); door.position.set(0, 2.4, 4.05); g.add(door);
    } else if (PLACE === 'tree') {
      const tr = box(4.4, 7, 4.4, brick); tr.position.set(0, TW.h + 4, -1.2); g.add(tr);
      for (const [x, y, z, r] of [[0, 13, -2, 8], [-7, 9, -3, 6], [7, 9.5, -3, 6.2], [-3.5, 15, -5, 6], [4, 15.5, -5, 6], [0, 10, -7, 7]]) { const c = sph(r, SE.canopy, { roughness: .8 }); c.position.set(x, TW.h + y, z); g.add(c); }
    } else {
      const r2 = box(5.4, 4, 5.4, brick); r2.position.set(.4, TW.h + 2.8, -1.6); g.add(r2); const cap = new THREE.Mesh(new THREE.ConeGeometry(4.4, 5, 5), std({ color: '#ffffff' })); cap.position.set(.4, TW.h + 7.2, -1.6); cap.castShadow = true; g.add(cap);
      const pole = box(.2, 5, .2, '#eee'); pole.position.set(3.8, TW.h + 3.2, 3.6); g.add(pole); const fl = box(1.8, 1.1, .08, '#ff5a4f'); fl.position.set(4.8, TW.h + 5.1, 3.6); g.add(fl);
    }
    g.position.set(TW.x, 0, TW.z); town.add(g); }
  const ladder = new THREE.Group(); { const L = 15; for (const x of [-.8, .8]) { const r = box(.22, L, .22, '#d9d9d9'); r.position.set(x, L / 2, 0); ladder.add(r); } for (let y = 1; y < L; y += 1.3) { const r = box(1.6, .18, .18, '#d9d9d9'); r.position.set(0, y, 0); ladder.add(r); } ladder.position.set(TW.x - 1.5, 0, TW.z + 5.6); ladder.rotation.x = -.1; town.add(ladder); }
  // cake table
  const cake = new THREE.Group(); { const t = box(5, .3, 3, '#b9844f'); t.position.y = 2.6; cake.add(t); for (const [x, z] of [[-2.2, -1.2], [2.2, -1.2], [-2.2, 1.2], [2.2, 1.2]]) { const l = box(.3, 2.6, .3, '#9a6a44'); l.position.set(x, 1.3, z); cake.add(l); }
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .9, 28), std({ color: '#fff4f8' })); c1.position.y = 3.2; cake.add(c1); const c2 = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.14, .25, 28), std({ color: '#ff7fb0' })); c2.position.y = 3.6; cake.add(c2);
    const cd = box(.14, .7, .14, '#5ec8ff'); cd.position.y = 4.05; cake.add(cd); const fl = sph(.14, '#ffd23f', { emissive: '#ff9900', emissiveIntensity: 1 }); fl.scale.y = 1.6; fl.position.y = 4.55; cake.add(fl); cake.traverse(m => m.castShadow = true); town.add(cake); }

  // ----- classroom at z=300
  const CZ = 300; const cls = new THREE.Group(); cls.position.z = CZ; scene.add(cls);
  { const fl = box(44, .4, 44, std({ map: (() => { const t = tex(256, 256, (c, w, h) => { fabric(c, w, h, '#c9ccd6', .08); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return t; })() })); fl.position.y = -.2; cls.add(fl);
    const wallM = std({ color: '#efe6cf' });
    const bw = box(44, 18, .6, wallM); bw.position.set(0, 9, -12); cls.add(bw); bw.castShadow = false;
    const lw = box(.6, 18, 44, wallM); lw.position.set(-20, 9, 0); cls.add(lw); lw.castShadow = false; const rw = lw.clone(); rw.position.x = 20; cls.add(rw);
    const trim = box(44, .8, .7, '#b9844f'); trim.position.set(0, .4, -11.9); cls.add(trim);
    const bb = box(14, 6, .3, '#1f4d3a'); bb.position.set(-6, 7.5, -11.6); cls.add(bb); const bf = box(14.6, .4, .5, '#b9844f'); bf.position.set(-6, 4.3, -11.5); cls.add(bf);
    const chalk = new THREE.Mesh(new THREE.PlaneGeometry(13, 5.4), new THREE.MeshBasicMaterial({ transparent: true, map: tex(512, 212, (c, w, h) => { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.lineCap = 'round'; c.font = '60px sans-serif'; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText('2 + 2 = 4', 40, 90); c.beginPath(); c.moveTo(40, 150); c.lineTo(300, 150); c.stroke(); star(c, 420, 110, 40); }) })); chalk.position.set(-6, 7.5, -11.4); cls.add(chalk);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(8, 7), new THREE.MeshBasicMaterial({ color: '#6fbaff' })); win.position.set(10, 8, -11.65); cls.add(win);
    for (const [x, y, w, h] of [[10, 11.7, 8.8, .5], [10, 4.3, 8.8, .5], [5.8, 8, .5, 7.8], [14.2, 8, .5, 7.8]]) { const f = box(w, h, .5, '#fff'); f.position.set(x, y, -11.5); cls.add(f); }
    const desk = (x, z) => { const g = new THREE.Group(); const t = box(4.6, .3, 2.4, std({ map: tex(256, 128, (c, w, h) => { fabric(c, w, h, '#a8703f', .12); c.strokeStyle = 'rgba(60,30,10,.25)'; c.lineWidth = 2; for (let y = 8; y < h; y += 14) { c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(80, y + 6, 170, y - 6, w, y); c.stroke(); } }) })); t.position.y = 2.7; g.add(t); const f = box(4.2, 2.5, .2, '#8a5a34'); f.position.set(0, 1.3, 1.0); g.add(f); g.position.set(x, 0, z); cls.add(g); };
    for (const x of [-10, -5, 0, 5, 10]) for (const z of [5.5, 0, -5.5]) desk(x, z);
    const tdesk = box(7, 3, 2.6, '#8a5a34'); tdesk.position.set(-6, 1.5, -8); cls.add(tdesk);
  }

  // ----- pools
  const BCOL = cfg.colors || ['#ff3b4e', '#ffd23f', '#3f9cf5', '#39d98a', '#ff7fd1', '#ff8a3d', '#9b6bff'];
  const starShape = () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .48 : 1.1; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; };
  const wingShape = (k) => { const s = new THREE.Shape(); s.moveTo(0, -.5); s.bezierCurveTo(.9 * k, -1.1, 1.5 * k, -.2, .5 * k, .1); s.bezierCurveTo(1.7 * k, .2, 1.3 * k, 1.3, 0, .6); s.closePath(); return s; };
  const mkThing = () => {
    const g = new THREE.Group(), mats = [], wings = []; const M = (o = {}) => { const m = std(Object.assign({ roughness: .22 }, o)); mats.push(m); return m; };
    const add = (m, x = 0, y = 0, z = 0, sh = true) => { m.position.set(x, y, z); m.castShadow = sh; g.add(m); return m; };
    if (KIND === 'balloon') { const mt = M(); const s = add(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), mt)); s.scale.y = 1.16; add(new THREE.Mesh(new THREE.ConeGeometry(.14, .22, 10), mt), 0, -1.22, 0);
      const hl = add(new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .75 })), .42, .55, .72, false); hl.scale.set(1, 1.6, .4); }
    else if (KIND === 'bubble') { add(new THREE.Mesh(new THREE.SphereGeometry(1.1, 32, 24), M({ transparent: true, opacity: .42, roughness: .05 })), 0, 0, 0, false); const hl = add(new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9 })), .45, .6, .78, false); hl.scale.set(1, 1.7, .4); const h2 = add(new THREE.Mesh(new THREE.TorusGeometry(1.1, .03, 6, 40), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .6 })), 0, 0, 0, false); }
    else if (KIND === 'star') { const m = add(new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(), { depth: .5, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 3 }), M({ roughness: .4, emissiveIntensity: .45 })), 0, 0, -.25); m.userData.glow = 1; }
    else if (KIND === 'cloud') { const mt = M({ roughness: 1 }); mt.userData.pale = .78; for (const [x, y, z, r] of [[0, 0, 0, .85], [-.8, -.15, 0, .62], [.8, -.12, .1, .66], [-.3, .4, -.1, .6], [.4, .38, 0, .56]]) add(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mt), x, y, z); }
    else if (KIND === 'lantern') { const m = add(new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.8, 1.5, 3, .3), M({ roughness: .6, emissiveIntensity: .5 }))); m.userData.glow = 1; const D = std({ color: '#5a3a22' }); add(new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, .22, 16), D), 0, 1.0, 0); add(new THREE.Mesh(new THREE.CylinderGeometry(.6, .5, .22, 16), D), 0, -1.0, 0); }
    else if (KIND === 'kite') { const s = new THREE.Shape(); s.moveTo(0, 1.25); s.lineTo(.9, .15); s.lineTo(0, -1.15); s.lineTo(-.9, .15); s.closePath(); const m = add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }), M({ roughness: .6 }))); m.rotation.x = -.35; const W = std({ color: '#fff' }); const c1 = add(box(.08, 2.4, .05, W), 0, .05, .1); c1.rotation.x = -.35; const c2 = add(box(1.8, .08, .05, W), 0, .15, .12); }
    else if (KIND === 'butterfly') { add(new THREE.Mesh(new RoundedBoxGeometry(.24, 1.5, .24, 2, .1), std({ color: '#3a2a3a' }))); const mt = M({ roughness: .5, side: THREE.DoubleSide }); for (const k of [1, -1]) { const p = new THREE.Group(); const w = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape(k), { depth: .06, bevelEnabled: false }), mt); w.castShadow = true; p.add(w); for (const [x, y, r] of [[.75, .55, .2], [.8, -.45, .14]]) { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 14), new THREE.MeshBasicMaterial({ color: '#fff' })); d.position.set(x * k, y, .07); p.add(d); } p.userData.k = k; g.add(p); wings.push(p); } }
    else if (KIND === 'bird') { const mt = M({ roughness: .6 }); add(new THREE.Mesh(new RoundedBoxGeometry(1.3, 1.1, 1.5, 3, .4), mt)); add(new THREE.Mesh(new RoundedBoxGeometry(.9, .85, .9, 3, .3), mt), 0, .7, .65); const bk = add(new THREE.Mesh(new THREE.ConeGeometry(.2, .45, 8), std({ color: '#ff9a2a' })), 0, .62, 1.25); bk.rotation.x = Math.PI / 2; for (const x of [-.26, .26]) add(new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 8), std({ color: '#111' })), x, .85, 1.08, false); const tl = add(new THREE.Mesh(new RoundedBoxGeometry(.6, .16, .8, 2, .06), mt), 0, .2, -1.0); tl.rotation.x = .4; add(new THREE.Mesh(new RoundedBoxGeometry(.8, .5, .9, 2, .2), std({ color: '#fff' })), 0, -.34, .2);
      for (const k of [1, -1]) { const p = new THREE.Group(); p.position.set(.6 * k, .15, 0); const w = new THREE.Mesh(new RoundedBoxGeometry(1.3, .14, .9, 2, .06), mt); w.position.x = .6 * k; w.castShadow = true; p.add(w); p.userData.k = k; p.userData.bird = 1; g.add(p); wings.push(p); } }
    return { g, mats, wings };
  };
  const bal = []; for (let i = 0; i < 12; i++) { const t = mkThing(); const str = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1, 5), new THREE.MeshBasicMaterial({ color: '#f4f4f4' })); scene.add(str); scene.add(t.g); bal.push({ g: t.g, mats: t.mats, wings: t.wings, str }); }
  const cGeo = KIND === 'star' ? new THREE.ExtrudeGeometry(starShape(), { depth: .4, bevelEnabled: false }) : KIND === 'lantern' ? new RoundedBoxGeometry(1.4, 1.7, 1.4, 2, .3) : ['kite', 'butterfly', 'bird'].includes(KIND) ? new THREE.OctahedronGeometry(1.1).scale(1, .8, .3) : new THREE.SphereGeometry(1, 16, 12);
  const NC = 90; const clMat = std(KIND === 'bubble' ? { roughness: .05, transparent: true, opacity: .5 } : KIND === 'star' || KIND === 'lantern' ? { roughness: .4, emissive: '#ffb020', emissiveIntensity: .25 } : { roughness: .25 }); const cluster = new THREE.InstancedMesh(cGeo, clMat, NC); cluster.castShadow = KIND !== 'bubble'; scene.add(cluster);
  const pale = (c) => KIND === 'cloud' ? new THREE.Color(c).lerp(new THREE.Color('#ffffff'), .78) : new THREE.Color(c);
  const cOff = []; for (let i = 0; i < NC; i++) { cOff.push([rnd() * 2 - 1, rnd(), rnd() * 2 - 1, .55 + rnd() * .35, rnd() * 6]); cluster.setColorAt(i, pale(BCOL[i % BCOL.length])); }
  const poofs = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const m = std({ color: '#fff', emissive: '#fff', emissiveIntensity: .35, roughness: 1 }); const dirs = [[0, 0, 0, 1], [.8, .3, .1, .8], [-.8, .2, .2, .85], [.2, .8, -.2, .8], [-.3, -.5, .5, .75], [.5, -.4, -.4, .7], [-.5, .6, .6, .7], [.1, .1, .9, .7]]; for (const d of dirs) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m); s.userData.d = d; g.add(s); } scene.add(g); poofs.push(g); }

  const A = {};
  const add = (n, o) => { A[n] = new Actor(o); scene.add(A[n].root); };
  add('me', cfg.hero || { shirt: '#ffc928', print: 'zip', accent: '#fff', hair: 'messy', hairCol: '#6b4a2e', pants: '#31466e', shoe: '#f4f4f4' });
  add('pip', cfg.friend || { shirt: '#b04cf0', print: 'star', hair: 'pig', hairCol: '#e8742a', pants: '#3a5a9a', scale: .74, short: true, shoe: '#ff5fa2' });
  add('k1', { shirt: '#2340c9', print: 'planet', hair: 'swoop', hairCol: '#1a1a1f', short: true, pants: '#2a3550' });
  add('k2', { shirt: '#5b6470', print: 'plaid', hair: 'flat', hairCol: '#2a2018', pants: '#31466e', skin: '#d9a877' });
  add('k3', { shirt: '#ff6fae', print: 'heart', hair: 'long', hairCol: '#7a3f20', pants: '#22242c', denim: false });
  add('k4', { shirt: '#e9e0c4', print: 'stripes', accent: '#3a3a3a', hair: 'curly', hairCol: '#3a2a20', pants: '#31466e', skin: '#b9825a' });
  add('teacher', { shirt: '#3fae8a', print: 'cardigan', hair: 'bun', hairCol: '#8a5a34', pants: '#3a3a44', denim: false, glasses: true });
  add('baker', { shirt: '#e86a5a', print: 'apron', hair: 'chef', pants: '#4a4a55', denim: false, short: true, skin: '#e6b88a' });
  add('chief', { shirt: '#2a2d36', print: 'chief', hair: 'helmet', pants: '#2a2d36', denim: false, skin: '#d9a877' });
  const kit = new Kitten(cfg.pet || '#fbfbfb'); scene.add(kit.root);

  const S = {
    A, kit, cam, scene, TW, CZ, ladder, cake, renderer, BCOL,
    reset() {
      for (const k in A) A[k].reset(); kit.reset(); ladder.visible = false; cake.visible = false;
      for (const b of bal) b.g.visible = b.str.visible = false; this.now = this.now || 0; cluster.visible = false; for (const p of poofs) p.visible = false; this._b = 0; this._p = 0;
      cam.fov = 55; cam.up.set(0, 1, 0);
    },
    // balloon at pos with radius r; anchor = Vector3 (string end)
    bal(pos, r, col, anchor) {
      const b = bal[this._b++]; if (!b) return; b.g.visible = true; b.g.position.set(pos[0], pos[1], pos[2]); b.g.scale.setScalar(r); const cc = pale(typeof col === 'number' ? BCOL[col % BCOL.length] : col);
      for (const m of b.mats) { m.color.copy(cc); if (m.emissiveIntensity > .2 && KIND !== 'balloon') m.emissive.copy(cc); }
      for (const w of b.wings) { const f = Math.sin(this.now * 16 + this._b) * .7; if (w.userData.bird) w.rotation.z = f * w.userData.k; else w.rotation.y = (f * .8 + .3) * -w.userData.k; }
      b.g.rotation.y = ['butterfly', 'bird', 'kite'].includes(KIND) ? Math.sin(this.now * 1.3 + this._b) * .25 : 0;
      if (anchor) { const a = anchor.isVector3 ? anchor : V3(...anchor); const k = V3(pos[0], pos[1] - 1.3 * r, pos[2]); const d = k.clone().sub(a); const L = d.length(); b.str.visible = true; b.str.position.copy(a).addScaledVector(d, .5); b.str.scale.set(Math.max(1, r * .9), L, Math.max(1, r * .9)); b.str.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); }
      return b;
    },
    // animated balloon pop-in: returns radius factor
    pop(age) { if (age < 0) return 0; const u = Math.min(1, age / .28); return 1 + Math.sin(u * Math.PI) * .35 * (1 - u) + (u - 1) * (1 - u); },
    poof(pos, age, sc = 1) {
      if (age < 0 || age > .75) return; const g = poofs[this._p++]; g.visible = true; g.position.set(pos[0], pos[1], pos[2]); const u = age / .75;
      for (const s of g.children) { const d = s.userData.d; const e = 1 - Math.pow(1 - u, 3); s.position.set(d[0] * e * 1.5 * sc, d[1] * e * 1.5 * sc, d[2] * e * 1.5 * sc); s.scale.setScalar(sc * d[3] * (u < .25 ? .4 + u * 3.2 : 1.2 * (1 - (u - .25) / .75))); }
    },
    cluster(c, n, spread, t, h = 5) {
      cluster.visible = true; cluster.count = n; const m = new THREE.Matrix4();
      for (let i = 0; i < n; i++) { const o = cOff[i]; m.makeScale(o[3], o[3] * 1.15, o[3]); m.setPosition(c[0] + o[0] * spread + Math.sin(t * 2 + o[4]) * .15, c[1] + o[1] * h + Math.sin(t * 3 + o[4]) * .12, c[2] + o[2] * spread * .7); cluster.setMatrixAt(i, m); }
      cluster.instanceMatrix.needsUpdate = true;
    },
    look(p, l, fov = 55, roll = 0) { cam.position.set(p[0], p[1], p[2]); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(l[0], l[1], l[2]); cam.rotateZ(roll); setSun(V3(l[0], 0, l[2]), Math.max(26, Math.hypot(p[0] - l[0], p[2] - l[2]) * 1.1)); },
    render() { renderer.render(scene, cam); },
  };
  return S;
}
export const lerp = (a, b, u) => a + (b - a) * u;
export const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
export const ease = (u) => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
export const clamp = (u) => Math.max(0, Math.min(1, u));
