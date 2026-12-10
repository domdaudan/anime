// Bối cảnh 3D cho phim 80s: dựng thế giới bằng three.js (cùng bản 0.169 với xưởng podcast-hoat-hinh), mỗi khung chụp ra đúng cặp
// tấm nền của phong cách: ảnh màu (vẽ vào g) + ảnh phát sáng (cộng vào e, cho post.js làm bloom). Nhân vật vẫn là cel 2D vẽ đè lên.
// Lấy từ xưởng podcast (the-gioi/podcast/, chép nguyên, chỉ đổi TS → JS):
//   shade.js  twoTone: ánh sáng hai tông, bóng đổ cạnh cứng (giống cel: vùng sáng / vùng tối tách bạch, không chuyển màu mịn)
//   paint.js  ctex: vẽ vân bề mặt bằng canvas (cache), rep: lặp vân · camera.js glide: đường máy mượt
// Không lấy: nét mực ink.ts (nền 80s là tranh phun màu, không viền), Remotion/React/R3F (khuôn có bộ xuất phim riêng).
// Lệch khỏi goc/STYLE.md ("painted once at load, then only slid"): nền 3D dựng lại từng khung, máy quay đi trong không gian,
// bối cảnh đổi theo chiêu thức. Phim nào dùng phải ghi trong TREATMENT.md. Giữ chất 80s bằng: trời và phố xa là tranh vẽ 2D dán
// vào thế giới (trời, dải phố), sương phun (fog), bóng hai tông cạnh cứng, mặt nước phản chiếu có gợn và vệt dọc.
import * as THREE from 'three';
import { Reflector } from './vendor/Reflector.js';
import { twoTone, TONE } from './the-gioi/podcast/shade.js';
import { ctex, rep } from './the-gioi/podcast/paint.js';
import { glide } from './the-gioi/podcast/camera.js';
import { W, H } from './cel.js';

export { THREE, ctex, rep, glide, TONE };
const BLACK = new THREE.MeshBasicMaterial({ color: 0x000000 });

// bộ màu theo ánh sáng cho thế giới (như 色指定 của cel): lit / shade nhân vào màu vật liệu
export const ANH_SANG = {
  dem: { lit: [.62, .66, 1.05], shade: [.2, .16, .42], term: .06, lambert: .25, sideK: .85, sat: 1, fog: '#2a1a5a', fogN: 140, fogF: 1600 },
  hoang: { lit: [1.1, .82, .6], shade: [.34, .2, .4], term: .06, lambert: .25, sideK: .85, sat: 1.05, fog: '#7a3a6a', fogN: 160, fogF: 1800 },
};

