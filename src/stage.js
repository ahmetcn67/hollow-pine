// The Hollow Pine stage: one cast, reusable sets, and helpers. Episode shots.js files only use S (see PLAYBOOK.md).
import * as THREE from 'three';
import * as lib from './core/lib.js';
import { T, Wd, L, Le } from './core/timing.js';
import { camera } from './core/engine.js';
import { clouds } from './core/world.js';
import * as kit from './kit.js';
import * as props from './props.js';
const { Person, goat, town, light, skies, M, B, S: ball, add, grp, tex, pine, building } = kit, { clamp, lerp, seg, eo, eio, eob, rnd } = lib;
const v3 = (a) => new THREE.Vector3(...a), mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));

const CAST = { // ---- the regulars. Same look in every episode. ----
  hero: { shirt:'#17a7a0', trim:'#eafffb', top:'hoodie', pants:'#39457a', hair:'#e0702a', style:'messy', freckles:true, blush:true, pack:'#e2483d', shoe:'#ffd34d', skin:'#f8cda6', h:.95 },
  president: { shirt:'#1f3158', top:'president', pants:'#1a2846', hair:'#7a3f22', style:'president', blush:true, skin:'#f6c49c', h:1.12, shoe:'#2a2430' },
  miller: { shirt:'#f0648c', trim:'#fff', top:'buttons', pants:'#8a5bc4', hair:'#cfcbd8', style:'bun', glasses:true, skin:'#f1c4a0', h:.96 },
  chef: { shirt:'#f4c533', trim:'#fff7dd', top:'apron', pants:'#5a6b8c', hair:'#3b2417', hat:'chef', stache:true, skin:'#c98d63' },
  curly: { shirt:'#e9574a', trim:'#fff', top:'stripe', pants:'#3c4f82', hair:'#2a1c1a', style:'curly', skin:'#8d5a3c' },
  dentist: { shirt:'#fafafa', trim:'#5cc3d6', top:'buttons', pants:'#dfe8ee', hair:'#5b3a24', style:'short', glasses:true, skin:'#f3c7a2', h:1.05 },
  blonde: { shirt:'#7a56c9', trim:'#fff', top:'pine', pants:'#33364f', hair:'#f1c65a', style:'bob', blush:true, skin:'#f7cfae', h:.97 },
  neighbor: { shirt:'#3f9e5a', trim:'#ffe9b0', top:'buttons', pants:'#6b4a35', hair:'#7a3f22', hat:'beanie', hatCol:'#e2583e', beard:true, skin:'#eab58e', h:1.16 },
  bob: { shirt:'#ff8f3c', trim:'#fff', top:'stripe', pants:'#2f5f8a', hair:'#1f1a22', style:'bob', skin:'#d9a273', h:.94 },
  banker: { shirt:'#3b82d0', trim:'#fff', top:'suit', tie:'#f2b52c', pants:'#2b355c', hair:'#2b1c18', style:'short', skin:'#7b4b33', h:1.06 },
  capkid: { shirt:'#f6ead0', trim:'#d9474f', top:'pine', pants:'#a34a5b', hair:'#a8482a', hat:'cap', hatCol:'#3465b8', freckles:true, skin:'#f5c6a0', h:.92 },
  teacher: { shirt:'#d9478a', trim:'#ffe3f0', top:'buttons', pants:'#444a78', hair:'#2b1a14', style:'bun', skin:'#a56c48', scarf:'#ffd34d' },
  walter: { shirt:'#ffcf24', trim:'#c98a12', top:'buttons', pants:'#3a4a63', hair:'#b9b4c4', style:'short', stache:true, blush:true, skin:'#f3c3a0', h:1.04, shoe:'#e2483d' }, // from 003, the only man who ever got out
  baby: { shirt:'#9fd8ef', trim:'#fff', top:'stripe', pants:'#9fd8ef', hair:'#e0a04a', style:'curl', blush:true, skin:'#fbd3b0', h:.62 } };
