// Cover: the new kid is one too many, and the whole town is pointing at them.
export default function (S) {
  const { begin, put, crowd, shoot, clamp } = S; begin('square').board('414', '414');
  crowd(1, (i, s) => ({ mood: 'sus', look: [clamp(-s[0]*.4,-1,1), 0], blink: 0, armR: s[0] > 0 ? [1.4,-.25,.1] : [0,.05], armL: s[0] <= 0 ? [1.4,-.25,.1] : [0,.05] }), { from: 4 });
  put('president', [.98, .0, .35], -.35, { mood: 'shock', look: [-.8, -.1], armL: [1.45,.12,.1], armR: [0,.15,.2] }); put('miller', [-1.12, 0, .35], .35, { mood: 'sus', look: [.8, -.1], armR: [1.45,.12,.1], armL: [0,.1] });
  put('hero', [-.04, 0, 3.0], 0, { mood: 'shock', look: [0, .1], head: [-.04, 0, -.06], armL: [1.75,-.12,1.35], armR: [1.75,-.12,1.35] });
  shoot([0,1.35,7.0],[0,1.35,7.0],[0,1.62,0],[0,1.62,0],0,{ fov: 40, vignette: 0 });
  return { words: [{ t: '1 TOO', y: 1270, size: 285, col: '#fff' }, { t: 'MANY!', y: 1530, size: 300, col: '#ffe02e' }] };
}