export function theGioi(o = {}) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.setSize(W, H, false);
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(o.fov || 38, W / H, .3, 8000);
  const ds = [];   // mọi mesh có cặp vật liệu (màu / phát sáng)
  scene.fog = new THREE.Fog('#2a1a5a', 140, 1600);

  // mặt trăng / mặt trời: đèn hướng số 0 = đèn duy nhất đổ bóng (twoTone đọc đèn này)
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04;
  scene.add(sun, sun.target);

  const W3 = {
    R, scene, cam, sun, THREE,
    // vật liệu hai tông (twoTone của podcast) cho mọi bề mặt có sáng tối
    toon(col, op = {}) { return twoTone(new THREE.MeshLambertMaterial({ color: col, ...op })); },
    // thêm vật thể; e: vật liệu phát sáng (null = đen, che ánh sáng phía sau như celLayer)
    add(obj, e = null, parent = scene) {
      obj.traverse(m => { if (m.isMesh || m.isSprite || m.isPoints || m.isLine) { if (m.userData.mc == null) m.userData.mc = m.material; if (m.userData.me == null) m.userData.me = e || (m.isSprite ? null : BLACK); if (!m.isSprite && m.userData.bong !== false) { m.castShadow = m.userData.cast ?? true; m.receiveShadow = true; } ds.push(m); } });
      parent.add(obj); return obj;
    },
    phatSang(m, e) { m.traverse(x => { if (x.isMesh || x.isSprite) x.userData.me = e; }); return m; },
    anhSang(key, lift = [0, 0, 0]) {
      const A = typeof key === 'string' ? ANH_SANG[key] : key;
      TONE.uLitCol.value.set(...A.lit); TONE.uShadeCol.value.set(...A.shade); TONE.uTerm.value = A.term; TONE.uLambert.value = A.lambert;
      TONE.uSideK.value = A.sideK; TONE.uSat.value = A.sat; TONE.uShadeLift.value.set(...lift);
      scene.fog.color.set(A.fog); scene.fog.near = A.fogN; scene.fog.far = A.fogF; W3._fog = A.fog;
    },
    huongSang(dir, tam = [0, 0, 0], r = 260) {   // dir: hướng tới nguồn sáng; tam, r: vùng có bóng đổ
      const d = new THREE.Vector3(...dir).normalize();
      sun.position.set(tam[0] + d.x * 800, tam[1] + d.y * 800, tam[2] + d.z * 800); sun.target.position.set(...tam);
      const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = 10; c.far = 2000; c.updateProjectionMatrix();
    },
    may(pos, look, fov, roll = 0) {
      cam.position.set(...pos); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(...look);
      if (fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
      cam.updateMatrixWorld();
    },
    // chiếu điểm 3D ra màn hình: [x, y, khoảng cách, px trên 1 mét ở khoảng cách đó]; sau máy → null
    chieu(p) {
      const v = new THREE.Vector3(...p), d = v.distanceTo(cam.position), q = v.clone().project(cam);
      if (q.z > 1) return null;
      return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H, d, H / (2 * Math.tan(cam.fov * Math.PI / 360) * d)];
    },
    // chụp hai lượt: màu → g, phát sáng → e (cộng). blur: làm mềm tranh nền (px)
    ve(g, e, op = {}) {
      for (const m of ds) m.material = m.userData.mc;
      for (const m of ds) if (m.isSprite) m.visible = m.userData.hien ?? true;
      R.shadowMap.autoUpdate = true; R.setClearColor(0x000000, 0);
      if (W3.water) W3.water.material.uniforms.uE.value = 0;
      R.render(scene, cam);
      g.save(); if (op.blur) g.filter = `blur(${op.blur}px)`; g.drawImage(cv, 0, 0); g.restore();
      if (op.noE) return;
      for (const m of ds) { m.material = m.userData.me || m.userData.mc; if (m.isSprite) m.visible = (m.userData.hien ?? true) && !!m.userData.me; }
      const fc = scene.fog.color.clone(); scene.fog.color.set(0x000000);
      R.shadowMap.autoUpdate = false;
      if (W3.water) W3.water.material.uniforms.uE.value = 1;
      R.render(scene, cam);
      scene.fog.color.copy(fc);
      e.save(); e.globalCompositeOperation = 'lighter'; if (op.blur) e.filter = `blur(${op.blur}px)`; e.globalAlpha = op.eA ?? 1; e.drawImage(cv, 0, 0); e.restore();
      for (const m of ds) m.material = m.userData.mc;
    },
  };
  W3.anhSang('dem');
  return W3;
}