const TOWNIES = ['miller','chef','curly','dentist','blonde','neighbor','bob','banker','capkid','teacher'];
export const SPOTS = [[-2.35,0,-.9],[-1.55,0,-.55],[1.65,0,-.6],[2.5,0,-1],[-2.05,.34,-2.6],[-1.1,.34,-2.6],[-.15,.34,-2.6],[.85,.34,-2.6],[1.85,.34,-2.6],[2.8,.34,-2.65],
  [-2.55,.68,-3.3],[-1.6,.68,-3.3],[-.62,.68,-3.3],[.38,.68,-3.3],[1.36,.68,-3.3],[2.35,.68,-3.3],[-2.1,1.02,-4],[-1.1,1.02,-4],[-.12,1.02,-4],[.9,1.02,-4],[1.9,1.02,-4]];

const ground = (sc, col, r = 300, y = 0) => { const g = add(sc, new THREE.CircleGeometry(r, 48), M(col, { roughness: .95 }), 0, y, 0); g.rotation.x = -Math.PI/2; g.castShadow = false; return g; };
const SETS = {
  square: (E) => town(E), sunset: (E) => town(E, { sunset: true }),
  /** road out of town, running along x. "YOU ARE LEAVING" sign at x = 1.6 */
  roadSunset: (E) => SETS.road(E, true),
  road(E, sunset) { const sc = new THREE.Scene(); skies(sc, sunset); light(sc, E, { sunset, target: [0,1,0], box: 10 }); clouds(sc, [[-30,36,-120,22],[34,50,-130,26]], sunset ? '#ffd2c0' : '#ffffff'); ground(sc, '#79c457');
    const r = add(sc, new THREE.PlaneGeometry(120, 3.4), M('#6d7486', { roughness: .95 }), 0, .012, .2); r.rotation.x = -Math.PI/2; r.castShadow = false; for (let i = -14; i < 15; i++) B(sc, 1.1, .02, .14, M('#ffe08a'), i*2.4, .02, .2, .005);
    const s = props.billboard(['YOU ARE LEAVING','*HOLLOW PINE'], { w: 2.7, h: 1.25, y: 2.75 }); s.position.set(.35, 0, -2.4); sc.add(s); [[-4.4,-4,1.2],[-2,-6,1.5],[4.6,-4.4,1.3],[7,-6,1.7],[-7.5,-6,1.8],[2.6,-8,1.8]].forEach(([x,z,k]) => pine(sc,x,z,k)); for (let i = 0; i < 14; i++) pine(sc, -30+i*4.6, -20-(i%3)*3, 2.3+(i%4)*.3, '#2c7f58'); return { sc }; },
  /** sandy beach + sea: Florida, holidays, cruises */
  beach(E) { const sc = new THREE.Scene(); skies(sc); light(sc, E, { box: 11, target: [0,1.5,0] }); clouds(sc, [[-28,40,-120,20],[30,30,-130,24]]); ground(sc, '#f3dca2'); const w = add(sc, new THREE.PlaneGeometry(400, 160), M('#27a5d6', { roughness: .25 }), 0, .03, -86); w.rotation.x = -Math.PI/2; w.castShadow = false; const f = B(sc, 400, .05, .5, M('#fff'), 0, .03, -6, .02); [[-3.6,-3.6,4.4],[3.8,-4.2,5]].forEach(([x,z,h]) => { const p = props.palm(h); p.position.set(x,0,z); if (x > 0) p.rotation.y = Math.PI; sc.add(p); }); return { sc }; },
  /** open sea; the ship is set.ship (deck y = 2.05, open foredeck x 1.4..5) */
  sea(E) { const sc = new THREE.Scene(); skies(sc); light(sc, E, { box: 10, target: [1,2,0] }); clouds(sc, [[-30,30,-120,22],[26,44,-130,26],[60,24,-120,18]]); const w = add(sc, new THREE.PlaneGeometry(600, 600), M('#1f8fcb', { roughness: .22 }), 0, 0, 0); w.rotation.x = -Math.PI/2; w.castShadow = false; const ship = props.ship(); ship.position.y = -.35; sc.add(ship); const fo = []; for (let i = 0; i < 26; i++) { const b = B(sc, 1.2+rnd(i), .04, .12, M('#c9f0ff'), 0, .03, 2+rnd(i+40)*9, .02); fo.push(b); }
    return { sc, ship, update(t) { ship.position.y = -.35+Math.sin(t*2)*.05; ship.rotation.z = Math.sin(t*1.6)*.012; fo.forEach((b, i) => b.position.x = ((rnd(i+9)*30 - t*3.2) % 30 + 30) % 30 - 15); } }; },
  /** back yard: fence, house wall */
  yard(E) { const sc = new THREE.Scene(); skies(sc); light(sc, E, { box: 9 }); clouds(sc, [[-30,44,-120,22],[24,34,-130,24]]); ground(sc, '#79c457'); for (let i = 0; i < 26; i++) B(sc, .34, 1.3, .08, M('#fff6e6'), -5.2+i*.42, .65, -4, .03); B(sc, 11, .12, .06, M('#efe0c4'), 0, .9, -3.94, .02); building(sc, -6.6, -7.5, 5.4, 6.2, '#e8b45a', 'BOB & SON', '#3b6fc4', .3); [[3.4,-6.4,1.4],[5.8,-7,1.7],[-1.6,-8,1.6],[1,-9,1.9]].forEach(([x,z,k]) => pine(sc,x,z,k)); return { sc }; } };
