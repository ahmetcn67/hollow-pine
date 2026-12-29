// Cover: the kid has waited so long to leave that a white beard has grown, and a very happy neighbour still won't let go.
export default function (S) {
  const { begin, put, prop, shoot, props: p } = S; begin('coverBye', { wall:'#a24bff', wall2:'#933af5', floor:'#ffcf2e', window:false });
  S.person('hero').o.tears = true;
  const n = put('neighbor', [-.5,-.4,2.2], .5, { mood:'happy', look:[.3,.1], head:[0,-.12,-.16], armL:[1.2,.1,.5], armR:[1.3,-.75,.2] }); n.arms[1].children[0].scale.y = 1.5; n.fore[1].position.y = -.42;
  const h = put('hero', [.27,-.12,2.75], -.08, { mood:'sad', look:[0,-.45], head:[-.02,0,.09], armL:[0,.02], armR:[0,.1] }); const b = prop('cbd', () => p.longBeard()); h.head.add(b); b.position.set(0,0,0); b.visible = true; b.userData.len(.8);
  shoot([0,1.72,6.4],[0,1.72,6.4],[0,1.95,0],[0,1.95,0],0,{ fov:38, vignette:0, exposure:1.05 });
  return { words: [{ t:'LET ME', y:365, size:270, col:'#fff' }, { t:'LEAVE!', y:612, size:270, col:'#ffe02e' }] };
}
