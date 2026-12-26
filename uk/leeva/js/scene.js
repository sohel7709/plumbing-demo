import * as THREE from 'three';
import { RoomEnvironment } from './RoomEnvironment.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

const stage = document.getElementById('stage');
const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) {}

if (renderer) {
  stage.prepend(canvas); stage.classList.add('gl');
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.02).texture;
  scene.environmentIntensity = 0.9;

  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const base = new THREE.Vector3(7.2, 4.8, 19.5);
  cam.position.copy(base);

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(5, 9, 8); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 7, bottom: -3, near: 1, far: 30 });
  key.shadow.radius = 6; key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc49a, 1.2); rim.position.set(-6, 4, -4); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));

  const rig = new THREE.Group(); scene.add(rig);
  const add = (geo, mat, x, y, z, parent = rig) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  // plinth
  add(new THREE.CylinderGeometry(4.2, 4.3, 0.36, 96), new THREE.MeshStandardMaterial({ color: 0xf4f5f5, roughness: .55 }), 0, -0.18, 0);
  add(new THREE.CylinderGeometry(4.32, 4.32, 0.06, 96), new THREE.MeshStandardMaterial({ color: 0xb8693a, roughness: .3, metalness: 1 }), 0, -0.36, 0);
  // wall panel
  const plaster = new THREE.MeshStandardMaterial({ color: 0xe7e2da, roughness: .95 });
  add(new RoundedBoxGeometry(6.4, 5.6, 0.3, 4, .06), plaster, 0, 2.8, -1.4);

  // boiler
  const white = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .22, clearcoat: 1, clearcoatRoughness: .12 });
  const boiler = add(new RoundedBoxGeometry(2.1, 2.9, 1.15, 6, .16), white, -1.35, 3.55, -0.65);
  // display
  const dc = document.createElement('canvas'); dc.width = 512; dc.height = 256;
  const g = dc.getContext('2d');
  const drawDisp = (t) => {
    g.fillStyle = '#0b1418'; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#ff9a52'; g.font = '700 120px Onest, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(`${t}°C`, 256, 120);
    g.fillStyle = '#5a7480'; g.font = '600 34px Onest, Arial, sans-serif'; g.fillText('HEATING ON', 256, 212);
  };
  drawDisp(60);
  const dtex = new THREE.CanvasTexture(dc); dtex.colorSpace = THREE.SRGBColorSpace;
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.65), new THREE.MeshStandardMaterial({ map: dtex, emissive: 0xffffff, emissiveMap: dtex, emissiveIntensity: .9, roughness: .2 }));
  disp.position.set(-1.35, 4.2, -0.06); rig.add(disp);
  // dials
  const dialMat = new THREE.MeshPhysicalMaterial({ color: 0xdfe5e8, roughness: .3, clearcoat: 1 });
  for (const dx of [-0.55, 0.55]) { const d = add(new THREE.CylinderGeometry(.17, .17, .1, 32), dialMat, -1.35 + dx, 3.35, -0.05); d.rotation.x = Math.PI / 2; }
  const btn = add(new RoundedBoxGeometry(.34, .2, .08, 3, .04), new THREE.MeshStandardMaterial({ color: 0xb8693a, roughness: .35 }), -1.35, 3.35, -0.05);

  // copper pipes
  const copper = new THREE.MeshPhysicalMaterial({ color: 0xc8794a, metalness: 1, roughness: .26, clearcoat: .4 });
  const valve = new THREE.MeshStandardMaterial({ color: 0x1d2a30, roughness: .4, metalness: .3 });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const paths = [
    [V(-1.95, 2.1, -0.65), V(-1.95, 1.2, -0.65), V(-1.95, 0.6, -0.9), V(-1.95, 0.0, -1.1)],
    [V(-1.6, 2.1, -0.65), V(-1.6, 1.0, -0.65), V(-1.4, 0.5, -0.85), V(-1.0, 0.25, -1.1), V(0.6, 0.25, -1.1)],
    [V(-1.1, 2.1, -0.65), V(-1.1, 1.45, -0.62), V(-0.6, 1.25, -0.9), V(0.9, 1.25, -1.05), V(1.35, 1.6, -1.0)],
    [V(-0.75, 2.1, -0.65), V(-0.75, 1.7, -0.62), V(-0.3, 1.55, -0.9), V(2.6, 1.55, -1.05), V(2.85, 1.85, -1.0)]
  ];
  const curves = paths.map(p => new THREE.CatmullRomCurve3(p, false, 'catmullrom', 0.2));
  curves.forEach(c => add(new THREE.TubeGeometry(c, 120, 0.075, 16, false), copper, 0, 0, 0));
  paths.forEach(p => { add(new THREE.CylinderGeometry(.12, .12, .22, 20), valve, p[0].x, 2.02, p[0].z); });

  // radiator
  const radMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .35, clearcoat: .8 });
  for (let i = 0; i < 9; i++) add(new RoundedBoxGeometry(.16, 1.5, .32, 3, .06), radMat, 1.3 + i * .19, 2.55, -1.0);
  add(new THREE.CylinderGeometry(.07, .07, 1.9, 16), radMat, 2.05, 3.25, -1.0).rotation.z = Math.PI / 2;
  add(new THREE.CylinderGeometry(.07, .07, 1.9, 16), radMat, 2.05, 1.85, -1.0).rotation.z = Math.PI / 2;
  // thermostat on wall
  add(new RoundedBoxGeometry(.5, .5, .1, 4, .08), white, 2.2, 4.4, -1.2);
  const ring = add(new THREE.TorusGeometry(.15, .025, 12, 40), new THREE.MeshStandardMaterial({ color: 0xff8a3d, emissive: 0xff8a3d, emissiveIntensity: 1.2 }), 2.2, 4.4, -1.13);

  // flow particles
  const hotMat = new THREE.MeshBasicMaterial({ color: 0xffa060 });
  const coldMat = new THREE.MeshBasicMaterial({ color: 0x7fd3ff });
  const dots = [];
  curves.forEach((c, ci) => {
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(.045, 10, 10), ci % 2 ? coldMat : hotMat);
      rig.add(m); dots.push({ m, c, o: i / 7, dir: ci % 2 ? -1 : 1 });
    }
  });

  // shadow catcher under plinth
  const sh = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.ShadowMaterial({ opacity: .2 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -0.4; sh.receiveShadow = true; scene.add(sh);

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let target = 0, cur = 0.35, drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, r: target }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (drag) target = Math.max(-1.1, Math.min(1.1, drag.r + (e.clientX - drag.x) * .007)); });
  canvas.addEventListener('pointerup', () => drag = null);

  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    const k = w / h < 1 ? 1.25 : (w / h < 1.4 ? 1.08 : 1);
    cam.position.copy(base).multiplyScalar(k); cam.lookAt(0.2, 2.35, -0.6); cam.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(stage); size();

  let last = performance.now(), temp = 60, tt = 0;
  const loop = now => {
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (!drag && !still) target = Math.sin(now / 5200) * 0.55;
    cur += (target - cur) * Math.min(1, dt * 3);
    rig.rotation.y = cur;
    if (!still) {
      dots.forEach(d => { const u = ((d.o + d.dir * now / 5200) % 1 + 1) % 1; d.m.position.copy(d.c.getPointAt(u)); });
      ring.material.emissiveIntensity = 0.9 + Math.sin(now / 400) * .4;
      tt += dt; if (tt > 2.2) { tt = 0; temp = temp >= 62 ? 58 : temp + 1; drawDisp(temp); dtex.needsUpdate = true; }
    } else dots.forEach(d => d.m.position.copy(d.c.getPointAt(d.o)));
    renderer.render(scene, cam);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
