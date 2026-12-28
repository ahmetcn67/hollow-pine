// node tools/brand.mjs   → brand/avatar.png (1440²) and brand/banner.png (2560×1440, safe strip y 508-931, phone-safe x 662-1898)
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), M = { '.html':'text/html', '.js':'text/javascript', '.otf':'font/otf' };
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'; let chrome;
const end = (c) => { chrome?.kill(); process.exit(c); };
const srv = http.createServer((q, r) => { const u = new URL(q.url, 'http://x');
  if (q.method === 'POST') { const b = []; q.on('data', (d) => b.push(d)); q.on('end', () => { r.end(); const n = u.searchParams.get('n'), d = Buffer.concat(b); if (n === 'avatar' || n === 'banner') { fs.writeFileSync(path.join(ROOT, 'brand', n + '.png'), d); console.log(n, (d.length/1e6).toFixed(1), 'MB'); } else { console.log(n, String(d)); end(n === 'done' ? 0 : 1); } }); return; }
  const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': M[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, '127.0.0.1', () => { chrome = spawn(CHROME, ['--headless=new', '--no-first-run', '--ignore-gpu-blocklist', '--remote-debugging-port=0', `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'hp-brand-'))}`, `http://127.0.0.1:${srv.address().port}/brand/index.html`], { stdio: 'ignore' }); });
setTimeout(() => { console.log('TIMEOUT'); end(1); }, 80000);
