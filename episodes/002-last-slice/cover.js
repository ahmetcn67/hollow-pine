// Cover: the kid is about to bite the forbidden slice and the whole town is trying to stop it.
export default function (S) {
  const { begin, put, obj, shoot, prop, props: p } = S; begin('coverRoom', { wall:'#38c6ff', wall2:'#22b4f2', floor:'#e2483d', window:false });
  put('president', [-1.05,0,.9], .4, { mood:'shock', look:[.7,.1], armL:[1.75,-.05,1.5], armR:[0,.1] }); put('neighbor', [.62,0,.1], -.2, { mood:'shock', armL:[0,2.6,.2], armR:[0,2.6,.2] });
  put('hero', [-.3,0,3.0], .1, { mood:'shock', look:[.75,.55], head:[-.02,.05,-.07], armL:[0,.3,.3], armR:[1.55,.3,.8] });
  const s = obj(prop('cs', () => p.slice(1)), [-.05,1.43,3.4], 0, .8); s.rotation.set(0,-.1,-1.25);
  shoot([0,1.5,7.0],[0,1.5,7.0],[0,1.5,0],[0,1.5,0],0,{ fov:38, vignette:0 });
  return { words: [{ t:'DON\'T', y:1290, size:290, col:'#fff' }, { t:'BITE IT!', y:1550, size:290, col:'#ffe02e' }] };
}
