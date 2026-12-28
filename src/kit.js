// Hollow Pine kit: original blocky townspeople, goat, flip-board population sign, town square. All geometry is code.
import * as THREE from 'three';
import { sky, clouds } from './core/world.js';
export const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .72, ...o });
const GC = {};
export function rbox(w, h, d, r = .04) { const key = [w,h,d,r].join(); if (GC[key]) return GC[key];
  const s = 7, g = new THREE.BoxGeometry(1, 1, 1, s, s, s), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), q = new THREE.Vector3();
  // pack subdivisions into the rounded edge
  const m = (u) => { const i = Math.round((u + .5) * s); return i <= 3 ? [-1, i / 3] : [1, (s - i) / 3]; };
  const H = [w/2, h/2, d/2];
  for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)];
    const c = a.map((u, k) => { const [sg, f] = m(u); return sg * (H[k] - r + r * (1 - f)); });
    const inn = c.map((u, k) => Math.max(-(H[k]-r), Math.min(H[k]-r, u)));
    v.set(c[0]-inn[0], c[1]-inn[1], c[2]-inn[2]); if (v.lengthSq() < 1e-9) v.set(n.getX(i), n.getY(i), n.getZ(i)); v.normalize();
    q.set(inn[0]+v.x*r, inn[1]+v.y*r, inn[2]+v.z*r); p.setXYZ(i, q.x, q.y, q.z); n.setXYZ(i, v.x, v.y, v.z); }
  return (GC[key] = g); }
