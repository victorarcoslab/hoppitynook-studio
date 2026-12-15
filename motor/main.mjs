import { build, W, H } from './engine.mjs';
import { SHOTS } from './shots.mjs';
const FPS = 30;
const story = await (await fetch('story.json')).json(); const says = story.says;
const wd = await (await fetch('words.json')).json();
await document.fonts.load('600 92px Mont'); await document.fonts.ready;
for (const id of ['gl', 'out']) { const c = document.getElementById(id); c.width = W; c.height = H; }
const WIDE = W > H;
const S = build(document.getElementById('gl'), story.cfg || {});
const out = document.getElementById('out'), g = out.getContext('2d');
// shot timings
const first = {}, wordsBy = {};
wd.words.forEach(([s, a, b]) => { if (!(s in first)) first[s] = a; (wordsBy[s] = wordsBy[s] || []).push([a, b]); });
const start = says.map((_, i) => i === 0 ? 0 : Math.max(0, first[i] - 0.06));
const end = says.map((_, i) => i + 1 < says.length ? start[i + 1] : wd.dur);
// captions
const caps = [];
says.forEach((s, i) => {
  let em = false; const toks = [];
  s.split(/\s+/).forEach(w => { let st = w.startsWith('*') || w.startsWith('"*'); if (st) em = true; let txt = w.replace(/[*",.]/g, ''); const brk = /[.,?!]"?\*?$/.test(w); toks.push({ txt: em ? txt.toUpperCase() : (txt === 'I' || /^I'/.test(txt) || (story.names || []).includes(txt.replace(/'s$/, '')) ? txt : txt.toLowerCase()), brk }); if (/\*/.test(w.slice(1))) em = false; });
  let cur = [], ci = 0;
  const flush = (k) => { if (cur.length) { caps.push({ t: wordsBy[i][ci][0], text: cur.join(' ') }); ci = k; cur = []; } };
  toks.forEach((tk, k) => { const len = cur.join(' ').length; if (cur.length >= 4 || (cur.length >= 2 && len + tk.txt.length > 15)) flush(k); cur.push(tk.txt); if (tk.brk) flush(k + 1); });
  flush(toks.length);
});
caps.forEach((c, i) => c.end = i + 1 < caps.length ? caps[i + 1].t : wd.dur);
function drawCap(t) {
  const c = caps.findLast(c => c.t - 0.04 <= t); if (!c || t > c.end + .3) return;
  g.font = `600 ${WIDE ? 78 : 94}px Mont`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  let lines = [c.text]; if (!WIDE && g.measureText(c.text).width > 640 && c.text.includes(' ')) { const ws = c.text.split(' '); let best = 1, bd = 1e9; for (let k = 1; k < ws.length; k++) { const a = g.measureText(ws.slice(0, k).join(' ')).width, b = g.measureText(ws.slice(k).join(' ')).width; const d = Math.abs(a - b) + (a < b ? 60 : 0); if (d < bd) { bd = d; best = k; } } lines = [ws.slice(0, best).join(' '), ws.slice(best).join(' ')]; }
  const y0 = WIDE ? H - 120 : lines.length === 1 ? 462 : 412;
  lines.forEach((l, k) => { const y = y0 + k * 100; g.strokeStyle = '#000'; g.lineWidth = WIDE ? 16 : 20; g.strokeText(l, W / 2, y + 2); g.fillStyle = '#fff'; g.fillText(l, W / 2, y); });
}
function draw(t, cap = true) {
  let i = start.findLastIndex(s => s <= t); if (i < 0) i = 0;
  const d = end[i] - start[i], lt = t - start[i];
  S.reset(); S.now = t; SHOTS[i](lt, lt / d, S, d); S.render();
  g.drawImage(S.renderer.domElement, 0, 0); if (cap) drawCap(t);
  return i;
}
window.info = { dur: wd.dur, fps: FPS, start, end, caps };
window.frame = (n) => { draw(n / FPS); return out.toDataURL('image/jpeg', 0.93); };
window.still = (t, q = .8) => { draw(t); return out.toDataURL('image/jpeg', q); };
window.ready = true;
