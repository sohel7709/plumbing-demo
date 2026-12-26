import * as THREE from 'three';
import { RoomEnvironment } from './RoomEnvironment.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

const stage = document.getElementById('stage');
const heatBtn = document.getElementById('heat');
const hero = document.querySelector('.hero');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer = null;
const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  if (!renderer.getContext()) renderer = null;
} catch (e) { renderer = null; }

/* heating state is shared with the page even without WebGL */
let heatTarget = 0.06, heat = 0.06, preview = false, on = false;
const setOn = v => {
  on = v;
  heatBtn.setAttribute('aria-pressed', String(on));
  heatBtn.querySelector('span').textContent = on ? 'Turn the heating down' : 'Turn the heating on';
  hero.classList.toggle('warm', on);
  heatTarget = on ? 1 : (preview ? .6 : .06);
};
heatBtn.addEventListener('click', () => setOn(!on));
heatBtn.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { preview = true; if (!on) heatTarget = .6; } });
heatBtn.addEventListener('pointerleave', () => { preview = false; if (!on) heatTarget = .06; });
heatBtn.addEventListener('focus', () => { preview = true; if (!on) heatTarget = .6; });
heatBtn.addEventListener('blur', () => { preview = false; if (!on) heatTarget = .06; });

if (renderer) {
  stage.prepend(canvas);
  stage.classList.add('gl');
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;

  /* sky: glacier blue at the top easing to ice white at the horizon */
  const sc = document.createElement('canvas'); sc.width = 4; sc.height = 512;
  const sg = sc.getContext('2d'), grd = sg.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, '#a9d3ec'); grd.addColorStop(.45, '#cfe8f5'); grd.addColorStop(.72, '#eaf5fb'); grd.addColorStop(1, '#f4fafd');
  sg.fillStyle = grd; sg.fillRect(0, 0, 4, 512);
  const skyTex = new THREE.CanvasTexture(sc); skyTex.colorSpace = THREE.SRGBColorSpace;
  scene.background = skyTex;
  scene.fog = new THREE.Fog(0xeef7fc, 14, 34);

  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 120);

  /* light: cool winter sun with soft shadows, pale sky fill */
  const sun = new THREE.DirectionalLight(0xf2f8ff, 2.3);
  sun.position.set(-6, 9, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -7; sun.shadow.camera.right = 7; sun.shadow.camera.top = 7; sun.shadow.camera.bottom = -7;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 30;
  sun.shadow.radius = 6; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xcfe8f5, 0xffffff, 0.7));

  const world = new THREE.Group();
  scene.add(world);
  const igloo = new THREE.Group();
  world.add(igloo);

  /* ice blocks */
  const ice = new THREE.MeshPhysicalMaterial({
    color: 0xeef7fc, roughness: .32, metalness: 0, clearcoat: .6, clearcoatRoughness: .25,
    sheen: .4, sheenColor: new THREE.Color(0xbfe2f5), sheenRoughness: .6
  });
  const R = 2.35, D = .34, rowH = .37, gap = .052;
  const dummy = new THREE.Object3D(), tint = new THREE.Color();
  const doorHalf = .36; // radians either side of the front kept clear for the tunnel
  let row = 0;
  for (let phi = .1; phi < 1.3; phi += rowH / R, row++) {
    const ringR = R * Math.cos(phi);
    const n = Math.max(6, Math.round(2 * Math.PI * ringR / .6));
    const w = 2 * Math.PI * ringR / n - gap;
    const h = rowH - gap;
    const geo = new RoundedBoxGeometry(w, h, D, 3, .055);
    const mesh = new THREE.InstancedMesh(geo, ice, n);
    mesh.castShadow = true; mesh.receiveShadow = true;
    let k = 0;
    const off = (row % 2) * Math.PI / n;
    for (let i = 0; i < n; i++) {
      const th = i / n * Math.PI * 2 + off;
      const x = Math.sin(th), z = Math.cos(th);
      let dth = Math.atan2(Math.sin(th), Math.cos(th));
      if (Math.abs(dth) < doorHalf && phi < .45) continue; // doorway
      dummy.position.set(x * ringR, R * Math.sin(phi), z * ringR);
      dummy.rotation.set(0, 0, 0);
      dummy.lookAt(x * ringR * 2, R * Math.sin(phi) * 2 + .0001, z * ringR * 2);
      dummy.updateMatrix();
      mesh.setMatrixAt(k, dummy.matrix);
      tint.setHSL(.56, .45 + Math.random() * .2, .9 + Math.random() * .07);
      mesh.setColorAt(k, tint);
      k++;
    }
    mesh.count = k;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    igloo.add(mesh);
  }
  const capPhi = 1.3;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R + D * .5 - .02, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2 - capPhi + .06), ice);
  cap.castShadow = true;
  igloo.add(cap);

  /* the warm core: visible in the joints and through the doorway */
  const coreMat = new THREE.MeshBasicMaterial({ color: 0x7f9db0 });
  const core = new THREE.Mesh(new THREE.SphereGeometry(R + .02, 64, 40, 0, Math.PI * 2, 0, Math.PI / 2 + .1), coreMat);
  igloo.add(core);
  const coreCold = new THREE.Color(0x7f9db0), coreWarm = new THREE.Color(0xff8a3d).multiplyScalar(1.6);

  /* tunnel porch */
  const archR = 1.0, segs = 7, tunnelLen = 2;
  const tgeo = new RoundedBoxGeometry(Math.PI * archR / segs - gap, D * .95, .58, 3, .055);
  const tunnel = new THREE.InstancedMesh(tgeo, ice, segs * tunnelLen);
  tunnel.castShadow = true; tunnel.receiveShadow = true;
  let tk = 0;
  for (let s = 0; s < tunnelLen; s++) {
    const z0 = R - .05 + s * .62;
    for (let i = 0; i < segs; i++) {
      const a = (i + .5) / segs * Math.PI;
      dummy.position.set(Math.cos(a) * archR, Math.sin(a) * archR, z0);
      dummy.rotation.set(0, 0, a - Math.PI / 2);
      dummy.updateMatrix();
      tunnel.setMatrixAt(tk, dummy.matrix);
      tint.setHSL(.56, .5, .9 + Math.random() * .06);
      tunnel.setColorAt(tk++, tint);
    }
  }
  igloo.add(tunnel);
  /* tunnel inner lining: shadowy blue when cold, glowing when warm */
  const liningMat = new THREE.MeshStandardMaterial({ color: 0x4f6d82, roughness: .8, side: THREE.BackSide, emissive: 0xff7a2e, emissiveIntensity: 0 });
  const lining = new THREE.Mesh(
    new THREE.CylinderGeometry(archR - D * .5 - .03, archR - D * .5 - .03, 1.33, 32, 1, true, Math.PI / 2, Math.PI),
    liningMat
  );
  lining.rotation.x = Math.PI / 2;
  lining.position.set(0, 0, 2.515);
  igloo.add(lining);

  /* glow sprites and decal */
  const gc = document.createElement('canvas'); gc.width = gc.height = 128;
  const gg = gc.getContext('2d'), rg = gg.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(.35, 'rgba(255,255,255,.45)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  gg.fillStyle = rg; gg.fillRect(0, 0, 128, 128);
  const glowTex = new THREE.CanvasTexture(gc);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff8a3d, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .3 }));
  halo.scale.set(2.6, 2.2, 1); halo.position.set(0, .45, R + 1.1);
  igloo.add(halo);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xff8a3d, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .2 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, .012, R + 2.1); pool.scale.set(1, 1.3, 1);
  igloo.add(pool);

  const porchLight = new THREE.PointLight(0xff8a3d, 4, 9, 2);
  porchLight.position.set(0, .7, R + 1.6);
  igloo.add(porchLight);
  const innerLight = new THREE.PointLight(0xff9a50, 6, 6, 2);
  innerLight.position.set(0, .5, R - .3);
  igloo.add(innerLight);

  /* snowfield with soft drifts */
  const snow = new THREE.MeshStandardMaterial({ color: 0xf7fbfe, roughness: .92 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 64), snow);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  world.add(ground);
  const driftGeo = new THREE.SphereGeometry(1, 32, 16);
  [[-3.4, -.2, 1.1, .5, .9], [3.1, 1.4, 1.5, .42, 1.1], [-1.9, 3.3, .9, .3, .8], [4.6, -2.6, 2.2, .55, 1.6], [-5.2, -3.2, 2.6, .6, 1.4], [2.2, 4.4, .7, .22, .6]].forEach(([x, z, sx, sy, sz]) => {
    const m = new THREE.Mesh(driftGeo, snow);
    m.scale.set(sx, sy, sz); m.position.set(x, -sy * .35, z);
    m.castShadow = true; m.receiveShadow = true; world.add(m);
  });
  /* skirt of packed snow round the base */
  const skirt = new THREE.Mesh(new THREE.TorusGeometry(R + .05, .28, 12, 64), snow);
  skirt.rotation.x = Math.PI / 2; skirt.scale.z = .6; skirt.position.y = .02; skirt.receiveShadow = true;
  world.add(skirt);

  /* falling snow */
  const flakes = still ? 260 : 520;
  const fp = new Float32Array(flakes * 3), fv = new Float32Array(flakes);
  for (let i = 0; i < flakes; i++) {
    fp[i * 3] = (Math.random() - .5) * 26; fp[i * 3 + 1] = Math.random() * 12; fp[i * 3 + 2] = (Math.random() - .5) * 18 - 2;
    fv[i] = .25 + Math.random() * .45;
  }
  const fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const fc = document.createElement('canvas'); fc.width = fc.height = 32;
  const fx = fc.getContext('2d'), fr = fx.createRadialGradient(16, 16, 0, 16, 16, 16);
  fr.addColorStop(0, 'rgba(255,255,255,1)'); fr.addColorStop(.5, 'rgba(255,255,255,.8)'); fr.addColorStop(1, 'rgba(255,255,255,0)');
  fx.fillStyle = fr; fx.fillRect(0, 0, 32, 32);
  const flakeMat = new THREE.PointsMaterial({ size: .09, map: new THREE.CanvasTexture(fc), transparent: true, depthWrite: false, color: 0xffffff, opacity: .95, fog: false });
  const flakesObj = new THREE.Points(fgeo, flakeMat);
  scene.add(flakesObj);

  /* framing: fit the igloo into the band between the headline and the buttons */
  const target = new THREE.Vector3(0, 1.0, 0);
  let dist = 14, elev = .2;
  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    const portrait = w / h < .85;
    // where the gap between headline and buttons sits, as fractions of hero height
    const h1 = document.querySelector('.hero h1').getBoundingClientRect();
    const foot = document.querySelector('.hero-foot').getBoundingClientRect();
    const st = stage.getBoundingClientRect();
    const top = (h1.bottom - st.top) / h, bot = (foot.top - st.top) / h;
    const band = Math.max(.22, bot - top);
    const cy = top + band * .5;
    const hf = band * (portrait ? .9 : .74);
    const vT = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
    const byH = 3.3 / (2 * vT * hf);
    const byW = 7.2 / (2 * vT * cam.aspect * (portrait ? .98 : .5));
    dist = Math.max(byH, byW);
    elev = portrait ? .17 : .15;
    scene.fog.near = dist - 2; scene.fog.far = dist + 26;
    cam.setViewOffset(w, h, 0, h / 2 - cy * h, w, h);
    cam.updateProjectionMatrix();
    if (still) render();
  };

  /* drag to rotate (horizontal), page still scrolls vertically on touch */
  let yaw = 0, yawV = 0, dragging = false, lastX = 0, autoYaw = .12;
  canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); stage.classList.add('dragging'); });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX;
    yaw += dx * .006; yawV = dx * .006;
    if (still) render();
  });
  const end = () => { dragging = false; stage.classList.remove('dragging'); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  const coreCol = new THREE.Color(), liningCold = new THREE.Color(0x4f6d82), liningWarm = new THREE.Color(0xffb07a);
  function applyHeat(hv) {
    coreCol.copy(coreCold).lerp(coreWarm, Math.min(1, hv * 1.05));
    coreMat.color.copy(coreCol);
    porchLight.intensity = .2 + hv * 6;
    innerLight.intensity = .3 + hv * 12;
    halo.material.opacity = .03 + hv * .55;
    halo.scale.set(1.8 + hv * .9, 1.5 + hv * .8, 1);
    pool.material.opacity = .02 + hv * .55;
    liningMat.emissiveIntensity = hv * 1.4;
    liningMat.color.lerpColors(liningCold, liningWarm, Math.min(1, hv));
  }

  function render() {
    applyHeat(heat);
    world.rotation.y = yaw + autoYaw;
    const t = performance.now() / 1000;
    const sway = still ? 0 : Math.sin(t * .17) * .35;
    const e = elev + (still ? 0 : Math.sin(t * .23) * .015);
    cam.position.set(Math.sin(sway * .3) * dist * .2, target.y + Math.sin(e) * dist, Math.cos(e) * dist);
    cam.lookAt(target);
    renderer.render(scene, cam);
  }

  new ResizeObserver(size).observe(stage); size();

  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);

  let last = performance.now();
  if (still) {
    heatBtn.addEventListener('click', () => { heat = heatTarget; render(); });
    heatBtn.addEventListener('pointerenter', () => { heat = heatTarget; render(); });
    heatBtn.addEventListener('pointerleave', () => { heat = heatTarget; render(); });
    render();
  } else {
    renderer.setAnimationLoop(now => {
      const dt = Math.min((now - last) / 1000, .05); last = now;
      if (!visible) return;
      heat += (heatTarget - heat) * Math.min(1, dt * 3.2);
      if (!dragging) { yaw += yawV; yawV *= .92; } autoYaw = .12 + Math.sin(now / 1000 * .11) * .22;
      const p = fgeo.attributes.position.array, t = now / 1000;
      for (let i = 0; i < flakes; i++) {
        p[i * 3 + 1] -= fv[i] * dt;
        p[i * 3] += Math.sin(t * .6 + i) * dt * .12;
        if (p[i * 3 + 1] < 0) { p[i * 3 + 1] = 12; p[i * 3] = (Math.random() - .5) * 26; }
      }
      fgeo.attributes.position.needsUpdate = true;
      render();
    });
  }
  document.documentElement.classList.add('three-ready');
}
