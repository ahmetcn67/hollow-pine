// The cover (thumbnail) of an episode: its own posed picture, not a frame of the film. episodes/<ep>/cover.js draws the scene, this adds the lettering.
// Same picture for YouTube and Instagram, 1080×1920. Everything that matters stays inside x 60-1020, y 260-1480 (the Instagram grid cuts to y 240-1680, the Shorts shelf writes over the bottom).
const RED = '#ff2d2d', INK = '#101018';
/** big lettering: lines [{ t, y, size, col, x, rot }]; a line is shrunk until it fits. All outlines first, so lines never cut into each other */
function words(g, lines) { for (const pass of [0, 1]) for (const { t, y, size = 290, col = '#fff', x = 540, rot = -.045, max = 960 } of lines) { g.save(); g.font = `900 ${size}px Inter`; const s = size*Math.min(1, max/g.measureText(t).width); g.font = `900 ${s}px Inter`;
  g.translate(x, y); g.rotate(rot); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (!pass) { g.strokeStyle = INK; g.lineWidth = s*.27; g.strokeText(t, 0, s*.06); g.strokeText(t, 0, 0); } else { if (col !== '#fff') { g.lineWidth = s*.085; g.strokeStyle = '#fff'; g.strokeText(t, 0, 0); } g.fillStyle = col; g.fillText(t, 0, 0); } g.restore(); } }
/** fat curved arrow with an outline: from → to, bend sideways */
function arrow(g, { from, to, bend = 120, w = 44, col = RED }) { const mx = (from[0]+to[0])/2, my = (from[1]+to[1])/2, dx = to[0]-from[0], dy = to[1]-from[1], l = Math.hypot(dx, dy), c = [mx - dy/l*bend, my + dx/l*bend], a = Math.atan2(to[1]-c[1], to[0]-c[0]), h = w*2.1, b = [to[0]-Math.cos(a)*h*.8, to[1]-Math.sin(a)*h*.8];
  g.lineJoin = g.lineCap = 'round'; for (const [col2, e] of [[INK, 26], ['#fff', 12], [col, 0]]) { g.strokeStyle = g.fillStyle = col2; g.lineWidth = w + e; g.beginPath(); g.moveTo(...from); g.quadraticCurveTo(...c, ...b); g.stroke(); g.lineWidth = Math.max(e, 2); g.beginPath(); g.moveTo(...to); for (const s of [-1, 1]) g.lineTo(to[0]-Math.cos(a+s*.55)*h*1.25, to[1]-Math.sin(a+s*.55)*h*1.25); g.closePath(); g.fill(); g.stroke(); } }
/** hand-drawn ring around the thing to look at */
function ring(g, { x, y, rx, ry, w = 26, col = RED }) { g.lineCap = 'round'; for (const [c, e] of [[INK, 18], [col, 0]]) { g.strokeStyle = c; g.lineWidth = w + e; g.beginPath(); g.ellipse(x, y, rx, ry, -.06, .3, .3 + Math.PI*2.06); g.stroke(); } }
/** darker edges, so the faces pop */
function edges(g) { const q = g.createRadialGradient(540, 900, 520, 540, 900, 1250); q.addColorStop(0, 'rgba(10,8,30,0)'); q.addColorStop(1, 'rgba(10,8,30,.5)'); g.fillStyle = q; g.fillRect(0, 0, 1080, 1920); }
export function paintCover(g, c) { const step = (f, a) => { g.save(); f(g, a); g.restore(); }; step(edges); (c.rings || []).forEach((r) => step(ring, r)); (c.arrows || []).forEach((a) => step(arrow, a)); step(words, c.words || []); }
