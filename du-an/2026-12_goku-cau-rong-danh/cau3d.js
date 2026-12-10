// Cầu Rồng (Đà Nẵng) dựng 3D bằng khuôn the-gioi.js (three.js + twoTone của xưởng podcast). Đơn vị mét; mặt nước y = 0.
// Trục: x dọc cầu (tây → đông, đầu rồng ở đông, nhìn ra biển), z ngang cầu (bắc +z), y lên. Mặt cầu y = 10, rộng 37 m.
// Thân rồng thép vàng uốn sóng ở dải giữa (z = 0), chia thành đoạn ống dài ~4 m để chiêu thức phá được từng đoạn.
// Đầu rồng là cel 2D (chieu.js dauRong) vẽ đè ở điểm chiếu của cổ: vật thể "diễn" là cel, như nhân vật.
// tinh(t) đặt trạng thái bối cảnh theo thời gian (tất định): khí gom làm đá bay lên, tia quét bẻ cột đèn, sóng dội ở kính làm nứt
// mặt cầu, rồng thức (đèn đỏ), lửa nổ trên lưng rồng (đoạn thân bay ra, gãy rủ, cháy sém, cột đèn đổ, mảnh rơi xuống sông bắn nước).
import { THREE, theGioi, ANH_SANG, vomTroi, vongTranh, matNuoc, ctex, rep } from './the-gioi.js';
import { skylinePlate } from './bg.js';
import { rgba, vgrad, airbrush, rng, TAU } from './cel.js';
import { T } from './story.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (x, a, b) => clamp((x - a) / (b - a));
const ss = x => x * x * (3 - 2 * x);
export const DECK = 10, G_RONG = 4.2;   // trọng lực mảnh vỡ (chậm hơn thật: kiểu anime)

// —— đường giữa thân rồng ——
const yThan = x => Math.max(2.2, DECK + 18 * Math.sin(TAU * (x + 37.5) / 150));
const DIEM = [];
for (let x = -430; x <= 75; x += 5) DIEM.push(new THREE.Vector3(x, yThan(x), 0));
DIEM.push(new THREE.Vector3(84, 5.5, 0), new THREE.Vector3(94, 11, 0), new THREE.Vector3(106, 21, 0), new THREE.Vector3(116, 28.5, 0), new THREE.Vector3(123, 32.5, 0));
export const CURVE = new THREE.CatmullRomCurve3(DIEM, false, 'centripetal');
export const CO = [123, 32.5, 0];                 // cuối cổ: chỗ nối đầu rồng (cel)
export const DINH = [0, yThan(0), 0];             // đỉnh bướu nơi Goku đứng (đỉnh ống ~ y 29.9)
export const GOKU = [0, yThan(0) + 2.0 + 1.5, 0]; // giữa ngực Goku
export const TCON = [110, DECK + 1.6, 6];        // giữa ngực Trường Con (đứng trên mặt cầu, phía bắc cổ rồng)
export const KINH = [110, DECK + 1.75, 6.3];
const R_THAN = u => u < .06 ? .9 + u / .06 * .9 : u > .9 ? 1.8 + (u - .9) * 6 : 1.8;   // đuôi nhỏ, cổ to dần

export const NEON = ['#ff3fa4', '#35e7ff', '#ffd23f', '#9a6aff', '#5aff9a'];

