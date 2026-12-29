// EP=<episode> node tools/render.mjs            → renders/final.mp4 (3 parallel parts, joined, with data/mix.wav) + renders/cover.jpg
// EP=<episode> node tools/render.mjs part i N    → only renders/partI.mp4 (the cloud draws N parts on N machines)
// EP=<episode> node tools/render.mjs join N      → joins those N parts into final.mp4 + cover.jpg
import { spawn, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), D = path.join(ROOT, 'episodes', process.env.EP), R = path.join(D, 'renders'); fs.mkdirSync(R, { recursive: true });
const [mode = 'all', x, y] = process.argv.slice(2), N = mode === 'part' ? +y : mode === 'join' ? +x : 3;
const dur = JSON.parse(fs.readFileSync(path.join(D, 'data/lines.json'))).duration, frames = Math.floor(dur*30), cut = Array.from({ length: N+1 }, (_, i) => Math.round(frames*i/N)), t0 = Date.now();
const part = (i) => new Promise((ok) => { const c = spawn(process.execPath, [path.join(ROOT, 'tools/capture.mjs'), 'video', `renders/part${i}.mp4`, String(cut[i]/30), String(cut[i+1]/30)], { env: process.env, stdio: ['ignore', mode === 'part' ? 'inherit' : 'ignore', 'inherit'] }); c.on('close', ok); });
const count = (f) => +spawnSync('ffprobe', ['-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0', path.join(R, f)], { encoding: 'utf8' }).stdout.trim();
if (mode !== 'join') {
  const codes = await Promise.all(mode === 'part' ? [part(+x)] : cut.slice(0, N).map((_, i) => part(i)));
  if (codes.some(Boolean)) { console.error('RENDER FAILED', codes); process.exit(1); }
  if (mode === 'part') { const n = count(`part${x}.mp4`), want = cut[+x+1] - cut[+x]; console.log(`part ${x}: ${n} of ${want} frames`); process.exit(n === want ? 0 : 1); }
}
fs.writeFileSync(path.join(R, 'parts.txt'), cut.slice(0, N).map((_, i) => `file 'part${i}.mp4'`).join('\n'));
const ff = (...a) => { const r = spawnSync('ffmpeg', ['-v','error','-y',...a], { cwd: R, encoding: 'utf8' }); if (r.status) { console.error(r.stderr); process.exit(1); } };
ff('-f','concat','-safe','0','-i','parts.txt','-i','../data/mix.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-t',String(frames/30),'-movflags','+faststart','final.mp4');
for (let i = 0; i < N; i++) fs.unlinkSync(path.join(R, `part${i}.mp4`)); fs.unlinkSync(path.join(R, 'parts.txt'));
// the cover is its own picture (episodes/<ep>/cover.js); only without that file, or if drawing it fails, a frame of the film
const posed = fs.existsSync(path.join(D, 'cover.js')) && spawnSync(process.execPath, [path.join(ROOT, 'tools/capture.mjs'), 'cover', 'renders/cover.jpg'], { env: { ...process.env, QS: '' }, stdio: 'inherit' }).status === 0;
if (!posed) { console.log('COVER: cover.js missing or failed, took a frame of the film'); ff('-ss', process.env.COVER || '2.2', '-i','final.mp4','-frames:v','1','-q:v','2','cover.jpg'); }
const got = count('final.mp4');
console.log(`final.mp4 ${got} frames (expected ${frames}) · ${(fs.statSync(path.join(R,'final.mp4')).size/1e6).toFixed(1)} MB · ${((Date.now()-t0)/1000).toFixed(0)} s`); if (got !== frames) process.exit(1);
