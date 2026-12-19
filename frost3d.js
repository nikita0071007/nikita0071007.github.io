// GUSEVMADE 2027 — 3D winter path: Ded Moroz (skinned CC0 model, Quaternius) and a jointed goose.
// Loaded lazily by frost-boot.js. One render loop, paused off-screen / hidden tab, full dispose.
import * as T from './assets/vendor/three.module.min.js';
import { GLTFLoader } from './assets/vendor/addons/GLTFLoader.js';
import { MeshoptDecoder } from './assets/vendor/addons/meshopt_decoder.module.js';

const GOLD = 0xd9a441, NAVY = 0x13286a;
const rad = d => d * Math.PI / 180;

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; return t;
}
const glowTex = () => canvasTex(128, 128, (x, w) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,236,190,1)'); g.addColorStop(.25, 'rgba(255,205,120,.55)'); g.addColorStop(1, 'rgba(255,190,90,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, w);
});
const flakeTex = () => canvasTex(64, 64, (x, w) => {
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(240,246,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, w);
});
const blobTex = () => canvasTex(128, 128, (x, w) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(10,18,32,.6)'); g.addColorStop(1, 'rgba(10,18,32,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w);
}, false);
function noiseTex(size, amp) {
  return canvasTex(size, size, (x, w) => {
    const d = x.createImageData(w, w);
    for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - .5) * amp; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0);
  }, false);
}

