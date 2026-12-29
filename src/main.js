import { W, H, setCtx, ctx, clamp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { makeEngine, RES, AA } from './core/engine.js';
import { buildCaps, drawCap, caps } from './caps.js';
import { makeStage } from './stage.js';
const cv = document.getElementById('cv'), GL = document.getElementById('gl'), base = `episodes/${new URLSearchParams(location.search).get('ep')}/`;
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });
(async () => { try {
  await document.fonts.load('900 100px Inter'); await document.fonts.load('800 100px Inter');
  const script = await (await fetch(base + 'script.json', { cache: 'no-store' })).json();
  await loadTiming(base); buildCaps(script);
  GL.width = 1080 * RES; GL.height = 1920 * RES;
  const S = makeStage(makeEngine(GL, { w: GL.width, h: GL.height, samples: AA }));
  const { shots, cues } = (await import(`../${base}shots.js`)).default(S);
  shots.sort((a, b) => a.at - b.at); shots[0].at = 0;
  const end = (i) => i < shots.length - 1 ? shots[i+1].at : T.dur;
  const draw = (t) => { t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha = 1;
    let i = shots.length - 1; while (i > 0 && shots[i].at > t) i--;
    S.over.length = 0; shots[i].draw(t - shots[i].at, end(i) - shots[i].at, t); ctx.drawImage(GL, 0, 0, W, H);
    for (const f of S.over) { ctx.save(); f(ctx); ctx.restore(); } drawCap(t); };
  /** the cover: episodes/<ep>/cover.js, see src/cover.js */
  const cover = async (q = .93) => { const { paintCover } = await import('./cover.js'), make = (await import(`../${base}cover.js`)).default; ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha = 1; S.now = 1; S.over.length = 0; const c = make(S); ctx.drawImage(GL, 0, 0, W, H); for (const f of S.over) { ctx.save(); f(ctx); ctx.restore(); } paintCover(ctx, c); return cv.toDataURL('image/jpeg', q); };
  Object.assign(OP, { draw, cover, duration: () => T.dur, frame: (t, q = .92) => { draw(t); return cv.toDataURL('image/jpeg', q); },
    shots: () => shots.map((s, i) => ({ id: s.id, at: s.at, end: end(i), note: s.note || '' })), captions: () => caps, cues: () => cues.sort((a, b) => a.t - b.t), ready: true });
} catch (e) { OP.bootError = String(e && e.stack || e); } })();
