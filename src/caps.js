// Automatic 1-3 word captions in capitals, exactly one yellow word per caption (mark it *like this* in script.json).
import { ctx, seg, eob, lerp } from './core/lib.js';
import { T, lineWords } from './core/timing.js';
export let caps = [];
export function buildCaps(script) { caps = [];
  script.lines.forEach((ln, i) => { const show = ln.text.split(/\s+/), ws = lineWords(i); let cur = [];
    const push = () => { if (!cur.length) return; let hi = cur.findIndex((c) => c.hi); if (hi < 0) { hi = cur.reduce((b, c, k) => c.w.length >= cur[b].w.length ? k : b, 0); if (cur[hi].w.length < 6) hi = -1; }
      caps.push({ s: cur[0].s - .03, words: cur.map((c, k) => ({ w: c.w, hi: k === hi })), text: cur.map((c, k) => (k === hi ? '*' : '') + c.w).join(' ') }); cur = []; };
    show.forEach((raw, k) => { const w = raw.replace(/[*;"“”]|[,:](?!\d)|\.+$/g, '').toUpperCase(), len = cur.reduce((a, c) => a + c.w.length + 1, 0);
      if (cur.length && (cur.length >= 3 || len + w.length > 16)) push();
      cur.push({ w, hi: raw.includes('*'), s: ws[k].s }); if (/[,.!?;:][*"]?$/.test(raw)) push(); }); push(); });
  caps.forEach((c, i) => c.e = caps[i+1]?.s ?? T.dur); }
export function drawCap(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const k = lerp(.82, 1, eob(seg(t - c.s, 0, .12)));
  ctx.save(); ctx.font = '900 92px Inter'; ctx.textAlign = 'left'; ctx.letterSpacing = '0px'; const sp = 26, ws = c.words.map((w) => ctx.measureText(w.w).width), tot = ws.reduce((a,b)=>a+b,0) + sp*(ws.length-1), fit = Math.min(1, 960 / tot);
  ctx.translate(540, 1580); ctx.scale(k*fit, k*fit); ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  let x = -tot/2; const pos = ws.map((w) => { const p = x; x += w + sp; return p; });
  ctx.lineWidth = 26; ctx.strokeStyle = '#14141c'; c.words.forEach((w,i) => ctx.strokeText(w.w, pos[i], 6));
  c.words.forEach((w,i) => { ctx.fillStyle = w.hi ? '#FFD93B' : '#fff'; ctx.fillText(w.w, pos[i], 0); }); ctx.restore(); }