// Painted backdrop: night sky, moon glow and snow-capped Altai ridges.
function backdropTex() {
  return canvasTex(2048, 1024, (x, w, h) => {
    const sky = x.createLinearGradient(0, 0, 0, h * .78);
    sky.addColorStop(0, '#050b18'); sky.addColorStop(.55, '#0d1d36'); sky.addColorStop(1, '#2a3550');
    x.fillStyle = sky; x.fillRect(0, 0, w, h);
    const warm = x.createRadialGradient(w * .82, h * .62, 0, w * .82, h * .62, w * .35);
    warm.addColorStop(0, 'rgba(255,170,90,.32)'); warm.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = warm; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .7})`; x.fillRect(Math.random() * w, Math.random() * h * .5, 1.4, 1.4); }
    const moon = x.createRadialGradient(w * .2, h * .16, 0, w * .2, h * .16, 90);
    moon.addColorStop(0, 'rgba(240,244,255,.95)'); moon.addColorStop(.12, 'rgba(225,232,255,.8)'); moon.addColorStop(.14, 'rgba(200,215,255,.22)'); moon.addColorStop(1, 'rgba(200,215,255,0)');
    x.fillStyle = moon; x.fillRect(0, 0, w, h);
    const ridge = (base, amp, col, snow, seed) => {
      const pts = []; let y = base;
      for (let px = 0; px <= w; px += 8) { y += (Math.sin(px * .004 + seed) * .6 + Math.sin(px * .017 + seed * 2) * .3 + (Math.random() - .5) * .5) * amp * .08; y = Math.min(base + amp * .4, Math.max(base - amp, y)); pts.push([px, y]); }
      x.beginPath(); x.moveTo(0, h); pts.forEach(p => x.lineTo(p[0], p[1])); x.lineTo(w, h); x.closePath(); x.fillStyle = col; x.fill();
      if (snow) {
        const top = Math.min(...pts.map(p => p[1]));
        x.save(); x.clip(); const g = x.createLinearGradient(0, top, 0, top + amp * .9); g.addColorStop(0, snow); g.addColorStop(.45, snow.replace(/[\d.]+\)$/, '0.25)')); g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g; x.fillRect(0, top, w, amp * .9); x.restore();
      }
    };
    ridge(h * .5, 170, '#1b2740', 'rgba(214,226,246,.85)', 1.3);
    ridge(h * .6, 120, '#141e33', 'rgba(190,206,236,.55)', 4.1);
    ridge(h * .7, 70, '#0e1627', 'rgba(150,170,210,.25)', 7.7);
    const haze = x.createLinearGradient(0, h * .6, 0, h); haze.addColorStop(0, 'rgba(30,44,70,0)'); haze.addColorStop(1, 'rgba(30,44,70,.85)');
    x.fillStyle = haze; x.fillRect(0, h * .6, w, h * .4);
  });
}


function kaftanTex() {
  const t = canvasTex(1024, 512, (x, w, h) => {
    x.fillStyle = '#13286a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,20'},${Math.random() * .05})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 6); }
    const band = (y0, y1) => { x.fillStyle = '#d9a441'; x.fillRect(0, y0, w, 3); x.fillRect(0, y1, w, 3);
      x.strokeStyle = '#e8bf62'; x.lineWidth = 3;
      for (let cx = 0; cx < w; cx += 64) { const cy = (y0 + y1) / 2, r = (y1 - y0) * .38;
        x.beginPath(); x.moveTo(cx, cy); x.bezierCurveTo(cx + 16, cy - r, cx + 32, cy - r, cx + 32, cy); x.bezierCurveTo(cx + 32, cy + r, cx + 48, cy + r, cx + 64, cy); x.stroke();
        x.beginPath(); x.arc(cx + 16, cy - r * .5, r * .3, 0, 6.3); x.stroke(); x.beginPath(); x.arc(cx + 48, cy + r * .5, r * .3, 0, 6.3); x.stroke(); } };
    band(h * .78, h * .95); band(h * .52, h * .6);
    x.strokeStyle = 'rgba(232,191,98,.55)'; x.lineWidth = 2;
    for (let cx = 32; cx < w; cx += 128) { for (let y = h * .1; y < h * .48; y += 42) { x.beginPath(); x.moveTo(cx, y); x.quadraticCurveTo(cx + 14, y + 12, cx, y + 24); x.quadraticCurveTo(cx - 14, y + 12, cx, y); x.stroke(); } }
  });
  t.wrapS = T.RepeatWrapping; return t;
}

function firGeometry() {
  const parts = [], snow = [];
  const trunk = new T.CylinderGeometry(.06, .09, .5, 6); trunk.translate(0, .25, 0);
  for (let i = 0; i < 4; i++) {
    const r = .78 - i * .17, hgt = .9 - i * .1, y = .35 + i * .48;
    const c = new T.ConeGeometry(r, hgt, 9, 1, false); c.translate(0, y + hgt / 2, 0); parts.push(c);
    const s = new T.ConeGeometry(r * .82, hgt * .42, 9, 1, false); s.translate(0, y + hgt * .82, 0); snow.push(s);
  }
  return { trunk, parts, snow };
}

function buildForest(scene, rnd, mobile) {
  const { trunk, parts, snow } = firGeometry();
  const green = new T.MeshStandardMaterial({ color: 0x163024, roughness: .95 });
  const white = new T.MeshStandardMaterial({ color: 0xe8eef6, roughness: .85 });
  const bark = new T.MeshStandardMaterial({ color: 0x2a1c12, roughness: 1 });
  const spots = [];
  const n = mobile ? 34 : 56;
  for (let i = 0; i < n; i++) {
    let x, z;
    do { x = (rnd() - .5) * 34; z = -2.4 - rnd() * 20; } while (Math.abs(z) < 2.6);
    spots.push([x, z, .7 + rnd() * .9]);
  }
  spots.push([-4.6, 1.2, 1.3], [5.0, .4, 1.15], [-6.0, -1.6, 1.6], [6.4, -2.0, 1.5], [-3.9, 3.4, .9]);
  const mk = (geo, mat) => { const m = new T.InstancedMesh(geo, mat, spots.length); scene.add(m); return m; };
  const meshes = [mk(trunk, bark), ...parts.map(g => mk(g, green)), ...snow.map(g => mk(g, white))];
  const o = new T.Object3D();
  spots.forEach(([x, z, s], i) => { o.position.set(x, 0, z); o.rotation.y = rnd() * 6; o.scale.setScalar(s); o.updateMatrix(); meshes.forEach(m => m.setMatrixAt(i, o.matrix)); });
  return [trunk, ...parts, ...snow, green, white, bark];
}

function buildCabins(scene, glow) {
  const disposables = [];
  const wood = new T.MeshStandardMaterial({ color: 0x3a2618, roughness: .9 });
  const snowM = new T.MeshStandardMaterial({ color: 0xeef3fa, roughness: .8 });
  const win = new T.MeshBasicMaterial({ color: 0xffc070 });
  disposables.push(wood, snowM, win);
  [[-5.4, -9, .2], [1.8, -12.5, -.3], [6.8, -10, .5]].forEach(([x, z, ry]) => {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
    const body = new T.Mesh(new T.BoxGeometry(2.6, 1.6, 2), wood); body.position.y = .8; g.add(body);
    const roof = new T.Mesh(new T.CylinderGeometry(0, 1.9, 1.1, 4, 1), snowM); roof.position.y = 2.15; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .8); g.add(roof);
    for (const wx of [-.7, .7]) { const w = new T.Mesh(new T.PlaneGeometry(.5, .45), win); w.position.set(wx, .85, 1.01); g.add(w);
      const s = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xffb060, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending })); s.scale.set(1.3, 1.3, 1); s.position.set(wx, .85, 1.1); g.add(s); }
    g.traverse(m => m.geometry && disposables.push(m.geometry));
    scene.add(g);
  });
  return disposables;
}

function buildLantern(scene, glow, x, z, withLight) {
  const g = new T.Group(); g.position.set(x, 0, z);
  const iron = new T.MeshStandardMaterial({ color: 0x1b1d22, metalness: .6, roughness: .5 });
  const post = new T.Mesh(new T.CylinderGeometry(.035, .05, 1.5, 8), iron); post.position.y = .75; g.add(post);
  const cage = new T.Mesh(new T.BoxGeometry(.26, .34, .26), new T.MeshStandardMaterial({ color: 0xffd38a, emissive: 0xffb54d, emissiveIntensity: 2.2, transparent: true, opacity: .9 })); cage.position.y = 1.66; g.add(cage);
  const cap = new T.Mesh(new T.ConeGeometry(.24, .18, 4), iron); cap.position.y = 1.92; cap.rotation.y = Math.PI / 4; g.add(cap);
  const capSnow = new T.Mesh(new T.ConeGeometry(.2, .07, 4), new T.MeshStandardMaterial({ color: 0xf2f6fb, roughness: .8 })); capSnow.position.y = 2.0; capSnow.rotation.y = Math.PI / 4; g.add(capSnow);
  const s = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xffc070, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.scale.set(1.6, 1.6, 1); s.position.y = 1.66; g.add(s);
  if (withLight) { const l = new T.PointLight(0xffb560, 9, 7, 2); l.position.y = 1.66; g.add(l); }
  scene.add(g); return { group: g, flame: cage, glow: s };
}

function buildFence(scene) {
  const g = new T.Group(); const wood = new T.MeshStandardMaterial({ color: 0x3b2a1d, roughness: .95 }), snowM = new T.MeshStandardMaterial({ color: 0xeef3fa, roughness: .85 });
  const z = -1.9;
  for (let x = -7; x <= 7; x += 1.4) { const p = new T.Mesh(new T.CylinderGeometry(.05, .06, .9, 6), wood); p.position.set(x, .45, z); g.add(p); const c = new T.Mesh(new T.SphereGeometry(.075, 8, 6), snowM); c.position.set(x, .92, z); c.scale.y = .55; g.add(c); }
  for (const y of [.42, .78]) { const r = new T.Mesh(new T.BoxGeometry(14, .06, .05), wood); r.position.set(0, y, z); g.add(r); }
  const rs = new T.Mesh(new T.BoxGeometry(14, .05, .09), snowM); rs.position.set(0, .82, z); g.add(rs);
  scene.add(g); return g;
}

function buildGround(scene, mobile) {
  const geo = new T.PlaneGeometry(70, 40, mobile ? 70 : 140, mobile ? 40 : 80); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const onPath = Math.exp(-Math.pow((z - pathZ(x)) / .75, 2));
    let y = (Math.sin(x * .5) * Math.cos(z * .37) * .18 + Math.sin(x * 1.7 + z) * .04) * (1 - onPath);
    if (z < -4) y += Math.pow(Math.max(0, -z - 4) / 16, 2) * 1.4 * (.6 + .4 * Math.sin(x * .3));
    pos.setY(i, y - onPath * .03);
    const c = 1 - onPath * .16; col[i * 3] = .86 * c; col[i * 3 + 1] = .9 * c; col[i * 3 + 2] = .97 * c;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const bump = noiseTex(256, 90); bump.wrapS = bump.wrapT = T.RepeatWrapping; bump.repeat.set(40, 24);
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, bumpMap: bump, bumpScale: .6 });
  const m = new T.Mesh(geo, mat); m.receiveShadow = true; scene.add(m); return [geo, mat, bump];
}
function pathZ(x) { return Math.sin(x * .32) * .35; }

// ---------- Goose: jointed rig animated with AnimationMixer clips ----------
function buildGoose(coinTex) {
  const white = new T.MeshStandardMaterial({ color: 0xf4f2ec, roughness: .78 });
  const wingM = new T.MeshStandardMaterial({ color: 0xe6e2d8, roughness: .8 });
  const orange = new T.MeshStandardMaterial({ color: 0xf08a24, roughness: .55 });
  const black = new T.MeshStandardMaterial({ color: 0x0a0a0a, roughness: .3 });
  const scarfM = new T.MeshStandardMaterial({ color: 0x172f73, roughness: .7 });
  const goldM = new T.MeshStandardMaterial({ color: GOLD, metalness: .9, roughness: .35 });
  const coinM = new T.MeshStandardMaterial({ map: coinTex, metalness: .8, roughness: .35, transparent: true });
  const root = new T.Group(); root.name = 'goose';
  const pelvis = new T.Group(); pelvis.name = 'pelvis'; pelvis.position.y = .3; root.add(pelvis);
  const bodyGeo = new T.SphereGeometry(.2, 24, 18); const bp = bodyGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) { let x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i); const back = z < 0 ? 1 + (-z / .2) * .35 : 1; x *= 1.0 / back * (z < 0 ? 1.15 : 1); y *= .85 * (z < 0 ? .95 : 1); z *= 1.55; if (z < -.15) y += (-.15 - z) * .9; bp.setXYZ(i, x, y, z); }
  bodyGeo.computeVertexNormals();
  const body = new T.Mesh(bodyGeo, white); body.castShadow = true; pelvis.add(body);
  const tail = new T.Mesh(new T.ConeGeometry(.08, .2, 10), white); tail.name = 'tailMesh'; const tailJ = new T.Group(); tailJ.name = 'tail'; tailJ.position.set(0, .12, -.3); tailJ.add(tail); tail.rotation.x = -rad(110); tail.position.z = -.06; pelvis.add(tailJ);
  for (const s of [-1, 1]) {
    const wing = new T.Group(); wing.name = s < 0 ? 'wingL' : 'wingR'; wing.position.set(s * .17, .07, .02); pelvis.add(wing);
    const w = new T.Mesh(new T.SphereGeometry(.13, 16, 12), wingM); w.scale.set(.32, .7, 1.75); w.position.set(0, 0, -.1); w.rotation.x = rad(10); wing.add(w);
    const tip = new T.Mesh(new T.SphereGeometry(.08, 12, 8), wingM); tip.scale.set(.25, .5, 2.2); tip.position.set(0, .02, -.3); tip.rotation.x = rad(-15); wing.add(tip);
  }
  // neck: 4 joints in an S-curve
  let parent = pelvis; const neck = [];
  const segPos = [[0, .1, .22], [0, .095, 0], [0, .095, 0], [0, .095, 0]], segRest = [36, -26, -22, -14];
  segPos.forEach((p, i) => { const j = new T.Group(); j.name = 'neck' + i; j.position.set(...p); j.rotation.x = rad(segRest[i]); parent.add(j); const r = .062 - i * .005; const m = new T.Mesh(new T.CapsuleGeometry(r, .06, 6, 14), white); m.position.y = .05; j.add(m); neck.push(j); parent = j; });
  const head = new T.Group(); head.name = 'head'; head.position.set(0, .11, .01); head.rotation.x = rad(30); parent.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(.072, 18, 14), white); skull.scale.set(.9, .9, 1.25); head.add(skull);
  const beakUp = new T.Mesh(new T.ConeGeometry(.032, .12, 12), orange); beakUp.rotation.x = rad(90); beakUp.position.set(0, -.005, .12); beakUp.scale.set(1, 1, .6); head.add(beakUp);
  const jaw = new T.Group(); jaw.name = 'jaw'; jaw.position.set(0, -.018, .07); head.add(jaw);
  const beakLo = new T.Mesh(new T.ConeGeometry(.026, .1, 10), orange); beakLo.rotation.x = rad(90); beakLo.position.set(0, -.006, .05); beakLo.scale.set(1, 1, .45); jaw.add(beakLo);
  const knob = new T.Mesh(new T.SphereGeometry(.022, 10, 8), orange); knob.position.set(0, .03, .075); head.add(knob);
  for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(.011, 8, 6), black); e.position.set(s * .052, .02, .045); head.add(e); }
  // scarf with gold-trimmed tails and the coin
  const scarf = new T.Mesh(new T.TorusGeometry(.072, .03, 10, 24), scarfM); scarf.rotation.x = rad(80); scarf.position.y = .03; neck[0].add(scarf);
  const tailsJ = new T.Group(); tailsJ.name = 'scarfTails'; tailsJ.position.set(.03, .0, .08); neck[0].add(tailsJ);
  for (const [dx, rz] of [[-.02, 8], [.03, -10]]) { const t1 = new T.Mesh(new T.BoxGeometry(.06, .2, .015), scarfM); t1.position.set(dx, -.1, 0); t1.rotation.z = rad(rz); tailsJ.add(t1); const fr = new T.Mesh(new T.BoxGeometry(.062, .018, .017), goldM); fr.position.set(dx - Math.sin(rad(rz)) * .1, -.2, 0); tailsJ.add(fr); }
  const coin = new T.Mesh(new T.CircleGeometry(.032, 24), coinM); coin.position.set(.0, -.03, .1); neck[0].add(coin);
  // legs
  for (const s of [-1, 1]) {
    const hip = new T.Group(); hip.name = s < 0 ? 'hipL' : 'hipR'; hip.position.set(s * .08, -.12, .02); pelvis.add(hip);
    const thigh = new T.Mesh(new T.SphereGeometry(.05, 10, 8), white); thigh.scale.set(1, 1.3, 1); hip.add(thigh);
    const knee = new T.Group(); knee.name = s < 0 ? 'kneeL' : 'kneeR'; knee.position.y = -.05; hip.add(knee);
    const shin = new T.Mesh(new T.CylinderGeometry(.013, .011, .12, 8), orange); shin.position.y = -.06; knee.add(shin);
    const ankle = new T.Group(); ankle.name = s < 0 ? 'footL' : 'footR'; ankle.position.y = -.12; knee.add(ankle);
    const sh = new T.Shape(); sh.moveTo(0, -.02); sh.lineTo(-.045, .085); sh.quadraticCurveTo(-.02, .07, 0, .095); sh.quadraticCurveTo(.02, .07, .045, .085); sh.lineTo(0, -.02);
    const web = new T.Mesh(new T.ShapeGeometry(sh), orange); web.rotation.x = -rad(90); web.position.y = -.004; ankle.add(web);
  }
  root.traverse(m => { if (m.isMesh) { m.castShadow = true; } });
  root.userData.materials = [white, wingM, orange, black, scarfM, goldM, coinM];
  return root;
}

function q(x = 0, y = 0, z = 0) { return new T.Quaternion().setFromEuler(new T.Euler(rad(x), rad(y), rad(z))).toArray(); }
function qTrack(name, times, eulers) { return new T.QuaternionKeyframeTrack(name + '.quaternion', times, eulers.flatMap(e => q(...e))); }
function vTrack(name, times, vals) { return new T.VectorKeyframeTrack(name + '.position', times, vals.flat()); }

function gooseClips(cycle) {
  const t = [0, .25, .5, .75, 1].map(k => k * cycle);
  const walk = new T.AnimationClip('Walk', cycle, [
    qTrack('hipL', t, [[-30, 0, 0], [0, 0, 0], [24, 0, 0], [0, 0, 0], [-30, 0, 0]]),
    qTrack('hipR', t, [[24, 0, 0], [0, 0, 0], [-30, 0, 0], [0, 0, 0], [24, 0, 0]]),
    qTrack('kneeL', t, [[10, 0, 0], [45, 0, 0], [0, 0, 0], [5, 0, 0], [10, 0, 0]]),
    qTrack('kneeR', t, [[0, 0, 0], [5, 0, 0], [10, 0, 0], [45, 0, 0], [0, 0, 0]]),
    qTrack('footL', t, [[20, 0, 0], [-30, 0, 0], [-24, 0, 0], [0, 0, 0], [20, 0, 0]]),
    qTrack('footR', t, [[-24, 0, 0], [0, 0, 0], [20, 0, 0], [-30, 0, 0], [-24, 0, 0]]),
    qTrack('pelvis', t, [[-4, 3, 7], [-6, 0, 0], [-4, -3, -7], [-6, 0, 0], [-4, 3, 7]]),
    vTrack('pelvis', t, [[0, .3, 0], [0, .318, 0], [0, .3, 0], [0, .318, 0], [0, .3, 0]]),
    qTrack('neck0', t, [[44, 0, 0], [32, 0, 0], [44, 0, 0], [32, 0, 0], [44, 0, 0]]),
    qTrack('neck1', t, [[-30, 0, 0], [-22, 0, 0], [-30, 0, 0], [-22, 0, 0], [-30, 0, 0]]),
    qTrack('neck2', t, [[-24, -3, 0], [-18, 0, 0], [-24, 3, 0], [-18, 0, 0], [-24, -3, 0]]),
    qTrack('head', t, [[34, 0, 0], [26, 0, 0], [34, 0, 0], [26, 0, 0], [34, 0, 0]]),
    qTrack('tail', t, [[0, 10, 0], [0, 0, 0], [0, -10, 0], [0, 0, 0], [0, 10, 0]]),
    qTrack('wingL', t, [[0, 0, -3], [0, 0, 0], [0, 0, -3], [0, 0, 0], [0, 0, -3]]),
    qTrack('wingR', t, [[0, 0, 3], [0, 0, 0], [0, 0, 3], [0, 0, 0], [0, 0, 3]]),
    qTrack('scarfTails', t, [[6, 0, 4], [-4, 0, 0], [6, 0, -4], [-4, 0, 0], [6, 0, 4]]),
  ]);
  const it = [0, 1.2, 2.4, 3.6, 4.8];
  const idle = new T.AnimationClip('Idle', 4.8, [
    qTrack('neck0', it, [[34, 0, 0], [32, 0, 0], [36, 0, 0], [32, 0, 0], [34, 0, 0]]),
    qTrack('neck1', it, [[-26, 0, 0], [-24, 0, 0], [-28, 0, 0], [-24, 0, 0], [-26, 0, 0]]),
    qTrack('head', it, [[30, 0, 0], [30, 28, 4], [36, 0, 0], [30, -26, -4], [30, 0, 0]]),
    qTrack('tail', it, [[0, 0, 0], [0, 14, 0], [0, -14, 0], [0, 6, 0], [0, 0, 0]]),
    vTrack('pelvis', it, [[0, .3, 0], [0, .304, 0], [0, .3, 0], [0, .304, 0], [0, .3, 0]]),
  ]);
  const ht = [0, .12, .3, .5, .7];
  const honk = new T.AnimationClip('Honk', .7, [
    qTrack('neck0', ht, [[34, 0, 0], [14, 0, 0], [8, 0, 0], [10, 0, 0], [34, 0, 0]]),
    qTrack('neck1', ht, [[-26, 0, 0], [-10, 0, 0], [-4, 0, 0], [-6, 0, 0], [-26, 0, 0]]),
    qTrack('head', ht, [[30, 0, 0], [5, 0, 0], [-5, 0, 0], [0, 0, 0], [30, 0, 0]]),
    qTrack('jaw', ht, [[0, 0, 0], [28, 0, 0], [8, 0, 0], [28, 0, 0], [0, 0, 0]]),
    qTrack('wingL', ht, [[0, 0, 0], [0, 0, -55], [0, 0, -20], [0, 0, -50], [0, 0, 0]]),
    qTrack('wingR', ht, [[0, 0, 0], [0, 0, 55], [0, 0, 20], [0, 0, 50], [0, 0, 0]]),
  ]);
  return { walk, idle, honk };
}

// ---------- Walker: walk along the path, stop, turn in place, walk back ----------
class Walker {
  constructor(obj, mixer, actions, { from, to, speed, laneZ, footNames, onStep, turnTime = 1.3, idleTime = 1.6, scale = 1, heightAt = () => 0 }) {
    Object.assign(this, { obj, mixer, actions, from, to, speed, laneZ, footNames, onStep, turnTime, idleTime, scale, heightAt });
    this.x = from; this.dir = 1; this.state = 'walk'; this.t = 0; this.yaw = Math.PI / 2; this.targetYaw = this.yaw; this.prevFoot = {};
    this.current = actions.walk; actions.walk.play();
  }
  fade(to, d = .35) { if (this.current === to) return; to.reset().play(); this.current.crossFadeTo(to, d, false); this.current = to; }
  update(dt) {
    this.t += dt;
    if (this.state === 'walk') {
      this.x += this.dir * this.speed * dt;
      if ((this.dir > 0 && this.x >= this.to) || (this.dir < 0 && this.x <= this.from)) { this.state = 'idle'; this.t = 0; this.fade(this.actions.idle, .45); }
    } else if (this.state === 'idle' && this.t > this.idleTime) {
      this.state = 'turn'; this.t = 0; this.fade(this.actions.turn || this.actions.walk, .3); if (this.actions.turnScale) this.current.timeScale = this.actions.turnScale;
      this.dir *= -1; this.startYaw = this.yaw; this.targetYaw = this.yaw + Math.PI;
    } else if (this.state === 'turn') {
      const k = Math.min(1, this.t / this.turnTime), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      this.yaw = this.startYaw + (this.targetYaw - this.startYaw) * e;
      if (k >= 1) { this.state = 'walk'; this.t = 0; this.yaw = this.targetYaw % (Math.PI * 2); if (this.actions.turnScale) this.current.timeScale = this.actions.walkScale; this.fade(this.actions.walk, .3); this.actions.walk.timeScale = this.actions.walkScale; }
    } else if (this.state === 'react' && this.t > this.reactTime) { this.state = this.resume; this.t = 0; this.fade(this.resume === 'walk' ? this.actions.walk : this.actions.idle, .4); }
    const z = pathZ(this.x) + this.laneZ, dz = this.state === 'walk' ? (pathZ(this.x + .05 * this.dir) - pathZ(this.x)) / .05 * this.dir : 0;
    this.obj.position.set(this.x, this.heightAt(this.x, z), z);
    this.obj.rotation.y = this.yaw + (this.state === 'walk' ? -Math.atan(dz) * .6 : 0);
    if (this.footNames && this.onStep) for (const n of this.footNames) {
      const b = this.obj.getObjectByName(n); if (!b) continue; const p = b.getWorldPosition(new T.Vector3());
      const fy = p.y - this.obj.position.y, was = this.prevFoot[n]; if (was !== undefined && was > .06 && fy <= .06 && this.state !== 'idle') this.onStep(p, this.obj.rotation.y); this.prevFoot[n] = fy;
    }
  }
  react(action, time) { if (this.state === 'react') return; this.resume = this.state === 'walk' ? 'walk' : 'idle'; if (this.state === 'turn') { this.yaw = this.targetYaw % (Math.PI * 2); this.resume = 'walk'; } this.state = 'react'; this.t = 0; this.reactTime = time; this.fade(action, .25); }
}

export async function mount(host, { quality = 'standard', onGreeting, onHonk } = {}) {
  const mobile = matchMedia('(max-width:700px)').matches;
  const canvas = document.createElement('canvas'); canvas.className = 'frost3d-canvas'; canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { return null; }
  const maxDpr = mobile ? 1.5 : 2; let dpr = Math.min(devicePixelRatio || 1, maxDpr);
  renderer.setPixelRatio(dpr); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const shadows = quality === 'ultra' && !mobile; renderer.shadowMap.enabled = shadows; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.fog = new T.FogExp2(0x13213a, .045);
  const camera = new T.PerspectiveCamera(34, 4 / 3, .1, 120);
  const disposables = [];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const glow = glowTex(), flake = flakeTex(), blob = blobTex(); disposables.push(glow, flake, blob);

  const bdTex = backdropTex(); const backdrop = new T.Mesh(new T.PlaneGeometry(120, 60), new T.MeshBasicMaterial({ map: bdTex, fog: false, depthWrite: false }));
  backdrop.position.set(0, 11, -40); scene.add(backdrop); disposables.push(bdTex, backdrop.geometry, backdrop.material);
  scene.add(new T.HemisphereLight(0x6f8cc8, 0x1a2438, .75));
  const moon = new T.DirectionalLight(0xb8c8ff, 1.35); moon.position.set(-6, 9, 5); scene.add(moon);
  if (shadows) { moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -6, right: 6, top: 5, bottom: -3, near: 1, far: 30 }); moon.shadow.bias = -.0008; }
  const rim = new T.DirectionalLight(0xffb070, .9); rim.position.set(8, 3, -6); scene.add(rim);
  const fill = new T.DirectionalLight(0xffe2c0, .85); fill.position.set(1.5, 2.5, 8); scene.add(fill);

  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const asset = f => new URL('./assets/frost/' + f, import.meta.url).href;
  let heightAt = () => 0, range = { ded: [-2.7, 2.3], goose: [-1.9, 3.1] }, lanterns = [], village = null;
  const lampGlows = [];
  try {
    // "Low Poly Winter Village" by I'm blendin' it (CC BY 4.0) — the street runs along our X axis, houses behind it, lake towards the camera
    const vg = await loader.loadAsync(asset('village.glb')); village = vg.scene;
    const wrap = new T.Group(); wrap.rotation.y = -Math.PI / 2; wrap.position.z = 1.8; wrap.add(village); scene.add(wrap); wrap.updateMatrixWorld(true);
    let ground = null; const poles = [];
    village.traverse(m => {
      if (!m.isMesh) return; m.receiveShadow = true; m.castShadow = false;
      const n = m.material.name || '';
      const mat = new T.MeshStandardMaterial({ color: m.material.color, roughness: .9, metalness: 0, flatShading: true, side: m.material.side });
      if (n === 'White') mat.color.set(0xe3ebf6);
      else if (n === 'Blue') { mat.color.set(0x1b3050); mat.roughness = .25; mat.metalness = .2; mat.flatShading = false; }
      else if (n.startsWith('Green')) mat.color.set(0x1d3a2b);
      else if (n === 'Light_blue') { mat.color.set(0xffd08a); mat.emissive = new T.Color(0xffb455); mat.emissiveIntensity = 1.8; mat.flatShading = false; }
      else if (n === 'Yellow') mat.color.set(0xb89a72);
      else if (n === 'Pink') mat.color.set(0x7a4a3c);
      else if (n === 'Red3' || n === 'Red2') mat.color.set(0x5e1a17);
      disposables.push(m.material); m.material = mat; disposables.push(mat, m.geometry);
      if (/^Ground/.test(m.name)) ground = m;
      if (/Lighting/.test(m.name)) poles.push(m);
    });
    // ground height under the characters: raycast once per 0.25 m and cache
    const ray0 = new T.Raycaster(), down = new T.Vector3(0, -1, 0), cache = new Map();
    heightAt = (x, z) => { const k = Math.round(x * 4) + ':' + Math.round(z * 4); let y = cache.get(k); if (y === undefined) { ray0.set(new T.Vector3(x, 80, z), down); const h = ground && ray0.intersectObject(ground, false)[0]; y = h ? h.point.y : 0; cache.set(k, y); } return y; };
    // flatten the snow lip between the street and the camera so it never hides the walkers' feet
    if (ground) {
      const pathY = []; for (let x = -30; x <= 30; x += .5) pathY.push(heightAt(x, pathZ(x)));
      const py = x => pathY[Math.max(0, Math.min(pathY.length - 1, Math.round((x + 30) * 2)))];
      ground.updateMatrixWorld(true); const gm = ground.matrixWorld, inv = gm.clone().invert(), pos = ground.geometry.attributes.position, v = new T.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(gm);
        const dz = v.z - pathZ(v.x);
        if (Math.abs(v.x) < 32 && dz > -.4 && dz < 9) { const lim = py(v.x) - Math.max(0, dz - .9) * .18; if (v.y > lim) { v.y = lim; v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); } }
      }
      pos.needsUpdate = true; ground.geometry.computeVertexNormals(); ground.geometry.computeBoundingSphere(); ground.geometry.computeBoundingBox(); cache.clear();
    }
    // warm glow on top of each lighting pole
    for (const pm of poles) { const pos = pm.geometry.attributes.position, v = new T.Vector3(); let maxY = -Infinity; for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(pm.matrixWorld); maxY = Math.max(maxY, v.y); }
      const tops = new Map(); for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(pm.matrixWorld); if (v.y > maxY - .35) { const k = Math.round(v.x) + ':' + Math.round(v.z); if (!tops.has(k)) tops.set(k, v.clone()); } }
      for (const t of tops.values()) { if (lampGlows.some(g => g.position.distanceTo(t) < 1.5)) continue; const s1 = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xffc070, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s1.position.copy(t); s1.scale.set(1.8, 1.8, 1); scene.add(s1); lampGlows.push(s1); disposables.push(s1.material); } }
    lampGlows.sort((a, b) => Math.abs(a.position.z) - Math.abs(b.position.z)).slice(0, mobile ? 2 : 4).forEach(g => { const l = new T.PointLight(0xffb560, 14, 9, 2); l.position.copy(g.position); scene.add(l); });
    range = { ded: [-15, 14], goose: [-14.2, 14.8] };
    backdrop.position.set(0, 26, -95); backdrop.scale.set(3.2, 2.2, 1);
    scene.fog.density = .03;
  } catch (e) {
    console.warn('village unavailable, using built-in scenery', e);
    disposables.push(...buildGround(scene, mobile), ...buildForest(scene, rnd, mobile), ...buildCabins(scene, glow));
    const fence = buildFence(scene); fence.traverse(m => m.geometry && disposables.push(m.geometry));
    lanterns = [buildLantern(scene, glow, -3.6, 1.35, true), buildLantern(scene, glow, 3.4, -1.45, !mobile)];
    const bulbs = new T.InstancedMesh(new T.SphereGeometry(.035, 8, 6), new T.MeshBasicMaterial({ color: 0xffcf80 }), 40);
    for (let i = 0; i < 40; i++) { const x = -7 + i * .35; bulbs.setMatrixAt(i, new T.Matrix4().makeTranslation(x, .8 - Math.sin((x % 1.4) / 1.4 * Math.PI) * .12, -1.88)); }
    scene.add(bulbs); disposables.push(bulbs.geometry, bulbs.material);
  }

  // snow
  const snowN = quality === 'ultra' ? 1400 : mobile ? 450 : 900;
  const sg = new T.BufferGeometry(), sp = new Float32Array(snowN * 3), sv = new Float32Array(snowN);
  for (let i = 0; i < snowN; i++) { sp[i * 3] = (rnd() - .5) * 18; sp[i * 3 + 1] = rnd() * 8; sp[i * 3 + 2] = -6 + rnd() * 12; sv[i] = .35 + rnd() * .6; }
  sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  const snow = new T.Points(sg, new T.PointsMaterial({ map: flake, size: .07, transparent: true, depthWrite: false, opacity: .9, sizeAttenuation: true }));
  scene.add(snow); disposables.push(sg, snow.material);

  // footprints pool
  const printGeo = new T.CircleGeometry(.05, 12); printGeo.rotateX(-Math.PI / 2);
  const prints = []; const printMats = [];
  function addPrint(p, yaw, sx, sz) {
    let m = prints.length >= 70 ? prints.shift() : null;
    if (!m) { const mat = new T.MeshBasicMaterial({ color: 0x5a6f92, transparent: true, opacity: .4, depthWrite: false }); printMats.push(mat); m = new T.Mesh(printGeo, mat); m.renderOrder = 1; scene.add(m); }
    m.position.set(p.x, heightAt(p.x, p.z) + .015, p.z); m.rotation.y = yaw; m.scale.set(sx, 1, sz); m.material.opacity = .42; m.userData.born = clock.elapsedTime; prints.push(m);
  }
  disposables.push(printGeo);

  // ---- shared helpers for skinned characters ----
  function measure(root, mixer, clip, footA, footB, hipsName) {
    const act = mixer.clipAction(clip); act.play();
    const fa = root.getObjectByName(footA), fb = root.getObjectByName(footB), hp = root.getObjectByName(hipsName);
    let minZ = Infinity, maxZ = -Infinity, best = 0, bestD = Infinity; const N = 40;
    for (let i = 0; i <= N; i++) {
      mixer.setTime(clip.duration * i / N); root.updateMatrixWorld(true);
      const pa = fa.getWorldPosition(new T.Vector3()), pb = fb.getWorldPosition(new T.Vector3()), ph = hp.getWorldPosition(new T.Vector3());
      minZ = Math.min(minZ, pa.z - ph.z); maxZ = Math.max(maxZ, pa.z - ph.z);
      const d = Math.abs(pa.z - pb.z); if (d < bestD) { bestD = d; best = i; }
    }
    act.stop(); mixer.setTime(0);
    return { stride: (maxZ - minZ) * 2 * .92, neutral: clip.duration * best / N };
  }
  const still = (clip, t, name) => { const c = T.AnimationUtils.subclip(clip, name, Math.round(t * 30), Math.round(t * 30) + 1, 30); c.duration = 1; return c; };

  // ---- Ded Moroz: realistic rigged model (CC0, grab3d), suit recoloured to navy ----
  const dg = await loader.loadAsync(asset('ded-moroz.glb'));
  const ded = dg.scene; ded.name = 'ded';
  const holder = new T.Group(); holder.add(ded); scene.add(holder);
  ded.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; if (m.material) { m.material.envMapIntensity = 1; m.material.roughness = Math.max(.55, m.material.roughness ?? .8); } } });
  const goldMat = new T.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: .3, emissive: 0x2a1800, emissiveIntensity: .35 }); disposables.push(goldMat);
  const dmix = new T.AnimationMixer(ded); const dclip = n => dg.animations.find(a => a.name === n);
  const dm = measure(ded, dmix, dclip('walk'), 'LeftFoot', 'RightFoot', 'Hips');
  const dWalk = dmix.clipAction(dclip('walk')), dIdle = dmix.clipAction(still(dclip('walk'), dm.neutral, 'stand'));
  const speed = Math.min(.75, Math.max(.45, dm.stride / dclip('walk').duration * .95));
  const walkScale = speed * dclip('walk').duration / dm.stride;
  dWalk.timeScale = walkScale;
  // staff with a glowing snowflake in the right hand (pose: standing frame)
  dIdle.play(); dmix.update(.01); ded.updateMatrixWorld(true);
  const hand = ded.getObjectByName('RightHand'), hp0 = hand.getWorldPosition(new T.Vector3());
  const staff = new T.Group();
  const pole = new T.Mesh(new T.CylinderGeometry(.018, .024, 2.0, 12), goldMat); pole.castShadow = true; staff.add(pole); disposables.push(pole.geometry);
  const flakeG = new T.Group(); flakeG.position.y = 1.08; staff.add(flakeG);
  const flakeMat = new T.MeshStandardMaterial({ color: 0xfff2d0, emissive: 0xffd58a, emissiveIntensity: 2.6 }); disposables.push(flakeMat);
  const armG = new T.BoxGeometry(.014, .24, .014), twG = new T.BoxGeometry(.009, .06, .009); disposables.push(armG, twG);
  for (let i = 0; i < 6; i++) { const ang = i * Math.PI / 3, arm = new T.Mesh(armG, flakeMat); arm.rotation.z = ang; flakeG.add(arm);
    for (const sd of [-1, 1]) { const tw = new T.Mesh(twG, flakeMat); tw.position.set(-Math.sin(ang) * .08, Math.cos(ang) * .08, 0); tw.rotation.z = ang + sd * .8; flakeG.add(tw); } }
  const halo = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xffd28a, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); halo.scale.set(.75, .75, 1); flakeG.add(halo); disposables.push(halo.material);
  const staffOff = new T.Vector3(-.01, .35, .02); holder.add(staff);
  const followStaff = () => { const hw = hand.getWorldPosition(new T.Vector3()); holder.worldToLocal(hw); staff.position.copy(hw).add(staffOff); staff.rotation.set(0, 0, .06); };
  dIdle.stop();
  // wave on click: additive arm raise on top of the current clip
  const rArm = ded.getObjectByName('RightArm'), rFore = ded.getObjectByName('RightForeArm'), lArm = ded.getObjectByName('LeftArm'), lFore = ded.getObjectByName('LeftForeArm');
  let waveT = -1; const qa = new T.Quaternion(), qb = new T.Quaternion();
  function applyWave(dt) {
    if (waveT < 0) return; waveT += dt; const d = 2.2, k = Math.min(1, waveT / .35) * Math.min(1, Math.max(0, (d - waveT) / .4));
    if (waveT > d) { waveT = -1; return; }
    qa.setFromEuler(new T.Euler(0, 0, -1.9 * k)); lArm.quaternion.multiply(qa);
    qb.setFromEuler(new T.Euler(0, Math.sin(waveT * 9) * .45 * k, -.5 * k)); lFore.quaternion.multiply(qb);
  }
  const dedW = new Walker(holder, dmix, { walk: dWalk, idle: dIdle, walkScale, turnScale: walkScale * .6 }, {
    from: range.ded[0], to: range.ded[1], speed, laneZ: 0, heightAt, footNames: ['LeftToeBase', 'RightToeBase'], idleTime: 2.2,
    onStep: (p, yaw) => addPrint(p, yaw, 1.1, 2.2),
  });
  const dedShadow = new T.Mesh(new T.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); dedShadow.position.y = .015; scene.add(dedShadow); disposables.push(dedShadow.geometry, dedShadow.material);

  // ---- Goose: rigged model with Walk / Idle / Call clips; code-built goose as fallback ----
  let goose, gmix, gWalk, gIdle, gHonk, gScale = 1, gooseFoot = ['Toes_L', 'Toes_R'];
  try {
    const gg = await loader.loadAsync(asset('goose.glb')); goose = gg.scene; goose.name = 'goose';
    goose.traverse(m => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
    gmix = new T.AnimationMixer(goose); const gclip = n => gg.animations.find(a => a.name === n);
    const gm = measure(goose, gmix, gclip('Walk'), 'Toes_L', 'Toes_R', 'Hips');
    gWalk = gmix.clipAction(gclip('Walk')); gIdle = gmix.clipAction(gclip('Idle')); gHonk = gmix.clipAction(gclip('Call'));
    gScale = Math.min(1.8, Math.max(.6, speed * gclip('Walk').duration / gm.stride)); gWalk.timeScale = gScale;
    gHonk.setLoop(T.LoopOnce, 1); gHonk.clampWhenFinished = true; gHonk.userData = { dur: gclip('Call').duration };
  } catch (e) {
    const coinTex = await new T.TextureLoader().loadAsync(new URL('./assets/coin-gold-face.webp', import.meta.url).href); coinTex.colorSpace = T.SRGBColorSpace; disposables.push(coinTex);
    goose = buildGoose(coinTex); disposables.push(...goose.userData.materials); goose.traverse(m => m.geometry && disposables.push(m.geometry));
    const gStep = .17, gCycle = 2 * gStep / speed, gc = gooseClips(gCycle); gmix = new T.AnimationMixer(goose);
    gWalk = gmix.clipAction(gc.walk); gIdle = gmix.clipAction(gc.idle); gHonk = gmix.clipAction(gc.honk); gHonk.setLoop(T.LoopOnce, 1); gHonk.clampWhenFinished = true; gHonk.userData = { dur: .9 };
    gooseFoot = ['footL', 'footR'];
  }
  const gHolder = new T.Group(); gHolder.add(goose); scene.add(gHolder);
  const gooseW = new Walker(gHolder, gmix, { walk: gWalk, idle: gIdle, walkScale: gScale, turnScale: gScale * 1.2 }, {
    from: range.goose[0], to: range.goose[1], speed, laneZ: .62, heightAt, footNames: gooseFoot, idleTime: 2.2, turnTime: 1.0,
    onStep: (p, yaw) => addPrint(p, yaw, .9, .9),
  });
  const gShadow = new T.Mesh(new T.PlaneGeometry(.8, .8).rotateX(-Math.PI / 2), dedShadow.material); gShadow.position.y = .016; scene.add(gShadow); disposables.push(gShadow.geometry);

  // ---- interaction ----
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  function pick(ev) {
    const r = canvas.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects([holder, gHolder], true)[0]; if (!hit) return null;
    let o = hit.object; while (o && o !== holder && o !== gHolder) o = o.parent; return o;
  }
  canvas.addEventListener('pointermove', e => { canvas.style.cursor = pick(e) ? 'pointer' : ''; });
  canvas.addEventListener('click', e => {
    const o = pick(e);
    if (o === holder) { if (waveT < 0) waveT = 0; onGreeting && onGreeting(); }
    else if (o === gHolder) { gooseW.react(gHonk, gHonk.userData.dur + .2); onHonk && onHonk(); }
  });

  // ---- camera: travels alongside the walkers, so the village scrolls past ----
  let camX = (holder.position.x + gHolder.position.x) / 2;
  function placeCamera(t, snap) {
    const midX = (holder.position.x + gHolder.position.x) / 2; camX = snap ? midX : camX + (midX - camX) * .04;
    const gy = heightAt(camX, 0);
    camera.position.set(camX + .6 + Math.sin(t * .07) * .3, gy + 1.75 + Math.sin(t * .11) * .05, 6.2); camera.lookAt(camX + .3, gy + .9, 0);
  }
  // ---- loop ----
  const clock = new T.Clock(); let raf = 0, running = false, frames = 0, fpsT = 0, downgraded = false;
  function resize() { const w = host.clientWidth, hh = host.clientHeight; if (!w || !hh) return; renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix(); camera.zoom = camera.aspect < 1 ? .72 : 1; camera.updateProjectionMatrix(); }
  const ro = new ResizeObserver(resize); ro.observe(host);
  function frame() {
    if (!running) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
    dedW.update(dt); gooseW.update(dt); dmix.update(dt); applyWave(dt); ded.updateMatrixWorld(true); followStaff(); gmix.update(dt);
    dedShadow.position.set(holder.position.x, holder.position.y + .02, holder.position.z); gShadow.position.set(gHolder.position.x, gHolder.position.y + .021, gHolder.position.z);
    const pa = sg.attributes.position.array;
    for (let i = 0; i < snowN; i++) { pa[i * 3 + 1] -= sv[i] * dt * .55; pa[i * 3] += Math.sin(t * .6 + i) * dt * .08; if (pa[i * 3 + 1] < 0) { pa[i * 3 + 1] = 8; pa[i * 3] = (rnd() - .5) * 18; } }
    sg.attributes.position.needsUpdate = true;
    lanterns.forEach((l, i) => { const f = .85 + Math.sin(t * 9 + i * 3) * .05 + Math.sin(t * 23 + i) * .04; l.glow.material.opacity = f; l.flame.material.emissiveIntensity = 2.2 * f; });
    halo.material.opacity = .75 + Math.sin(t * 2.2) * .2; flakeG.rotation.y = t * .6;
    for (const p of prints) { const age = t - p.userData.born; p.material.opacity = Math.max(0, .42 - age * .018); }
    placeCamera(t);
    snow.position.x = camera.position.x; snow.position.y = camera.position.y - 2.5;
    renderer.render(scene, camera);
    frames++; fpsT += dt;
    if (!downgraded && fpsT > 3) { const fps = frames / fpsT; if (fps < 38) { downgraded = true; dpr = 1; renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; resize(); } frames = 0; fpsT = 0; }
  }
  function start() { if (running || disposed) return; running = true; clock.getDelta(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  let disposed = false;
  function dispose() {
    if (disposed) return; disposed = true; stop(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis);
    dmix.stopAllAction(); gmix.stopAllAction(); dmix.uncacheRoot(ded); gmix.uncacheRoot(goose);
    printMats.forEach(m => m.dispose()); disposables.forEach(d => d && d.dispose && d.dispose());
    const freeModel = r => r.traverse(m => { if (!m.isMesh) return; m.geometry.dispose(); (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => { for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) mt[k] && mt[k].dispose(); mt.dispose(); }); });
    freeModel(ded); freeModel(goose);
    scene.traverse(m => { if (m.isInstancedMesh) m.dispose && m.dispose(); });
    renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss(); canvas.remove();
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); host.classList.remove('frost3d-on'); dispose(); }, false);
  let inView = false;
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView && !document.hidden ? start() : stop(); }, { threshold: .05 });
  const vis = () => (document.hidden || !inView) ? stop() : start();
  document.addEventListener('visibilitychange', vis);
  host.prepend(canvas); resize();
  // first frame immediately so the fallback can swap without a blank flash
  dedW.update(0); gooseW.update(0); dmix.update(0); gmix.update(0); ded.updateMatrixWorld(true); followStaff();
  placeCamera(0, true); renderer.render(scene, camera);
  io.observe(host);
  return { dispose, start, stop, debug: { scene, camera, renderer, dedW, gooseW, dmix, gmix, placeCamera, setTime: s => { for (let i = 0; i < s * 30; i++) { const d = 1 / 30; dedW.update(d); gooseW.update(d); dmix.update(d); applyWave(d); ded.updateMatrixWorld(true); followStaff(); gmix.update(d); } } } };
}