export const add = (par, geo, m, x=0, y=0, z=0) => { const o = new THREE.Mesh(geo, m); o.position.set(x,y,z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
const B = (par, w,h,d, m, x,y,z, r=.04) => add(par, rbox(w,h,d,Math.min(r,w/2.01,h/2.01,d/2.01)), m, x,y,z);
export const S = (r) => GC['s'+r] ??= new THREE.SphereGeometry(r, 20, 14);
const grp = (par, x=0,y=0,z=0) => { const g = new THREE.Group(); g.position.set(x,y,z); par.add(g); return g; };
export function tex(w, h, f) { const c = document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

function face(g, st, o) { // 512x448
  g.clearRect(0,0,512,448); const { mood='neutral', look=[0,0], blink=0, mouth=null } = st; g.lineCap = g.lineJoin = 'round';
  const wide = mood==='shock' ? 1.18 : 1, sq = mood==='sus'||mood==='sly' ? .52 : 1;
  for (const s of [-1,1]) { const x = 256 + s*104, y = 176; g.save(); g.translate(x,y);
    if (blink) { g.strokeStyle='#2a1c1c'; g.lineWidth=13; g.beginPath(); g.arc(0,-14,48,.35,Math.PI-.35); g.stroke(); }
    else { g.save(); g.beginPath(); if (sq<1) g.rect(-90,-14,180,120); else g.rect(-100,-100,200,200); g.clip();
      g.beginPath(); g.ellipse(0,0,58*wide,64*wide,0,0,7); g.fillStyle='#fff'; g.fill(); g.lineWidth=9; g.strokeStyle='#2a1c1c'; g.stroke();
      g.fillStyle='#1b1414'; g.beginPath(); g.arc(look[0]*26, look[1]*24 + (sq<1?14:0), mood==='shock'?17:25, 0, 7); g.fill();
      g.fillStyle='#fff'; g.beginPath(); g.arc(look[0]*26-8, look[1]*24-8+(sq<1?14:0), 7, 0, 7); g.fill(); g.restore();
      if (sq<1) { g.strokeStyle='#2a1c1c'; g.lineWidth=13; g.beginPath(); g.moveTo(-60,-14); g.lineTo(60,-14); g.stroke(); } }
    g.strokeStyle=o.brow; g.lineWidth=22; g.beginPath(); const by = mood==='shock'?-112:mood==='sus'||mood==='sly'?-52:-92, tilt = mood==='sus'? 16*s : mood==='shock'||mood==='sad'? -14*s : mood==='sly' ? 12*s : 0;
    g.moveTo(-44, by+tilt); g.lineTo(44, by-tilt); g.stroke(); 
    if (o.glasses) { g.strokeStyle='#3a2d55'; g.lineWidth=12; g.beginPath(); g.arc(0,0,82,0,7); g.stroke(); } g.restore(); }
  if (o.tears) { g.fillStyle='#6cc6f5'; for (const s of [-1,1]) { g.beginPath(); g.ellipse(256+s*120,285,12,24,0,0,7); g.fill(); } }
  if (o.freckles) { g.fillStyle='rgba(176,92,48,.65)'; for (const s of [-1,1]) for (const [a,b] of [[-26,0],[4,14],[30,-2]]) { g.beginPath(); g.arc(256+s*138+a,274+b,7,0,7); g.fill(); } }
  if (o.blush) { g.fillStyle='rgba(240,110,110,.35)'; for (const s of [-1,1]) { g.beginPath(); g.ellipse(256+s*170,280,38,24,0,0,7); g.fill(); } }
  const y=340; g.strokeStyle='#4a1f1f'; g.lineWidth=13;
  if (mouth!=null && mood!=='shock') { const o2 = 6 + mouth*40, mw = 58 - mouth*14; g.fillStyle='#6b2329'; g.beginPath(); g.ellipse(256,y+6,mw,o2,0,0,7); g.fill(); g.stroke(); if (mouth>.45) { g.save(); g.beginPath(); g.ellipse(256,y+6,mw-6,o2-6,0,0,7); g.clip(); g.fillStyle='#fff'; g.fillRect(190,y-o2,132,17); g.fillStyle='#e0686b'; g.beginPath(); g.ellipse(256,y+o2,32,16,0,0,7); g.fill(); g.restore(); } }
  else if (mood==='sad') { g.beginPath(); g.moveTo(212,y+22); g.quadraticCurveTo(256,y-18,300,y+22); g.stroke(); }
  else if (mood==='sly') { g.beginPath(); g.moveTo(206,y+4); g.quadraticCurveTo(270,y+34,314,y-22); g.stroke(); }
  else if (mood==='shock') { g.fillStyle='#5a1f24'; g.beginPath(); g.ellipse(256,y+14,34,46,0,0,7); g.fill(); g.stroke(); }
  else if (mood==='happy'||mood==='talk') { g.fillStyle='#6b2329'; g.beginPath(); g.moveTo(192,y-16); g.quadraticCurveTo(256,y-6,320,y-16); g.quadraticCurveTo(300,y+58,256,y+58); g.quadraticCurveTo(212,y+58,192,y-16); g.fill(); g.stroke(); g.fillStyle='#fff'; g.fillRect(212,y-8,88,15); }
  else if (mood==='sus') { g.beginPath(); g.moveTo(206,y+16); g.quadraticCurveTo(256,y-12,306,y+16); g.stroke(); }
  else { g.beginPath(); g.moveTo(208,y); g.quadraticCurveTo(256,y+28,304,y); g.stroke(); }
}
function front(g, o) { const c = o.trim || '#fff'; g.clearRect(0,0,256,256);
  if (o.top==='president') { g.fillStyle='#fff'; g.beginPath(); g.moveTo(66,0); g.lineTo(190,0); g.lineTo(136,178); g.lineTo(120,178); g.fill(); g.fillStyle='#d9271f'; g.beginPath(); g.moveTo(110,4); g.lineTo(146,4); g.lineTo(138,32); g.lineTo(152,118); g.lineTo(130,158); g.lineTo(108,118); g.lineTo(118,32); g.fill(); g.strokeStyle='rgba(8,14,34,.8)'; g.lineWidth=5; for (const s of [-1,1]) { g.beginPath(); g.moveTo(128+s*62,0); g.lineTo(128+s*88,46); g.lineTo(128+s*64,58); g.lineTo(128+s*74,72); g.lineTo(130,184); g.stroke(); } g.beginPath(); g.moveTo(130,184); g.lineTo(130,256); g.stroke(); g.fillStyle='#ffcf3a'; for (let i=0;i<3;i++){ g.beginPath(); g.moveTo(206,42+i*12); g.lineTo(219,64+i*12); g.lineTo(193,64+i*12); g.fill(); } g.fillRect(203,86,6,10); return; } g.fillStyle = g.strokeStyle = c; g.lineWidth = 12; g.lineCap='round';
  const k = o.top;
  if (k==='hoodie') { g.lineWidth=9; g.beginPath(); g.moveTo(92,20); g.lineTo(98,86); g.moveTo(164,20); g.lineTo(158,86); g.stroke(); g.globalAlpha=.28; g.fillStyle='#000'; g.beginPath(); g.moveTo(70,170); g.lineTo(186,170); g.lineTo(212,236); g.lineTo(44,236); g.fill(); g.globalAlpha=1; }
  if (k==='stripe') for (let i=0;i<4;i++) g.fillRect(0,28+i*62,256,28);
  if (k==='buttons') { g.fillRect(122,0,12,256); for (let i=0;i<4;i++){ g.beginPath(); g.arc(128,34+i*62,13,0,7); g.fill(); } }
  if (k==='apron') { g.fillRect(48,50,160,206); g.fillRect(62,0,18,60); g.fillRect(176,0,18,60); g.fillStyle='rgba(0,0,0,.14)'; g.fillRect(84,150,88,58); }
  if (k==='suit') { g.beginPath(); g.moveTo(66,0); g.lineTo(190,0); g.lineTo(128,150); g.fill(); g.fillStyle=o.tie||'#c33'; g.beginPath(); g.moveTo(112,6); g.lineTo(144,6); g.lineTo(152,92); g.lineTo(128,126); g.lineTo(104,92); g.fill(); }
  if (k==='sash') { g.lineWidth=52; g.lineCap='butt'; g.beginPath(); g.moveTo(-10,0); g.lineTo(266,250); g.stroke(); g.save(); g.translate(128,125); g.rotate(.735); g.fillStyle='#7a2430'; g.font='900 36px Inter'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('MAYOR',0,0); g.restore(); }
  if (k==='pine') { for (let i=0;i<3;i++){ g.beginPath(); g.moveTo(128,50+i*36); g.lineTo(178,120+i*36); g.lineTo(78,120+i*36); g.fill(); } g.fillRect(118,186,20,30); }
}
export class Person { constructor(o) { this.o = o; const G = this.g = new THREE.Group(), skin = M(o.skin||'#F1BE94',{roughness:.6}), sh = M(o.shirt), pa = M(o.pants||'#2f3a5c'), hr = M(o.hair||'#3a241b'), shoe = M(o.shoe||'#f4f1ea');
  this.legs = [-1,1].map((s) => { const p = grp(G, s*.17, .72, 0); B(p,.3,.62,.32,pa,0,-.3,0,.05); B(p,.32,.16,.44,shoe,0,-.64,.05,.06); return p; });
  this.body = grp(G,0,.7,0); const b = this.body; B(b,.72,.7,.4,sh,0,.35,0,.07);
  const ft = add(b,new THREE.PlaneGeometry(.6,.6),new THREE.MeshStandardMaterial({map:tex(512,512,(g)=>{ g.scale(2,2); front(g,o); }),transparent:true,roughness:.8}),0,.35,.2035); ft.castShadow=false;
  if (o.top==='president') { const L2=.98, a=-.80, sg=grp(b,-.0,.35,.225); sg.rotation.z=a; const bl=M('#1f56b8'); B(sg,L2,.17,.035,bl,0,0,0,.012); B(sg,L2,.035,.038,M('#e02a22'),0,.095,0,.012);
    const tp=add(sg,new THREE.PlaneGeometry(.8,.15),new THREE.MeshStandardMaterial({transparent:true,roughness:.6,map:tex(1024,192,(g)=>{ g.fillStyle='#ffd34d'; g.font='900 150px Inter'; g.textAlign='center'; g.textBaseline='middle'; g.letterSpacing='8px'; g.fillText('PRESIDENT',512,104); })}),0,-.005,.02); tp.castShadow=false; B(b,.2,.05,.44,bl,-.32,.7,0,.02); }
  if (o.top==='hoodie') B(b,.6,.16,.46,sh,0,.69,-.02,.07); if (o.scarf) B(b,.56,.15,.5,M(o.scarf),0,.7,0,.07);
  this.fore = []; this.grip = [];
  this.arms = [-1,1].map((s, i) => { const p = grp(b, s*.48, .62, 0); B(p,.23,.34,.28,sh,0,-.1,0,.08); const f = this.fore[i] = grp(p,0,-.25,0); B(f,.22,.26,.265,sh,0,-.07,0,.075); B(f,.17,.13,.2,skin,0,-.235,0,.05);
    for (const z of [-.068,0,.068]) B(f,.13,.15,.062,skin,0,-.345,z,.028); B(f,.075,.13,.075,skin,-s*.085,-.25,.105,.03).rotation.x=-.45; this.grip[i] = grp(f,0,-.33,0); return p; });
  if (o.pack) { B(b,.56,.6,.26,M(o.pack),0,.38,-.32,.1); B(b,.4,.24,.1,M('#b32f2a'),0,.24,-.47,.05); for (const s of [-1,1]) B(b,.09,.6,.03,M(o.pack),s*.25,.37,.205,.012); }
  this.head = grp(b,0,.72,0); const h = this.head; B(h,.62,.56,.54,skin,0,.29,0,.12); B(h,.085,.085,.09,skin,0,.225,.29,.04);
  for (const s of [-1,1]) B(h,.07,.14,.12,skin,s*.33,.27,0,.03);
  this.cv = document.createElement('canvas'); this.cv.width=512; this.cv.height=448; this.ft = new THREE.CanvasTexture(this.cv); this.ft.colorSpace = THREE.SRGBColorSpace; this.ft.anisotropy=8;
  const f = add(h,new THREE.PlaneGeometry(.56,.49),new THREE.MeshStandardMaterial({map:this.ft,transparent:true,roughness:.6}),0,.27,.2735); f.castShadow=false;
  const H = (w,hh,d,x,y,z,r=.07) => B(h,w,hh,d,hr,x,y,z,r);
  const back = () => H(.67,.42,.2,0,.38,-.21,.08);
  if (o.style==='messy') { back(); H(.68,.17,.6,0,.56,-.02); [[-.24,.62,.18,.35],[-.08,.66,.2,-.2],[.1,.65,.2,.3],[.25,.61,.16,-.35],[-.15,.7,-.05,.2],[.14,.71,-.08,-.3]].forEach(([x,y,z,a]) => { H(.22,.17,.24,x,y,z,.06).rotation.set(.25,a,a); }); }
  if (o.style==='short') { back(); H(.67,.17,.6,0,.57,-.02); }
  if (o.style==='bob') { back(); H(.7,.18,.62,0,.57,-.01); for (const s of [-1,1]) H(.13,.5,.46,s*.32,.32,-.06); }
  if (o.style==='bun') { back(); H(.68,.16,.6,0,.57,-.02); const m=add(h,S(.17),hr,0,.76,-.08); m.scale.y=.85; }
  if (o.style==='curly') for (let i=0;i<20;i++) { const a=i*2.4, r=.31*Math.sqrt((i+.5)/20); add(h,S(.13),hr,Math.cos(a)*r,.6+.1*(1-i/20),Math.sin(a)*r*.85-.03); if(i<9) add(h,S(.12),hr,(i-4)*.075,.36,-.27); }
  if (o.hat==='cap') { const m=M(o.hatCol); B(h,.67,.2,.6,m,0,.6,-.02,.1); B(h,.5,.05,.26,m,0,.535,.38,.025); }
  if (o.hat==='beanie') { const m=M(o.hatCol); B(h,.68,.26,.6,m,0,.62,-.02,.13); B(h,.7,.11,.62,M('#fff4e2'),0,.52,-.02,.05); add(h,S(.09),M('#fff4e2'),0,.8,0); }
  if (o.hat==='chef') { const m=M('#ffffff'); B(h,.62,.18,.56,m,0,.62,-.02,.05); B(h,.76,.24,.68,m,0,.8,-.02,.12); }
  if (o.style==='curl') [[0,.6,.1,.1],[.05,.68,.1,.075],[.0,.74,.1,.05]].forEach(([x,y,z,q])=>add(h,S(q),hr,x,y,z));
  if (o.style==='president') { const sh2=new THREE.Shape(); sh2.moveTo(-.335,.2); sh2.lineTo(-.35,.46); sh2.quadraticCurveTo(-.36,.56,-.31,.6); sh2.quadraticCurveTo(-.36,.68,-.29,.7); sh2.quadraticCurveTo(-.12,.8,.06,.77); sh2.quadraticCurveTo(.24,.74,.27,.64); sh2.quadraticCurveTo(.36,.6,.35,.46); sh2.lineTo(.335,.2); sh2.lineTo(.295,.2); sh2.lineTo(.285,.42); sh2.quadraticCurveTo(.25,.52,.14,.515); sh2.quadraticCurveTo(.05,.46,-.05,.5); sh2.quadraticCurveTo(-.25,.55,-.285,.42); sh2.lineTo(-.295,.2); sh2.closePath();
    const eg=new THREE.ExtrudeGeometry(sh2,{depth:.5,bevelEnabled:true,bevelSize:.02,bevelThickness:.03,bevelSegments:4,curveSegments:16}); add(h,eg,hr,0,0,-.24); H(.66,.5,.14,0,.38,-.27,.06);
    [[0,.655,.27,.31,.085,.1,-.1],[-.1,.7,.24,.24,.075,.1,.12],[.16,.6,.27,.16,.06,.07,-.35]].forEach(([x,y,z,a,b2,c,r])=>{ const m=add(h,S(1),hr,x,y,z); m.scale.set(a,b2,c); m.rotation.z=r; });
    this.brows=[-1,1].map((s)=>H(.135,.042,.05,s*.115,.4,.285,.02)); }
  if (o.stache) for (const s of [-1,1]) H(.17,.075,.07,s*.08,.155,.29,.034).rotation.z=-s*.22;
  if (o.beard) { H(.64,.2,.1,0,.05,.25,.05); }
  G.scale.setScalar(o.h||1); this.set({}); }
  at(x,y,z,ry=0){ this.g.position.set(x,y,z); this.g.rotation.y=ry; return this; }
  set({mood='neutral',look=[0,0],blink=0,armL=[0,.06],armR=[0,.06],walk=null,mouth=null,head=[0,0,0],bob=0,lean=0}) {
    const k=[mood,look.map(v=>v.toFixed(2)),blink,mouth==null?'':mouth.toFixed(1)].join(); if (k!==this.k) { this.k=k; face(this.cv.getContext('2d'),{mood,look,blink,mouth},{brow:this.o.hair||'#3a241b',...this.o}); this.ft.needsUpdate=true; }
    // arm = [forward swing, sideways lift]
    [armL,armR].forEach((a,i)=>{ const q=i?1:-1; this.arms[i].rotation.set(-a[0],0,q*a[1]); this.fore[i].rotation.set(-(a[2]??.12),0,q*(a[3]||0)); });
    this.mouth=mouth; const s = walk==null?0:Math.sin(walk)*.6; this.legs[0].rotation.x=s; this.legs[1].rotation.x=-s;
    this.body.position.y=.7+bob+(walk==null?0:Math.abs(Math.cos(walk))*.035); this.body.rotation.x=lean; this.head.rotation.set(...head); return this; } }

export function goat() { const g = new THREE.Group(), w = M('#fbf6ea'), d = M('#6b5a4c'), p = M('#efb3a6');
  B(g,.46,.44,.8,w,0,.62,0,.15); for (const x of [-.15,.15]) for (const z of [-.27,.27]) { B(g,.13,.4,.14,w,x,.24,z,.04); B(g,.14,.09,.16,d,x,.045,z,.03); }
  const h = grp(g,0,.92,.42); g.userData.head=h; B(h,.34,.36,.36,w,0,.1,.02,.09); B(h,.24,.2,.2,p,0,.01,.23,.07); B(h,.1,.2,.08,w,0,-.17,.18,.035);
  for (const s of [-1,1]) { B(h,.2,.09,.06,w,s*.25,.13,0,.03).rotation.z=-s*.35; const c=add(h,new THREE.ConeGeometry(.05,.24,10),d,s*.09,.36,-.04); c.rotation.x=-.35;
    const e=add(h,S(.075),M('#fff'),s*.12,.16,.19); add(h,S(.036),M('#1b1414'),s*.14,.16,.25); B(h,.02,.03,.01,d,s*.05,.02,.334,.004); }
  B(g,.1,.14,.1,w,0,.84,-.42,.04); add(g,new THREE.TorusGeometry(.2,.035,8,20),M('#c93a3a'),0,.8,.36).rotation.x=1.1; add(g,S(.06),M('#ffcf3a',{metalness:.4,roughness:.3}),0,.62,.5); return g; }

const DT = {}; const digit = (ch, half) => DT[ch+half] ??= tex(256,192,(g)=>{ g.fillStyle='#20232e'; g.fillRect(0,0,256,192); g.fillStyle=half==='t'?'rgba(255,255,255,.07)':'rgba(0,0,0,.18)'; g.fillRect(0,0,256,192); g.fillStyle='#fff8e6'; g.font='900 330px Inter'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(ch,128,half==='t'?204:12); });
class Flip { constructor(par,x,y,z,w=1.12,h=1.62){ this.g=grp(par,x,y,z); this.h=h; const P=(s)=>{ const geo=new THREE.PlaneGeometry(w,h/2-.012); geo.translate(0,s*h/4,0); const m=add(this.g,geo,new THREE.MeshStandardMaterial({roughness:.5,side:THREE.DoubleSide}),0,0,0); return m; };
    B(par,w+.12,h+.12,.1,M('#12141b'),x,y,z-.08,.05); this.t=P(1); this.b=P(-1); this.f=P(1); this.f2=P(-1); this.f.position.z=this.f2.position.z=.015; }
  set(a,b,p){ this.t.material.map=digit(b,'t'); this.b.material.map=digit(p>=1?b:a,'b'); this.f.material.map=digit(a,'t'); this.f2.material.map=digit(b,'b'); this.f.visible=p<.5; this.f2.visible=p>=.5&&p<1; this.f.rotation.x=p*Math.PI; this.f2.rotation.x=-(1-p)*Math.PI; } }

const brick=(c,line)=>{ const t=tex(256,256,(g)=>{ g.fillStyle=c; g.fillRect(0,0,256,256); for(let r=0;r<8;r++) for(let i=-1;i<4;i++){ const v=Math.sin(r*7.3+i*3.1); g.fillStyle=v>0?`rgba(255,255,255,${v*.09})`:`rgba(0,0,0,${-v*.09})`; g.fillRect(i*64+(r%2)*32,r*32,64,32); g.strokeStyle=line; g.lineWidth=3; g.strokeRect(i*64+(r%2)*32,r*32,64,32);} }); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; };
function building(sc,x,z,w,h,col,name,aw,ry=0){ const g=grp(sc,x,0,z); g.rotation.y=ry; const t=brick(col,'rgba(0,0,0,.13)'); t.repeat.set(w/1.6,h/1.6);
  add(g,new THREE.BoxGeometry(w,h,4),new THREE.MeshStandardMaterial({map:t,roughness:.9}),0,h/2,-2); const cr=M('#fff3dc'); B(g,w+.35,.35,4.3,cr,0,h,-2,.08); B(g,w+.15,.18,.2,cr,0,3.05,.05,.05);
  const gl=M('#4f86a8',{roughness:.15,metalness:.2}), n=Math.max(2,Math.floor(w/1.7));
  for(let y=4.1;y<h-.9;y+=1.9) for(let i=0;i<n;i++){ const wx=(i-(n-1)/2)*w/n; B(g,1.02,1.32,.12,cr,wx,y,.03,.04); B(g,.8,1.1,.1,gl,wx,y,.08,.02); B(g,.05,1.1,.05,cr,wx,y,.14,.02); B(g,.8,.05,.05,cr,wx,y,.14,.02); B(g,1.15,.12,.26,cr,wx,y-.7,.12,.04); }
  B(g,w*.86,2.2,.14,M(aw),0,1.2,.03,.05); B(g,w*.44,1.55,.1,gl,-w*.16,1.35,.1,.03); B(g,w*.2,1.95,.1,M('#fff3dc'),w*.27,1.02,.1,.04); B(g,w*.13,1.1,.06,gl,w*.27,1.3,.15,.03);
  for(let i=0;i<9;i++){ const s=B(g,w*.9/9,.07,1.1,M(i%2?'#fff8ea':aw),(i-4)*w*.9/9,2.5,.52,.02); s.rotation.x=.38; }
  const p=add(g,new THREE.PlaneGeometry(w*.86,.62),new THREE.MeshStandardMaterial({map:tex(768,144,(c)=>{ c.fillStyle='#2b2f45'; c.fillRect(0,0,768,144); c.fillStyle='#ffe6a3'; c.font='900 92px Inter'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(name,384,78); })}),0,3.5,.09); p.castShadow=false; }
export function pine(sc,x,z,s=1,c='#2f8f5b'){ const g=grp(sc,x,0,z); add(g,new THREE.CylinderGeometry(.18,.24,1,10),M('#7a4b2e'),0,.5,0); for(let i=0;i<4;i++) add(g,new THREE.ConeGeometry(1.35-i*.27,1.5,12),M(new THREE.Color(c).multiplyScalar(.86+i*.09)),0,1.5+i*.82,0); g.scale.setScalar(s); }
export function light(sc,E,{sunset=false,target=[0,1,-1],box=12,sun:si=3.1,room=false}={}){ sc.environment=E.envMap; sc.environmentIntensity=room?.5:.32; sc.userData.dyn=grp(sc);
  const sun=new THREE.DirectionalLight(sunset?'#ffb473':'#fff0d2',sunset?3.3:si); sun.position.set(target[0]+(sunset?13:9),target[1]+(sunset?9:14),target[2]+12); sun.target.position.set(...target); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.normalBias=.03; sun.shadow.bias=-.0004; sun.shadow.radius=3; Object.assign(sun.shadow.camera,{left:-box,right:box,top:box,bottom:-box,near:1,far:60}); sc.add(sun,sun.target); sc.add(new THREE.HemisphereLight(sunset?'#ffd0c8':'#d6ecff',sunset?'#c98a78':'#d7a873',sunset?1.0:room?1.5:1.15)); }
export function skies(sc,sunset){ sky(sc,sunset?{top:'#6a58b8',horizon:'#ffb27a'}:{top:'#2f8cf0',horizon:'#c4eaff'}); }
export function town(E,{sunset=false}={}){ const sc=new THREE.Scene(); skies(sc,sunset); light(sc,E,{sunset});
  clouds(sc,[[-32,42,-120,20],[30,56,-130,26],[6,78,-140,22],[-52,26,-120,16]],sunset?'#ffd2c0':'#ffffff');
  const pv=tex(512,512,(g)=>{ g.fillStyle='#cfa878'; g.fillRect(0,0,512,512); for(let r=0;r<8;r++) for(let i=-1;i<5;i++){ const v=.5+.5*Math.sin(r*5.1+i*8.7); g.fillStyle=`hsl(${32+v*6},${48+v*8}%,${69+v*7}%)`; g.beginPath(); g.roundRect(i*128+(r%2)*64+4,r*64+4,120,56,9); g.fill(); } }); pv.wrapS=pv.wrapT=THREE.RepeatWrapping; pv.repeat.set(16,16);
  const fl=add(sc,new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({map:pv,roughness:.95}),0,0,0); fl.rotation.x=-Math.PI/2; fl.castShadow=false; const gr=add(sc,new THREE.CircleGeometry(300,40),M('#79c457'),0,-.03,0); gr.rotation.x=-Math.PI/2; gr.castShadow=false;
  const st=M('#efe2c8',{roughness:.9}); for(let i=0;i<4;i++) B(sc,8.4-i*.35,.34,7.2-i*1.05,st,0,.17+i*.34-.001,-5.9-i*.52,.05);
  building(sc,-8.2,-13,6.4,7.6,'#c9573f','DINER','#2f9e92',.22); building(sc,-2.0,-15.5,5.6,9.6,'#e8b45a','DENTIST','#3b6fc4'); building(sc,3.9,-15.5,5.6,8,'#7fb5a8','BAKERY','#d9474f'); building(sc,9.6,-12.5,6.2,8.8,'#b8566e','POST OFFICE','#4d57a8',-.25);
  [[-5.4,-8.6,1.25],[5.5,-8.4,1.15],[-12.5,-8,1.5],[12.6,-7.5,1.4],[-7.4,-3.4,.95],[7.6,-3,.95]].forEach(([x,z,s],i)=>pine(sc,x,z,s,i%2?'#2f8f5b':'#3aa066'));
  for(let i=0;i<16;i++) pine(sc,-34+i*4.5,-27-(i%3)*3,2.7+(i%4)*.35,'#2c7f58');
  // population sign
  const sg=grp(sc,0,0,-7.4), gold=M('#f2b52c',{roughness:.38,metalness:.25}), gn=M('#1f6b4c',{roughness:.6}); for(const s of [-1,1]){ B(sg,.34,7.6,.34,gold,s*2.75,3.8,0,.08); add(sg,S(.3),gold,s*2.75,7.75,0); }
  B(sg,5.9,3.9,.34,gold,0,5.55,0,.16); B(sg,5.5,3.5,.2,gn,0,5.55,.12,.08);
  const tl=add(sg,new THREE.PlaneGeometry(5.3,1.45),new THREE.MeshStandardMaterial({transparent:true,roughness:.6,map:tex(1536,420,(g)=>{ g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#fff6dd'; g.font='900 178px Inter'; g.fillText('HOLLOW PINE',768,130); g.fillStyle='#ffd34d'; g.font='900 122px Inter'; g.letterSpacing='14px'; g.fillText('POPULATION',775,318); })}),0,6.46,.235); tl.castShadow=false;
  const flips=[-1.36,0,1.36].map((x)=>new Flip(sg,x,4.72,.34)); 
  const board=(a,b,p=1)=>flips.forEach((f,i)=>f.set(a[i],b[i],Array.isArray(p)?p[i]:(a[i]===b[i]?1:p))); return { sc, flips, board }; }
export { B, grp, building };
export function suitcase(){ const g=new THREE.Group(), m=M('#d98a3d'); B(g,.2,.44,.6,m,0,-.22,0,.06); for(const z of [-.18,.18]) B(g,.215,.45,.06,M('#7d4520'),0,-.22,z,.02); add(g,new THREE.TorusGeometry(.09,.022,8,16,Math.PI),M('#7d4520'),0,0,0).rotation.y=Math.PI/2; return g; }
