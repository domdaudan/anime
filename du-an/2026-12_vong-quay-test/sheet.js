// Model sheet (thử nét): ?test=model | ?test=model2
import { W, H, LWK } from './engine/cel.js';
import { PAL, headTC, tcFront, tcSide, tcThumb, headKid, kidRunBust, kidSide, povArms } from './engine/chars.js';
export function sheet(g, e, which, t) {
  g.fillStyle = '#7d7894'; g.fillRect(0, 0, W, H);
  const P = PAL[new URLSearchParams(location.search).get('pal') || 'day'];
  const at = (x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); LWK.k = 1 / s * 1.6; f(); g.restore(); LWK.k = 1; };
  if (which === 'model') {
    at(250, 180, .58, () => tcFront(g, P, {}));
    at(760, 640, .58, () => tcSide(g, P, { armOut: 1, mouth: 'talk' }));
    at(200, 1290, 1.1, () => headTC(g, P, { view: 'front', mouth: 'talk' }));
    at(470, 1290, 1.1, () => headTC(g, P, { view: 'front', mouth: 'smirk', lower: 1 }));
    at(760, 1290, 1.1, () => headTC(g, P, { view: 'side' }));
    at(300, 1640, .5, () => tcThumb(g, P, { thumb: 1, mouth: 'smirk' }));
  } else {
    at(300, 260, 1.15, () => headKid(g, P, { view: 'q' }));
    at(620, 260, 1.15, () => headKid(g, P, { view: 'front', E: { mouth: 'shout', brow: [9, -4, 1], open: 1.05, lid: .1 } }));
    at(900, 260, 1.15, () => headKid(g, P, { view: 'side', E: { mouth: 'shout' } }));
    at(330, 700, 1.1, () => kidRunBust(g, e, P, { ph: .1, E: { mouth: 'shout', brow: [9, -4, 1] } }));
    at(760, 1000, 1.2, () => kidSide(g, e, P, { pose: 'skid', E: { mouth: 'oh', open: 1.15, lid: -.2, brow: [-8, -6, 4], sweat: true } }));
    at(260, 1560, 1.2, () => kidSide(g, e, P, { pose: 'run', ph: .25, E: { mouth: 'shout', brow: [-8, -6, 4], sweat: true } }));
    at(640, 1560, 1.2, () => kidSide(g, e, P, { pose: 'gulp', E: { mouth: 'gulp', sweat: true, brow: [-8, -6, 4] } }));
    povArms(g, P, W, H, .25);
  }
}