export function dungCau() {
  const W3 = theGioi({ fov: 38 }), { scene } = W3, R = rng(7);
  W3.anhSang({ ...ANH_SANG.dem, lit: [.9, .88, 1.15], shade: [.34, .26, .58], fogN: 220, fogF: 2200 });
  W3.huongSang([-.35, .75, .55], [40, 15, 0], 260);   // trăng phía tây bắc, cao
  // —— trời vẽ tay + trăng + mây (2D, dán vào vòm) ——
  vomTroi(W3, (g, e, w, h) => {
    const hz = h * (1 - 300 / 2600);
    vgrad(g, 0, 0, w, hz, [[0, '#02031a'], [.5, '#0e0c40'], [.85, '#2e1658'], [1, '#5a2070']]);
    g.fillStyle = '#1a0a30'; g.fillRect(0, hz, w, h - hz);
    e.fillStyle = '#000'; e.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const x = R() * w, y = R() * hz * .8, a = .25 + R() * .6, s = R() < .08 ? 3 : 2; g.fillStyle = rgba('#ffffff', a); g.fillRect(x, y, s, s); e.fillStyle = rgba('#ffffff', a * .5); e.fillRect(x, y, s, s); }
    for (let i = 0; i < 14; i++) airbrush(g, R() * w, hz * (.55 + R() * .35), 300 + R() * 400, 26 + R() * 30, '#7a3a9a', .35);
    const mx = w * .53, my = hz * .42;   // trăng (hướng nam, trong khung các cú nhìn từ bờ bắc)
    g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(mx, my, 34, 0, TAU); g.fill();
    g.fillStyle = '#e8d8b0'; for (const [dx, dy, r] of [[-10, -6, 7], [9, 10, 5], [13, -12, 4]]) { g.beginPath(); g.arc(mx + dx, my + dy, r, 0, TAU); g.fill(); }
    airbrush(e, mx, my, 140, 140, '#fff0c0', .55); e.fillStyle = '#fff6d8'; e.beginPath(); e.arc(mx, my, 30, 0, TAU); e.fill();
  }, { r: 3200, ht: 2600, duoi: 300, dinh: '#02031a' });
  // —— phố hai bờ sông Hàn (tranh 2D trên vòng trụ) + núi Sơn Trà phía đông ——
  vongTranh(W3, skylinePlate(4096, 420, 21, 'night'), { r: 1500, ht: 150, y: -2, lap: 4 });
  const nui = (() => {
    const w = 2048, h = 512, [c, g] = (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; })();
    const ce = document.createElement('canvas'); ce.width = w; ce.height = h; const e = ce.getContext('2d');
    g.fillStyle = '#160e3a'; g.beginPath(); g.moveTo(0, h);
    for (const [x, y] of [[0, 430], [300, 330], [560, 220], [760, 150], [900, 190], [1080, 110], [1240, 170], [1500, 260], [1800, 360], [2048, 420]]) g.lineTo(x, y);
    g.lineTo(w, h); g.fill(); airbrush(g, 1000, 470, 900, 60, '#ff4fa8', .25);
    e.fillStyle = '#ff2a2a'; e.beginPath(); e.arc(1080, 106, 5, 0, TAU); e.fill(); g.fillStyle = '#ff5050'; g.fillRect(1077, 103, 6, 6);
    return { c, e: ce };
  })();
  vongTranh(W3, nui, { r: 2400, ht: 420, y: -6, goc0: .95, goc: 1.25, thu: -6 });
  // —— sông ——
  matNuoc(W3, { base: '#0a0828' });
  // —— hai bờ: nền đất, kè, nhà gần có cửa sổ sáng ——
  const cuaSo = ctex('cuaso-dem', 256, 256, (g, r) => { g.fillStyle = '#231a44'; g.fillRect(0, 0, 256, 256); for (let y = 8; y < 256; y += 32) for (let x = 8; x < 256; x += 32) { g.fillStyle = r() < .3 ? (r() < .7 ? '#ffcf80' : '#8fdcff') : '#140e2a'; g.fillRect(x, y, 16, 20); } });
  const cuaSoE = ctex('cuaso-dem-e', 256, 256, (g, r) => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); for (let y = 8; y < 256; y += 32) for (let x = 8; x < 256; x += 32) { if (r() < .3) { g.fillStyle = r() < .7 ? 'rgba(255,207,128,.55)' : 'rgba(143,220,255,.5)'; g.fillRect(x, y, 16, 20); } } });
  const datMat = W3.toon('#2a2246');
  for (const [x0, x1] of [[178, 1400], [-1400, -446]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 6, 3000), datMat); b.position.set((x0 + x1) / 2, 0, 0); W3.add(b); }
  const Rn = rng(31);
  for (let i = 0; i < 70; i++) {
    const dong = i % 2 === 0, w = 14 + Rn() * 26, h = 16 + Rn() * (Rn() < .2 ? 110 : 50), d = 14 + Rn() * 20;
    const x = dong ? 200 + Rn() * 500 : -470 - Rn() * 500, z = (Rn() - .5) * 900;
    if (Math.abs(z) < 30) continue;
    const mc = W3.toon('#3a2e66', { map: rep(cuaSo, Math.round(w / 4), Math.round(h / 4)) });
    const me = new THREE.MeshBasicMaterial({ map: rep(cuaSoE, Math.round(w / 4), Math.round(h / 4)) });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mc); m.position.set(x, 3 + h / 2, z); m.userData.me = me; W3.add(m);
  }
  // —— mặt cầu: nhựa đường có vạch làn, dải phân cách, vỉa hè, mép bê tông ——
  const nhua = ctex('nhua-cau', 512, 512, (g, r) => {
    g.fillStyle = '#3a3646'; g.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 3000; k++) { const v = 50 + r() * 40; g.fillStyle = `rgba(${v},${v},${v + 12},.35)`; g.fillRect(r() * 512, r() * 512, 2, 2); }
    g.fillStyle = '#d8d4c4'; for (const zf of [.2, .33, .67, .8]) for (let x = 0; x < 512; x += 128) g.fillRect(x, zf * 512 - 3, 64, 6);
    g.fillStyle = '#e0b830'; for (const zf of [.47, .53]) g.fillRect(0, zf * 512 - 2, 512, 4);
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(620, 1.8, 37), [W3.toon('#5a5470'), W3.toon('#5a5470'), W3.toon('#ffffff', { map: rep(nhua, 31, 1) }), W3.toon('#24203a'), W3.toon('#5a5470'), W3.toon('#5a5470')]);
  deck.position.set(-135, DECK - .9, 0); W3.add(deck);
  for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.BoxGeometry(620, .35, 3), W3.toon('#7a7488')); v.position.set(-135, DECK + .17, s * 16.8); W3.add(v); }
  // trụ cầu
  for (let x = -420; x <= 160; x += 52) { const p = new THREE.Mesh(new THREE.BoxGeometry(4, DECK - 1.8, 26), W3.toon('#4a4462')); p.position.set(x, (DECK - 1.8) / 2, 0); W3.add(p); }
  // lan can: trụ nhỏ (instanced) + hai thanh ngang
  const LC = [], nLC = 2 * 300;
  const lcMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.12, 1.2, .12), W3.toon('#8a84a6'), nLC);
  let iL = 0; for (const s of [-1, 1]) for (let x = -440; x < 170; x += 2.04) { if (iL >= nLC) break; LC.push({ p: new THREE.Vector3(x, DECK + .95, s * 18.3), s }); iL++; }
  lcMesh.count = LC.length; W3.add(lcMesh);
  for (const s of [-1, 1]) { const r1 = new THREE.Mesh(new THREE.BoxGeometry(620, .14, .14), W3.toon('#a8a2c4')); r1.position.set(-135, DECK + 1.55, s * 18.3); W3.add(r1); }
  // cột đèn hai bên: nhóm riêng để bẻ cong, đổ được
  const DEN = [];
  const bongDen = ctex('bong-den', 256, 256, g => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,216,144,.55)'); gr.addColorStop(1, 'rgba(255,216,144,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  const coc = W3.toon('#4a4468'), bulbM = new THREE.MeshBasicMaterial({ color: '#fff2c0' }), bulbE = new THREE.MeshBasicMaterial({ color: '#ffd890' });
  for (const s of [-1, 1]) for (let x = -430; x < 165; x += 28) {
    const gr = new THREE.Group(); gr.position.set(x, DECK + .35, s * 17.2);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.14, .2, 9, 8), coc); pole.position.y = 4.5;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(.14, .14, 2.2), coc); arm.position.set(0, 8.9, -s * 1.0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(.6, .3, .9), coc); head.position.set(0, 8.8, -s * 2.0);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), bulbM); bulb.position.set(0, 8.55, -s * 2.0); bulb.userData.me = bulbE; bulb.userData.bong = false;
    gr.add(pole, arm, head, bulb);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: bongDen, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5 }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(x, DECK + .05, s * 15.2); pool.userData.me = new THREE.MeshBasicMaterial({ map: bongDen, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .35 }); pool.userData.bong = false;
    W3.add(gr); W3.add(pool);
    DEN.push({ gr, pool, x, s, bulb });
  }
  // —— thân rồng: các đoạn ống (hình học toạ độ thế giới, ma trận đặt tay mỗi khung) ——
  const L = CURVE.getLength(), N = Math.round(L / 4), DOAN = [];
  const vang = '#f2b21c';
  for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N, pts = []; for (let k = 0; k <= 6; k++) pts.push(CURVE.getPointAt(u0 + (u1 - u0) * k / 6));
    const sub = new THREE.CatmullRomCurve3(pts), r = R_THAN((u0 + u1) / 2);
    const geo = new THREE.TubeGeometry(sub, 6, r, 14, false);
    const mat = W3.toon(vang); const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false;
    // vòng khớp giữa hai đoạn (che khe khi đoạn rủ xuống)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * .16, 6, 16), W3.toon('#c88a10'));
    const p0 = pts[0], tg = CURVE.getTangentAt(u0); ring.position.copy(p0); ring.lookAt(p0.clone().add(tg)); ring.updateMatrix();
    ring.geometry.applyMatrix4(ring.matrix); ring.position.set(0, 0, 0); ring.rotation.set(0, 0, 0); ring.matrixAutoUpdate = false; ring.updateMatrix();
    W3.add(m); W3.add(ring);
    const c = CURVE.getPointAt((u0 + u1) / 2);
    DOAN.push({ m, ring, mat, u0, u1, r, c, a: pts[0].clone(), b: pts[6].clone(), M: new THREE.Matrix4() });
  }
  // gai lưng + đèn LED hai bên thân (instanced, bám theo ma trận đoạn)
  const GAI = [], LED = [];
  for (let s = 2; s < L - 6; s += 3.2) {
    const u = s / L, p = CURVE.getPointAt(u), tg = CURVE.getTangentAt(u), n = new THREE.Vector3(-tg.y, tg.x, 0).normalize(), r = R_THAN(u), d = Math.floor(u * N);
    if (Math.abs(p.x - DINH[0]) > 4.6) GAI.push({ d, p: p.clone().addScaledVector(n, r + .55), tg, n, k: r / 1.8 });
    for (const sz of [-1, 1]) LED.push({ d, p: p.clone().addScaledVector(n, r * .2).add(new THREE.Vector3(0, 0, sz * r * .98)), s, sz });
  }
  const gaiGeo = new THREE.ConeGeometry(.42, 1.6, 6); gaiGeo.translate(0, .8, 0);
  const gaiM = new THREE.InstancedMesh(gaiGeo, W3.toon('#ffd04a'), GAI.length); W3.add(gaiM);
  const ledM = new THREE.InstancedMesh(new THREE.SphereGeometry(.55, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), LED.length);
  ledM.userData.me = new THREE.MeshBasicMaterial({ color: '#ffffff' }); ledM.userData.bong = false;
  ledM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(LED.length * 3), 3);
  W3.add(ledM);
  // —— mảnh vỡ (instanced): đá gom khí, mảnh thép thân rồng, nhựa đường, gai ——
  const MANH = [], Rm = rng(91);
  const them = (n, f) => { for (let i = 0; i < n; i++) MANH.push(f(i)); };
  // (1) gom khí: đá + nhựa từ đỉnh bướu và mặt cầu bên dưới nổi lên (T.charge), bị thổi bay khi bắn (T.fire)
  them(36, i => { const a = Rm() * TAU, rr = 2 + Rm() * 9, p0 = new THREE.Vector3(DINH[0] + Math.cos(a) * rr, i < 14 ? DINH[1] + 1 : DECK + .3, Math.sin(a) * rr * (i < 14 ? .4 : 1.4));
    return { kieu: 'noi', p0, t0: T.charge + Rm() * .8, len: 3 + Rm() * 6, tBay: T.fire + Rm() * .1, v: new THREE.Vector3(Math.cos(a) * (6 + Rm() * 10), 4 + Rm() * 8, Math.sin(a) * (6 + Rm() * 10)), w: new THREE.Vector3(Rm(), Rm(), Rm()).multiplyScalar(4), s: .25 + Rm() * .7, col: i < 14 ? '#c88a10' : '#4a4660' }; });
  // (2) sóng dội ở kính: mặt cầu quanh Trường Con vỡ, bắn lên
  them(40, () => { const a = Rm() * TAU, rr = 1.5 + Rm() * 7, p0 = new THREE.Vector3(TCON[0] + Math.cos(a) * rr, DECK + .2, TCON[2] + Math.sin(a) * rr);
    return { kieu: 'bay', p0, t0: T.hit + .02 + Rm() * .1, v: new THREE.Vector3(Math.cos(a) * (3 + Rm() * 8), 5 + Rm() * 9, Math.sin(a) * (3 + Rm() * 8)), w: new THREE.Vector3(Rm(), Rm(), Rm()).multiplyScalar(6), s: .2 + Rm() * .6, col: '#3a3646' }; });
  // (3) nổ trên lưng rồng: thép vàng, gai, đèn
  them(90, () => { const a = Rm() * TAU, b = (Rm() - .3) * 1.4, sp = 10 + Rm() * 22, p0 = new THREE.Vector3(DINH[0] + (Rm() - .5) * 6, DINH[1] + (Rm() - .2) * 3, (Rm() - .5) * 3);
    return { kieu: 'bay', p0, t0: T.boom + 3 / 24, v: new THREE.Vector3(Math.cos(a) * Math.cos(b) * sp, Math.sin(b) * sp + 8, Math.sin(a) * Math.cos(b) * sp), w: new THREE.Vector3(Rm(), Rm(), Rm()).multiplyScalar(7), s: .3 + Rm() * 1.1, col: Rm() < .7 ? '#f2b21c' : '#5a3a1a' }; });
  for (const m of MANH) {   // thời điểm chạm nước (giải y(t) = 0) → bắn nước
    const v0 = m.kieu === 'noi' ? m.v : m.v, y0 = m.kieu === 'noi' ? null : m.p0.y, tb = m.kieu === 'noi' ? m.tBay : m.t0;
    const py = m.kieu === 'noi' ? m.p0.y + m.len : y0;
    const dt = (v0.y + Math.sqrt(v0.y * v0.y + 2 * G_RONG * py)) / G_RONG; m.tNuoc = tb + dt;
    const px = (m.kieu === 'noi' ? m.p0.x : m.p0.x) + v0.x * dt, pz = m.p0.z + v0.z * dt;
    m.trenCau = Math.abs(pz) < 18.5 && px > -440 && px < 175;   // rơi trúng mặt cầu thì không bắn nước
    if (m.trenCau) { const dt2 = (v0.y + Math.sqrt(Math.max(0, v0.y * v0.y + 2 * G_RONG * (py - DECK)))) / G_RONG; m.tNuoc = tb + dt2; m.pCham = new THREE.Vector3(m.p0.x + v0.x * dt2, DECK, pz); }
    else m.pCham = new THREE.Vector3(px, 0, pz);
  }
  const manhM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), W3.toon('#ffffff'), MANH.length);
  manhM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MANH.length * 3), 3);
  MANH.forEach((m, i) => manhM.setColorAt(i, new THREE.Color(m.col)));
  W3.add(manhM);
  // —— vết nứt mặt cầu quanh Trường Con (tấm dán, lớn dần lúc dội) ——
  const nut = ctex('vet-nut', 512, 512, (g, r) => {
    g.clearRect(0, 0, 512, 512); g.strokeStyle = 'rgba(10,8,20,.95)'; g.lineCap = 'round';
    for (let k = 0; k < 14; k++) { let x = 256, y = 256, a = k / 14 * TAU + r() * .3; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 9; j++) { a += (r() - .5) * .8; x += Math.cos(a) * 26; y += Math.sin(a) * 26; g.lineTo(x, y); g.lineWidth = Math.max(1, 7 - j * .7); } g.stroke(); }
    const gr = g.createRadialGradient(256, 256, 0, 256, 256, 90); gr.addColorStop(0, 'rgba(14,10,24,.9)'); gr.addColorStop(1, 'rgba(14,10,24,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  });
  const nutE = ctex('vet-nut-e', 512, 512, (g, r) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(120,220,255,.9)'; g.lineCap = 'round';
    for (let k = 0; k < 14; k++) { let x = 256, y = 256, a = k / 14 * TAU + r() * .3; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 9; j++) { a += (r() - .5) * .8; x += Math.cos(a) * 26; y += Math.sin(a) * 26; g.lineTo(x, y); } g.stroke(); }
  });
  const nutMesh = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: nut, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  const nutMe = new THREE.MeshBasicMaterial({ map: nutE, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 1 });
  nutMesh.rotation.x = -Math.PI / 2; nutMesh.position.set(TCON[0], DECK + .03, TCON[2]); nutMesh.userData.me = nutMe; nutMesh.userData.bong = false; W3.add(nutMesh);
  // vết cháy trên lưng rồng (đoạn ống sẫm dần theo khoảng cách tới tâm nổ)
  const sam = new THREE.Color('#2a1a14'), vangC = new THREE.Color(vang);

  // ———————————————— trạng thái theo thời gian ————————————————
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();
  const sDinh = (() => { let best = 0, bd = 1e9; for (let i = 0; i <= 2000; i++) { const p = CURVE.getPointAt(i / 2000); const d = Math.abs(p.x - DINH[0]) + Math.abs(p.y - DINH[1]); if (d < bd) { bd = d; best = i / 2000; } } return best; })();
  const iDinh = Math.floor(sDinh * N);
  const bayDi = new Set([iDinh - 1, iDinh]);        // hai đoạn ngay tâm nổ bay ra
  const ru = { [iDinh - 2]: { piv: 'a', dau: 1 }, [iDinh + 1]: { piv: 'b', dau: -1 } };   // hai đoạn kề gãy rủ xuống (xoay quanh đầu còn dính)
  const R2 = rng(44);
  const bayV = {}; for (const i of bayDi) bayV[i] = { v: new THREE.Vector3((i === iDinh ? 1 : -1) * (8 + R2() * 4), 16 + R2() * 4, (R2() - .5) * 10), w: new THREE.Vector3(R2() * 3, R2() * 3, R2() * 3) };
  for (const i of bayDi) { const d = DOAN[i]; const vy = bayV[i].v.y; bayV[i].tNuoc = T.boom + 3 / 24 + (vy + Math.sqrt(vy * vy + 2 * G_RONG * d.c.y)) / G_RONG; }
  const nhayDen = []; for (let i = 0; i < 12; i++) nhayDen.push(R2());

  function tinh(t) {
    const no = t >= T.boom + 3 / 24, tNo = t - (T.boom + 3 / 24);
    // thân rồng
    for (let i = 0; i < N; i++) {
      const d = DOAN[i]; let M = d.M.identity();
      if (no && bayDi.has(i)) {
        const B = bayV[i], dt = Math.min(tNo, B.tNuoc - T.boom - 3 / 24 + .01);
        _v.copy(d.c).addScaledVector(B.v, dt); _v.y -= .5 * G_RONG * dt * dt;
        _q.setFromEuler(_e.set(B.w.x * dt, B.w.y * dt, B.w.z * dt));
        M.makeTranslation(-d.c.x, -d.c.y, -d.c.z).premultiply(_m.makeRotationFromQuaternion(_q)).premultiply(_m.makeTranslation(_v.x, _v.y, _v.z));
        d.m.visible = d.ring.visible = t < B.tNuoc;
      } else if (no && ru[i]) {
        const P = ru[i].piv === 'a' ? d.a : d.b, ang = ru[i].dau * (.55 * ss(clamp(tNo / .5)) + .03 * Math.sin(tNo * 9) * Math.exp(-tNo * 2));
        M.makeTranslation(-P.x, -P.y, -P.z).premultiply(_m.makeRotationZ(-ang)).premultiply(_m.makeTranslation(P.x, P.y, P.z));
        d.m.visible = d.ring.visible = true;
      } else d.m.visible = d.ring.visible = true;
      d.m.matrix.copy(M); d.ring.matrix.copy(M);
      // cháy sém quanh tâm nổ
      const k = no ? clamp(1 - Math.abs(i - iDinh + .5) / 7) * ss(clamp(tNo / .3)) : 0;
      d.mat.color.copy(vangC).lerp(sam, k * .85);
    }
    // gai lưng
    GAI.forEach((g, i) => {
      const M = DOAN[g.d]?.M || _m.identity();
      _q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), g.n); _s.setScalar(g.k * (no && Math.abs(g.d - iDinh + .5) < 2.5 ? 0 : 1));
      _m.compose(g.p, _q, _s).premultiply(M); gaiM.setMatrixAt(i, _m);
    });
    gaiM.instanceMatrix.needsUpdate = true;
    // đèn LED: chạy màu NEON → thức giận đỏ nhấp nháy (sau khi tia dội trúng đầu) → sau nổ: đoạn bướu tắt, còn lại cam chập chờn
    const gian = t >= T.hit + .55, f12 = Math.floor(t * 12);
    LED.forEach((l, i) => {
      const M = DOAN[l.d]?.M; _s.setScalar(1); _m.compose(l.p, _q.identity(), _s).premultiply(M); ledM.setMatrixAt(i, _m);
      let col;
      if (no && Math.abs(l.d - iDinh + .5) < 6) col = '#000000';
      else if (no) col = (f12 + i) % 7 === 0 ? '#3a1008' : '#ff7a1e';
      else if (gian) col = (Math.floor(t * 8) % 2) ? '#ff1a1a' : '#a00c0c';
      else col = NEON[Math.floor((l.s * .12 - t * 1.6) % NEON.length + NEON.length) % NEON.length];
      ledM.setColorAt(i, _c.set(col));
    });
    ledM.instanceMatrix.needsUpdate = true; ledM.instanceColor.needsUpdate = true;
    // cột đèn: tia quét bẻ cong (gần đường tia, phía nam), sóng dội bẻ quanh Trường Con, vụ nổ quật đổ cột dưới bướu
    for (const D of DEN) {
      let rx = 0, rz = 0;
      const gan = (px, pz, R) => clamp(1 - Math.hypot(D.x - px, D.s * 17.2 - pz) / R);
      // tia đi từ Goku tới Trường Con trong (T.fire, T.hit): cột phía bắc ở giữa đường bị gió khí quật nghiêng ra ngoài
      const xb = DINH[0] + (TCON[0] - DINH[0]) * ss(seg(t, T.fire, T.hit));
      if (t > T.fire && D.s > 0 && D.x > 20 && D.x < 100 && xb > D.x) rx += .32 * ss(seg(t - (T.fire + (D.x - DINH[0]) / (TCON[0] - DINH[0]) * (T.hit - T.fire)), 0, .25));
      if (t > T.hit) { const k = gan(TCON[0], TCON[2], 34) * ss(seg(t, T.hit, T.hit + .3)); rz += -Math.sign(D.x - TCON[0]) * .9 * k; rx += D.s * .5 * k; }
      if (no) { const k = gan(DINH[0], 0, 40); rz += -Math.sign(D.x - DINH[0] || 1) * 1.45 * k * ss(clamp(tNo / .7)); rx += D.s * .4 * k * ss(clamp(tNo / .7)); }
      D.gr.rotation.set(rx, 0, rz);
      const tat = (no && gan(DINH[0], 0, 40) > 0) || (t > T.hit && gan(TCON[0], TCON[2], 34) > .2);
      const chap = tat && nhayDen[Math.abs(Math.round(D.x)) % 12] > .5 && (f12 % 5 === 0);
      D.bulb.visible = !tat || chap; D.pool.visible = !tat || chap;
    }
    // mảnh vỡ
    const ml = [];
    MANH.forEach((m, i) => {
      let p = null, sc = m.s;
      if (m.kieu === 'noi') {
        if (t >= m.t0 && t < m.tBay) { const k = ss(seg(t, m.t0, m.t0 + 1.6)); p = m.p0.clone(); p.y += m.len * k + Math.sin(t * 2 + i) * .3 * k; _e.set(t * .7 + i, t * .5, 0); }
        else if (t >= m.tBay && t < m.tNuoc) { const dt = t - m.tBay, b = m.p0.clone(); b.y += m.len; p = b.addScaledVector(m.v, dt); p.y -= .5 * G_RONG * dt * dt; _e.set(m.w.x * dt + i, m.w.y * dt, m.w.z * dt); }
      } else if (t >= m.t0 && t < m.tNuoc) { const dt = t - m.t0; p = m.p0.clone().addScaledVector(m.v, dt); p.y -= .5 * G_RONG * dt * dt; _e.set(m.w.x * dt + i, m.w.y * dt, m.w.z * dt); }
      if (m.trenCau && t >= m.tNuoc && t < m.tNuoc + 40) { p = m.pCham.clone(); p.y += m.s * .4; _e.set(i, i * 2, 0); }   // nằm lại trên mặt cầu
      if (!p) { _m.makeScale(0, 0, 0); manhM.setMatrixAt(i, _m); return; }
      _q.setFromEuler(_e); _s.set(sc, sc * .7, sc * .9); _m.compose(p, _q, _s); manhM.setMatrixAt(i, _m);
    });
    manhM.instanceMatrix.needsUpdate = true;
    // vết nứt
    const kn = ss(seg(t, T.hit, T.hit + .25));
    nutMesh.visible = kn > 0; nutMesh.scale.setScalar(.2 + .8 * kn); nutMe.opacity = .9 * (1 - seg(t, T.hit + .3, T.hit + 3.5)) + .1;
    // lan can quanh Trường Con bung ra
    const kl = ss(seg(t, T.hit, T.hit + .35));
    LC.forEach((c, i) => {
      _v.copy(c.p); let rz = 0;
      const d = Math.hypot(c.p.x - TCON[0], c.p.z - TCON[2]);
      if (kl > 0 && d < 20 && c.s > 0) { _v.z += 1.6 * kl * (1 - d / 20); rz = .6 * kl * (1 - d / 20); }
      _q.setFromEuler(_e.set(rz * c.s * -1, 0, 0)); _m.compose(_v, _q, _s.set(1, 1, 1)); lcMesh.setMatrixAt(i, _m);
    });
    lcMesh.instanceMatrix.needsUpdate = true;
    W3.water.material.uniforms.uT.value = t;
  }
  // điểm bắn nước + mảnh đang rơi (cho cảnh vẽ cel nước bắn, khói)
  const bắnNuoc = t => MANH.filter(m => !m.trenCau && t >= m.tNuoc && t < m.tNuoc + .7).map(m => ({ p: [m.pCham.x, 0, m.pCham.z], k: (t - m.tNuoc) / .7, s: m.s }))
    .concat(Object.entries(bayV).filter(([, B]) => t >= B.tNuoc && t < B.tNuoc + 1.1).map(([i, B]) => { const d = DOAN[i], dt = B.tNuoc - T.boom - 3 / 24; return { p: [d.c.x + B.v.x * dt, 0, d.c.z + B.v.z * dt], k: (t - B.tNuoc) / 1.1, s: 3.5 }; }));
  const dauGay = () => [DOAN[iDinh - 2], DOAN[iDinh + 1]].map((d, k) => { const P = k ? d.a : d.b; return [P.x, P.y, P.z]; });   // hai đầu gãy (khói, lửa)
  // thời điểm mảnh to chạm nước (cho tiếng nước bắn trong main.js events)
  const nuocRoi = MANH.filter(m => !m.trenCau && m.s > .8).map(m => m.tNuoc).concat(Object.values(bayV).map(B => B.tNuoc)).sort((x, y) => x - y);
  return { W3, tinh, banNuoc: bắnNuoc, dauGay, nuocRoi, DEN, DOAN };
}