// —— trời vẽ tay (2D) dán lên vòm: c (màu), e (phát sáng); vẽ bằng ve(g, e, w, h) ——
export function vomTroi(W3, ve, o = {}) {
  const w = o.w || 4096, h = o.h || 1024;
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const c = mk(), ce = mk(); ve(c.getContext('2d'), ce.getContext('2d'), w, h);
  const tex = cc => { const t = new THREE.CanvasTexture(cc); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; };
  const geo = new THREE.CylinderGeometry(o.r || 3000, o.r || 3000, o.ht || 2600, 64, 1, true);
  const mc = new THREE.MeshBasicMaterial({ map: tex(c), side: THREE.BackSide, fog: false, depthWrite: false });
  const me = new THREE.MeshBasicMaterial({ map: tex(ce), side: THREE.BackSide, fog: false, depthWrite: false });
  const m = new THREE.Mesh(geo, mc); m.position.y = (o.ht || 2600) / 2 - (o.duoi || 300); m.userData.bong = false; m.renderOrder = -10;
  m.userData.me = me; W3.add(m);
  const nap = new THREE.Mesh(new THREE.CircleGeometry(o.r || 3000, 48), new THREE.MeshBasicMaterial({ color: o.dinh || '#04051a', side: THREE.DoubleSide, fog: false }));
  nap.rotation.x = Math.PI / 2; nap.position.y = (o.ht || 2600) - (o.duoi || 300) - 1; nap.userData.bong = false; W3.add(nap);
  return m;
}
// —— dải tranh 2D (phố xa, núi) dán lên một vòng trụ có nền trong suốt ——
export function vongTranh(W3, plate, o = {}) {
  const t = cc => { const x = new THREE.CanvasTexture(cc); x.colorSpace = THREE.SRGBColorSpace; x.wrapS = THREE.RepeatWrapping; x.repeat.x = o.lap || 1; return x; };
  const geo = new THREE.CylinderGeometry(o.r, o.r, o.ht, 96, 1, true, o.goc0 || 0, o.goc || Math.PI * 2);
  const mc = new THREE.MeshBasicMaterial({ map: t(plate.c), transparent: true, side: THREE.BackSide, fog: true, depthWrite: false });
  const me = new THREE.MeshBasicMaterial({ map: t(plate.e), transparent: true, side: THREE.BackSide, fog: false, depthWrite: false, blending: THREE.AdditiveBlending });
  const m = new THREE.Mesh(geo, mc); m.position.y = o.ht / 2 + (o.y || 0); m.userData.bong = false; m.userData.me = me; m.renderOrder = o.thu || -5;
  W3.add(m); return m;
}
// —— mặt nước phản chiếu: Reflector của three + gợn sóng, vệt dọc kéo xuống, tối dần (kiểu "nền ướt" của STYLE.md) ——
const NUOC = {
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, uE: { value: 0 }, uBase: { value: new THREE.Color('#0a0828') }, uRef: { value: .62 } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main() { vUv = textureMatrix * vec4( position, 1.0 ); vW = ( modelMatrix * vec4( position, 1.0 ) ).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
      #include <logdepthbuf_vertex>
    }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT; uniform float uE; uniform vec3 uBase; uniform float uRef; varying vec4 vUv; varying vec3 vW;
    #include <logdepthbuf_pars_fragment>
    void main() {
      #include <logdepthbuf_fragment>
      float w = sin( vW.x * .21 + uT * 1.7 ) * .5 + sin( vW.z * .11 - uT * 1.1 + vW.x * .05 ) * .5;
      float band = step( .25, sin( vW.z * .9 + w * 2.0 + uT * .8 ) );
      vec4 u = vUv; u.x += w * .010 * u.w;
      vec3 r = vec3( 0.0 );
      for ( int i = 0; i < 6; i ++ ) r += texture2DProj( tDiffuse, u + vec4( 0.0, float( i ) * .006 * u.w, 0.0, 0.0 ) ).rgb;   // vệt kéo dọc
      r /= 6.0;
      vec3 col = mix( uBase * ( 1.0 - uE ), r * uRef, .85 ) * ( .72 + .28 * band );
      gl_FragColor = vec4( col, 1.0 );
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};
export function matNuoc(W3, o = {}) {
  const geo = new THREE.PlaneGeometry(o.size || 9000, o.size || 9000);
  const m = new Reflector(geo, { textureWidth: W / 2, textureHeight: H / 2, clipBias: .003, shader: NUOC });
  m.rotation.x = -Math.PI / 2; m.position.y = o.y || 0;
  m.userData.mc = m.material; m.userData.me = m.material; m.userData.bong = false;
  W3.scene.add(m); W3.water = m;
  if (o.base) m.material.uniforms.uBase.value.set(o.base);
  return m;
}
