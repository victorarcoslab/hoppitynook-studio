// Draws the Hoppity Nook channel art (profile 1000x1000, banner 2560x1440).
//   node build.js            -> ../perfil-oficial.png, ../banner-youtube.png (+ .jpg copies for upload)
const { chromium } = require('playwright');
const path = require('path');

const C = {
  sky: '#8FD8F5', sky2: '#C9EEFB', sun: '#FFD23F', hill: '#6CCB5F', hill2: '#4FB34A',
  hole: '#3B2A4A', fur: '#FFFFFF', ear: '#FFB3C7', ink: '#3B2A4A', cheek: '#FF9DB5', title: '#FF6B4A',
};

// Bunny peeking out of its nook. Drawn in a 400x400 box, origin at top-left.
const bunny = `
  <ellipse cx="200" cy="330" rx="150" ry="95" fill="${C.hole}"/>
  <g stroke="${C.ink}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
    <path d="M150 150 C120 40 150 -5 172 12 C196 30 190 110 186 160 Z" fill="${C.fur}"/>
    <path d="M250 150 C285 45 262 -8 238 10 C212 30 210 110 214 160 Z" fill="${C.fur}"/>
    <path d="M158 132 C142 70 158 38 168 44 C180 52 176 105 174 140 Z" fill="${C.ear}" stroke="none"/>
    <path d="M242 132 C262 72 250 36 240 43 C227 52 224 105 226 140 Z" fill="${C.ear}" stroke="none"/>
    <path d="M92 330 C80 215 130 140 200 140 C270 140 320 215 308 330 Z" fill="${C.fur}"/>
  </g>
  <ellipse cx="128" cy="262" rx="24" ry="16" fill="${C.cheek}"/>
  <ellipse cx="272" cy="262" rx="24" ry="16" fill="${C.cheek}"/>
  <circle cx="160" cy="225" r="16" fill="${C.ink}"/><circle cx="240" cy="225" r="16" fill="${C.ink}"/>
  <circle cx="166" cy="219" r="5.5" fill="#fff"/><circle cx="246" cy="219" r="5.5" fill="#fff"/>
  <path d="M188 250 Q200 243 212 250 Q200 266 188 250 Z" fill="${C.ear}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M200 262 V274 M200 274 Q186 292 170 280 M200 274 Q214 292 230 280" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
  <path d="M40 345 Q200 262 360 345 Q340 420 200 420 Q60 420 40 345 Z" fill="${C.hill}"/>
  <g stroke="${C.ink}" stroke-width="8" stroke-linejoin="round" fill="${C.fur}">
    <ellipse cx="140" cy="318" rx="30" ry="21"/><ellipse cx="260" cy="318" rx="30" ry="21"/>
  </g>`;

const css = `@font-face{font-family:F;src:url(Fredoka.ttf);font-weight:300 700}
*{margin:0;padding:0}body{overflow:hidden;font-family:F;font-weight:700}`;

const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9">
  <ellipse cx="60" cy="40" rx="60" ry="30"/><ellipse cx="110" cy="30" rx="50" ry="34"/><ellipse cx="160" cy="44" rx="50" ry="26"/></g>`;

const perfil = `<html><style>${css}</style><body>
<svg width="1000" height="1000" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
  <rect width="1000" height="1000" fill="${C.sky}"/>
  <circle cx="500" cy="470" r="400" fill="${C.sun}"/>
  <path d="M0 720 Q500 560 1000 720 V1000 H0 Z" fill="${C.hill}"/>
  <g transform="translate(180 215) scale(1.6)">${bunny}</g>
  <rect y="850" width="1000" height="150" fill="${C.hill}"/>
</svg></body></html>`;

const banner = `<html><style>${css}
.t{position:absolute;left:1090px;top:510px;font-size:170px;line-height:150px;color:#fff;-webkit-text-stroke:22px ${C.ink};paint-order:stroke fill;letter-spacing:2px}
.t b{color:${C.sun}}
.s{position:absolute;left:1098px;top:830px;font-size:52px;font-weight:600;color:${C.ink};background:#fff;border-radius:40px;padding:8px 34px}
</style><body>
<svg width="2560" height="1440" viewBox="0 0 2560 1440" xmlns="http://www.w3.org/2000/svg" style="position:absolute">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky}"/><stop offset="1" stop-color="${C.sky2}"/></linearGradient></defs>
  <rect width="2560" height="1440" fill="url(#g)"/>
  <circle cx="2250" cy="230" r="150" fill="${C.sun}"/>
  ${cloud(180, 160, 1.6)}${cloud(1500, 120, 1.2)}${cloud(900, 300, 0.9)}${cloud(2050, 480, 1.1)}${cloud(120, 560, 1)}
  <path d="M0 1050 Q640 800 1280 1000 T2560 960 V1440 H0 Z" fill="${C.hill2}"/>
  <path d="M0 1150 Q700 900 1400 1080 T2560 1060 V1440 H0 Z" fill="${C.hill}"/>
  <ellipse cx="844" cy="1010" rx="420" ry="150" fill="${C.hill}"/>
  <g transform="translate(620 480) scale(1.12)">${bunny}</g>
  <ellipse cx="844" cy="1000" rx="330" ry="90" fill="${C.hill}"/>
</svg>
<div class="t">Hoppity<br><b>Nook</b></div>
<div class="s">Happy little stories for little ones</div>
</body></html>`;

(async () => {
  const fs = require('fs');
  const b = await chromium.launch();
  const pg = await b.newPage();
  for (const [name, html, w, h] of [['perfil-oficial', perfil, 1000, 1000], ['banner-youtube', banner, 2560, 1440]]) {
    const f = path.join(__dirname, name + '.html');
    fs.writeFileSync(f, html);
    await pg.setViewportSize({ width: w, height: h });
    await pg.goto('file://' + f);
    await pg.waitForTimeout(500);
    await pg.screenshot({ path: path.join(__dirname, '..', name + '.png') });
    await pg.screenshot({ path: path.join(__dirname, '..', name + '.jpg'), type: 'jpeg', quality: 88 });
  }
  await b.close();
})();
