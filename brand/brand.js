// Channel art from the same stage as the episodes. Rendered by tools/brand.mjs.
import * as THREE from 'three';
import { makeEngine } from '/src/core/engine.js';
import { makeStage } from '/src/stage.js';
const post = (n, b) => fetch('/save?n=' + n, { method: 'POST', body: b });
const LOOK = { t: 1, aperture: 0, bloom: .1, bloomThreshold: 1, exposure: .92, sat: 1.16, vignette: .06, grain: 0, warm: .012 };
async function shot(name, w, h, build, paint) {
  const gl = document.createElement('canvas'); gl.width = w; gl.height = h; const E = makeEngine(gl, { w, h, samples: 8 }), S = makeStage(E); S.now = 1;
  const c = build(S), cam = new THREE.PerspectiveCamera(c.fov, w/h, .05, 800); cam.position.set(...c.from); cam.lookAt(...c.to); cam.updateMatrixWorld();
  const lk = { ...LOOK, ...c.look }; E.render(S.cur.sc, cam, lk); E.render(S.cur.sc, cam, lk);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.drawImage(gl, 0, 0); paint?.(g, S);
  await post(name, await new Promise((r) => cv.toBlob(r, 'image/png')));
}
const moveSign = (s, x, y, z, k = 1) => { const sg = s.sc.children.find((c) => c.type === 'Group' && Math.abs(c.position.z + 7.4) < .01 && c.position.x === 0); sg.position.set(x, y, z); sg.scale.setScalar(k); };
try {
  await document.fonts.load('900 100px Inter'); await document.fonts.load('800 100px Inter');
  await shot('avatar', 1440, 1440, (S) => { S.begin('yard');
    S.put('president', [-.1, 0, 0], .08, { mood: 'happy', look: [0, 0], armR: [0, 2.55, .5, .1], head: [0, -.02, .04] });
    return { fov: 23.5, from: [.02, 1.7, 4.75], to: [.05, 1.72, 0], look: { aperture: .0012, maxblur: .006, focus: 4.5 } }; });
  await shot('banner', 2560, 1440, (S) => { const s = S.begin('square'); s.board('413', '413'); moveSign(s, 0, -2.42, -1.5, .78);
    const sp = []; for (const d of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) sp.push([d*(3.35 + i*1.3 + (r%2)*.6), 0, 3.4 - r*1.3]);
    sp.slice(0, S.crowdPool.length).forEach((p, i) => S.put(S.crowdPool[i], p, -p[0]*.05, { mood: i%3 ? 'happy' : 'shock', look: [-Math.sign(p[0])*.5, 0], ...(i%4 === 1 ? { armR: [0, 2.6, .1], armL: [0, 2.6, .1] } : {}) }));
    S.put('president', [-2.28, 0, 8], .3, { mood: 'happy', look: [.1, 0], armR: [0, 2.35, .35, .1] });
    const h = S.put('hero', [2.15, 0, 8], -.3, { mood: 'shock', look: [-.5, .1], armL: [.2, 1.1, .5], armR: [.2, 1.1, .5] });
    S.obj(S.goat, [3.35, 0, 7.6], -.5, 1.1);
    return { fov: 37, from: [0, 1.5, 18], to: [0, 1.5, 0] }; },
  (g) => { const a = 'A NEW ', b = 'STRANGE RULE', c = ' EVERY DAY', y = 862; g.font = '900 58px Inter'; g.textBaseline = 'middle'; g.lineJoin = 'round'; let x = 1280 - g.measureText(a+b+c).width/2;
    for (const [t, col] of [[a,'#fff'],[b,'#ffd93b'],[c,'#fff']]) { g.lineWidth = 20; g.strokeStyle = '#15151d'; g.strokeText(t, x, y); x += g.measureText(t).width; } x = 1280 - g.measureText(a+b+c).width/2; for (const [t, col] of [[a,'#fff'],[b,'#ffd93b'],[c,'#fff']]) { g.fillStyle = col; g.fillText(t, x, y); x += g.measureText(t).width; } });
  await post('done', 'ok');
} catch (e) { await post('error', String(e && e.stack || e)); }
