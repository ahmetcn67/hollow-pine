// Cover: the kid has waited so long to leave that a white beard has grown, and a very happy neighbour still won't let go.
export default function (S) {
  const { begin, put, prop, obj, shoot, props: p } = S; begin('coverBye', { wall:'#ffd21f', wall2:'#ffc400', floor:'#7a3fe0', window:false });
  put('neighbor', [-.5,.0,2.35], .42, { mood:'happy', look:[.5,.1], head:[0,0,-.16], armL:[1.2,.1,.5], armR:[1.2,-.5,.75] });
  const h = put('hero', [.34,0,2.75], -.12, { mood:'sad', look:[-.1,-.5], head:[-.02,0,.1], armL:[0,.1], armR:[0,.1] }); const b = prop('cbd', () => p.longBeard()); h.head.add(b); b.visible = true; b.userData.len(1);
  shoot([0,1.72,6.3],[0,1.72,6.3],[0,1.95,0],[0,1.95,0],0,{ fov:36, vignette:0 });
  return { words: [{ t:'STILL', y:400, size:270, col:'#fff' }, { t:'HUGGING', y:640, size:250, col:'#ffe02e' }] };
}
