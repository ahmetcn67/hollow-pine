// Cover: the kid dressed up as Grandma, furious, close and turned to the side; a huge name tag; the president is delighted. Words and tag answer each other.
export default function (S) {
  const { begin, put, prop, shoot, props: p } = S; begin('coverName', { wall:'#ffc21a', wall2:'#ffb400', floor:'#ff7a1a', window:false });
  const h = put('hero', [-.36,.12,2.5], .3, { mood:'sus', look:[.7,-.1], head:[.05,0,-.1], armL:[0,.3,.4], armR:[0,.3,.4] }); const w = prop('cw', p.grannyHead); h.head.add(w); w.visible = true; const sh = prop('cs', () => p.shawl()); h.body.add(sh); sh.visible = true;
  const t = S.obj(prop('ct', () => p.nameTag()), [.0,1.06,3.45], 0, 1.5); t.rotation.z = .07; t.userData.set('GRANDMA');
  put('president', [.9,.15,1.0], -.5, { mood:'happy', look:[-.7,.1], armR:[0,.1], armL:[0,.1] });
  shoot([0,1.6,6.6],[0,1.6,6.6],[0,1.72,0],[0,1.72,0],0,{ fov:38, vignette:0, exposure:1.05 });
  return { words: [{ t:'NOT', x:280, y:402, size:300, max:430, col:'#fff' }, { t:'ME!', x:798, y:376, size:300, max:420, col:'#ffe02e' }] };
}
