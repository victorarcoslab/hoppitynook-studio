import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
import { createRequire } from 'module';
let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright-core')); } catch { ({ chromium } = createRequire('/opt/node-tools/node_modules/')('playwright')); }
const root = path.dirname(new URL(import.meta.url).pathname);
const mime = { '.html': 'text/html', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf' };
// uso: node render.mjs stills <folha.jpg> [tomadas|all] [fração] [largura]   |   node render.mjs video <saida.mp4>
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream' }); r.end(d); } }); }).listen(8123);
const mode = process.argv[2];
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const VW = +(process.env.HN_W || 1080), VH = +(process.env.HN_H || 1920);
const pg = await b.newPage({ viewport: { width: VW, height: VH } });
pg.on('console', m => console.log('[page]', m.text())); pg.on('pageerror', e => console.log('[err]', e.message));
await pg.goto(`http://localhost:8123/index.html?w=${VW}&h=${VH}`); await pg.waitForFunction('window.ready', null, { timeout: 120000 });
const info = await pg.evaluate('window.info');
if (mode === 'stills') { // node render.mjs stills out.jpg [shot indexes or 'all'] [frac]
  const sel = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',').map(Number) : info.start.map((_, i) => i); const fr = +(process.argv[5] || .6);
  fs.rmSync('/tmp/st', { recursive: true, force: true }); fs.mkdirSync('/tmp/st');
  let k = 0; const t0 = Date.now();
  for (const i of sel) { const t = info.start[i] + (info.end[i] - info.start[i]) * fr; const d = await pg.evaluate(`window.still(${t})`); fs.writeFileSync(`/tmp/st/${String(k++).padStart(3, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  console.log('ms/frame', (Date.now() - t0) / sel.length);
  const cols = Math.min(8, sel.length), rows = Math.ceil(sel.length / cols);
  await new Promise(r => spawn('ffmpeg', ['-v', 'error', '-y', '-i', '/tmp/st/%03d.jpg', '-vf', `scale=${process.argv[6] || 270}:-1,tile=${cols}x${rows}`, '-q:v', '3', process.argv[3]]).on('close', r));
} else {
  const N = Math.round(info.dur * info.fps); const a = +(process.argv[4] || 0), z = +(process.argv[5] || N);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', process.argv[3]]);
  const t0 = Date.now();
  for (let n = a; n < z; n++) { const d = await pg.evaluate(`window.frame(${n})`); if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if (n % 150 === 0) console.log(n, N, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await b.close(); srv.close();