/** room({ wall, floor, trim, window, sign, night }): open front, back wall z = -3, side walls x = ±3 */
function room(E, { wall='#f2b8a0', wall2='#e79f86', floor='#b9784a', window:win=true, sign=null, picture=null, night=false }={}) { const sc = new THREE.Scene(); sc.background = new THREE.Color(wall); light(sc, E, { room: true, sun: night ? 1.7 : 2.1, box: 7, target: [0,1,-1] });
  const wp = tex(256,256,(g)=>{ g.fillStyle=wall; g.fillRect(0,0,256,256); g.fillStyle=wall2; for (let i=0;i<4;i++) g.fillRect(i*64,0,30,256); }); wp.wrapS=wp.wrapT=THREE.RepeatWrapping; wp.repeat.set(3,1); const wm = new THREE.MeshStandardMaterial({ map: wp, roughness: .9 });
  B(sc,6.2,.1,9,M(floor),0,-.05,1,.02); for (let i=0;i<9;i++) B(sc,.02,.012,9,M(new THREE.Color(floor).multiplyScalar(.8)),-2.7+i*.68,.002,1,.004); const b = add(sc,new THREE.PlaneGeometry(6.2,5.4),wm,0,2.7,-3); b.castShadow=false; for (const s of [-1,1]) { const p = add(sc,new THREE.PlaneGeometry(9,5.4),wm,s*3.05,2.7,1.4); p.rotation.y=-s*Math.PI/2; p.castShadow=false; } B(sc,6.2,.24,.08,M('#fff6e6'),0,.12,-2.96,.02); B(sc,6.2,.14,.1,M('#fff6e6'),0,4.6,-2.96,.03);
  if (win) { B(sc,1.7,1.9,.12,M('#fff6e6'),-1.55,2.55,-2.97,.04); const g = add(sc,new THREE.PlaneGeometry(1.45,1.65),new THREE.MeshBasicMaterial({ map: tex(256,290,(g)=>{ const q=g.createLinearGradient(0,0,0,290); q.addColorStop(0,night?'#101a4a':'#4fa8f2'); q.addColorStop(1,night?'#3a3f8f':'#cdeeff'); g.fillStyle=q; g.fillRect(0,0,256,290); if (night) { g.fillStyle='#fff3c4'; g.beginPath(); g.arc(190,70,32,0,7); g.fill(); for (let i=0;i<14;i++) g.fillRect(rnd(i)*250,rnd(i+30)*170,5,5); } g.fillStyle=night?'#17305a':'#3a9a60'; for (const [x,h] of [[50,120],[120,160],[200,110]]) { g.beginPath(); g.moveTo(x,290-h); g.lineTo(x+52,300); g.lineTo(x-52,300); g.fill(); } }) }),-1.55,2.55,-2.9); B(sc,.06,1.65,.05,M('#fff6e6'),-1.55,2.55,-2.88,.01); B(sc,1.45,.06,.05,M('#fff6e6'),-1.55,2.55,-2.88,.01); }
  if (sign) { const s = add(sc,new THREE.PlaneGeometry(1.7,.55),new THREE.MeshStandardMaterial({ map: tex(768,250,props.lettering([sign],'#2b2f45','#ffe6a3')) }),0.42,3.3,-2.93); B(sc,1.84,.69,.06,M('#f2b52c'),0.42,3.3,-2.97,.03); } if (picture) { const p = props.card(1.1,1.1,picture); p.position.set(1.2,2.3,-2.93); sc.add(p); } return { sc }; }

export function makeStage(E) {
  const people = {}, sets = {}, over = [], cues = [], cam = camera(38), pr = {};
  const P = (n) => people[n] ??= new Person(CAST[n]);
  /** a set by name, or room options with a key: set('office', { wall … }) */
  const set = (n, o) => sets[n] ??= SETS[n] ? SETS[n](E, o) : room(E, o);
  /** a cached prop: prop('bag', () => props.suitcase()) */
  const prop = (k, f) => pr[k] ??= f();
  const crowdPool = SPOTS.map((s, i) => { const n = TOWNIES[(i*3+Math.floor(i/10)) % 10]; return i < 10 ? P(n) : new Person({ ...CAST[n], shirt: ['#f0648c','#2fa7b8','#f4c533','#7a56c9','#ff8f3c','#3f9e5a','#e9574a','#3b82d0'][(i*5+2)%8], pants: ['#3c4f82','#6b4a35','#44506e'][i%3] }); });
  const gt = goat(), blink = (t, i = 0) => ((t + rnd(i)*2.7) % 2.7) < .11 ? 1 : 0;
  const S = { E, over, cues, T, Wd, L, Le, THREE, ...lib, v3, mix, props, kit, SPOTS, set, prop, blink,
    goat: gt, person: P,
    /** start a frame in a set: everything placed earlier is removed */
    begin(name, o) { const s = set(name, o); const d = s.sc.userData.dyn; d.clear(); d.position.set(0,0,0); for (const p of [...Object.values(people), ...crowdPool]) { p.grip[0].clear(); p.grip[1].clear(); p.g.scale.setScalar(p.o.h || 1); } S.cur = s; s.update?.(S.now); return s; },
    /** place a person: put('hero', [x,y,z], turn, state) */
    put(n, pos, ry = 0, st = {}) { const p = typeof n === 'string' ? P(n) : n; S.cur.sc.userData.dyn.add(p.g); p.at(...pos, ry); p.set(st); return p; },
    /** place a prop / the goat: obj(o, [x,y,z], turn, scale) */
    obj(o, pos = [0,0,0], ry = 0, sc = 1) { S.cur.sc.userData.dyn.add(o); o.position.set(...pos); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; },
    /** put something in a hand: hold(person, 0 = left on their -x side / 1, obj, [rx,ry,rz], [x,y,z], scale) */
    hold(p, side, o, rot = [0,0,0], pos = [0,0,0], sc = 1) { p.grip[side].add(o); o.position.set(...pos); o.rotation.set(...rot); o.scale.setScalar(sc); return o; },
    /** the townspeople on the steps: crowd(t, (i, spot) => state, { spots, skip, max }) */
    crowd(t, f = () => ({}), { spots = SPOTS, skip = [], from = 0, max = 99 } = {}) { spots.forEach((s, i) => { if (skip.includes(i) || i < from || i >= max || !crowdPool[i]) return; S.put(crowdPool[i], s, s[3] ?? -s[0]*.05, { blink: blink(t, i), bob: Math.sin(t*5+i*1.7)*.012, ...f(i, s) }); }); },
    crowdPool,
    /** camera move + render. from/to = [x,y,z] position pairs, look pairs, k 0..1 */
    shoot(p0, p1, l0, l1, k, { fov = 38, roll = 0, shake = 0, focus, ap = .0004, exposure = .92, ...look } = {}) { const t = S.now, a = mix(p0, p1, k), b = mix(l0, l1, k); a[0] += Math.sin(t*1.7)*.012 + Math.sin(t*91)*.03*shake; a[1] += Math.sin(t*2.3)*.009 + Math.cos(t*77)*.03*shake;
      cam.fov = fov; cam.position.copy(v3(a)); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(v3(b)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); E.render(S.cur.sc, cam, { t, focus: focus ?? cam.position.distanceTo(v3(b)), aperture: ap, maxblur: .005, bloom: .1, bloomThreshold: 1, exposure, sat: 1.16, vignette: .1, grain: 0, warm: .012, ...look }); },
    /** screen position [x, y] (1080×1920) of a world point, with the last camera */
    screen(p) { const v = v3(p).project(cam); return [(v.x+1)*540, (1-v.y)*960]; },
    cue(t, type, x = {}) { cues.push({ t: +Math.max(0, t).toFixed(3), type, ...x }); },
    /** 0..1 lip movement while the narration is speaking */
    talk(t) { const w = T.words.find((w) => t >= w.s && t < w.e); return w ? .25 + .75*Math.abs(Math.sin((t - w.s)*17 + .6)) : 0; },
    /** keyframes: kf(t, [[time, value], ...]) eased; values may be arrays */
    kf(t, ks) { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const k = eio(seg(t, ks[i-1][0], ks[i][0])), a = ks[i-1][1], b = ks[i][1]; return Array.isArray(a) ? mix(a, b, k) : lerp(a, b, k); } return ks.at(-1)[1]; },
    /** speech bubble (2D): bubble('BISCUITS!', x, y, k 0..1, { size, col, tail: [x,y] }) */
    bubble(text, x, y, k = 1, { size = 76, col = '#d9271f', tail = null } = {}) { if (k <= 0) return; over.push((g) => { const ls = text.split('\n'); g.font = `900 ${size}px Inter`; const w = Math.max(...ls.map((l) => g.measureText(l).width)) + 84, h = ls.length*size*1.12 + 56; const px = clamp(x, w/2 + 36, 1080 - w/2 - 36); g.translate(px, y); g.scale(eob(clamp(k)), eob(clamp(k))); g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#14141c'; g.fillStyle = '#fff';
      const tp = tail ? [tail[0]-px, tail[1]-y] : [0, h/2+60]; for (const m of ['stroke','fill']) { g.beginPath(); g.moveTo(-34, h/2-8); g.lineTo(tp[0], tp[1]); g.lineTo(34, h/2-8); g[m](); g.beginPath(); g.roundRect(-w/2, -h/2, w, h, 40); g[m](); } g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; ls.forEach((l, i) => g.fillText(l, 0, (i - (ls.length-1)/2)*size*1.12 + 4)); }); },
    /** rubber stamp (2D) that slams in: stamp('REJECTED', x, y, seconds since it hit) */
    stamp(text, x, y, lt, { col = '#d9271f', size = 130, rot = -.16 } = {}) { if (lt < 0) return; over.push((g) => { const s = lerp(1.9, 1, eo(seg(lt, 0, .13))); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha = seg(lt, 0, .08); const ls = text.split('\n'); g.font = `900 ${size}px Inter`; const w = Math.max(...ls.map((l) => g.measureText(l).width)) + 80, h = ls.length*size*1.08 + 50; g.fillStyle = 'rgba(255,250,240,.94)'; g.beginPath(); g.roundRect(-w/2, -h/2, w, h, 24); g.fill(); g.lineWidth = 16; g.strokeStyle = col; g.stroke(); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; ls.forEach((l, i) => g.fillText(l, 0, (i - (ls.length-1)/2)*size*1.08 + 6)); }); },
    confetti(lt) { over.push((g) => { for (let i = 0; i < 90; i++) { const x = rnd(i)*1080 + Math.sin(lt*3+i)*40, y = -60 + ((lt*(520+rnd(i+9)*420) + rnd(i+50)*900) % 1500) - 200; g.save(); g.translate(x, y); g.rotate(lt*5+i); g.fillStyle = ['#e5483c','#ffd34d','#3b82d0','#3fae55','#f0648c'][i%5]; g.fillRect(-13, -8, 26, 16*Math.abs(Math.cos(lt*7+i))+3); g.restore(); } }); } };
  return S;
}
/** wraps shot list: list(S, [[atSeconds, id, draw(lt, d, t)], ...]) */
export const list = (S, a) => ({ cues: S.cues, shots: a.map(([at, id, f]) => ({ at, id, draw: (lt, d, t) => { S.now = t; f(lt, d, t, clamp(lt/d)); } })) });
