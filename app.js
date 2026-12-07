import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const sceneRoot = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x07151a, 0.021);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .1, 100);
camera.position.set(0, 1, 20);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
renderer.domElement.className = 'webgl';
sceneRoot.append(renderer.domElement);
scene.add(new THREE.AmbientLight(0x9ec7bd, 1.6));
const key = new THREE.PointLight(0xffd994, 95, 35); key.position.set(5, 7, 8); scene.add(key);
const rim = new THREE.PointLight(0x4f9e91, 90, 28); rim.position.set(7, 0, -5); scene.add(rim);

const tree = new THREE.Group(); tree.position.set(4.15, -3.15, 0); scene.add(tree);
const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.2, .28, 1.35, 12), new THREE.MeshStandardMaterial({ color: 0x71452d, roughness: .8 }));
trunk.position.y = .65; tree.add(trunk);
const foliage = [];
for (let i = 0; i < 5; i++) {
  const radius = 2.15 - i * .31, height = 2.9 - i * .17;
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 11, 5), new THREE.MeshStandardMaterial({ color: 0x14533e, roughness: .72, metalness: .1 }));
  mesh.position.y = i * .88 + 1.15; mesh.rotation.y = i * .4; tree.add(mesh); foliage.push(mesh);
}
const star = new THREE.Mesh(new THREE.OctahedronGeometry(.36, 1), new THREE.MeshStandardMaterial({ color: 0xf6d78e, emissive: 0xc38731, emissiveIntensity: 1.3, metalness: .65, roughness: .25 }));
star.position.set(0, 5.35, 0); tree.add(star);
const themes = [
  { name: '金色主题', leaves: 0x49613b, ornaments: [0xffd27e, 0xf3e3bb, 0xcc7e43] },
  { name: '红色主题', leaves: 0x31533d, ornaments: [0xc7463e, 0xf4d481, 0x9f252e] },
  { name: '蓝色主题', leaves: 0x28555a, ornaments: [0x72c5d4, 0xc4edff, 0x8294f2] },
  { name: '彩虹主题', leaves: 0x315d47, ornaments: [0xff655e, 0xffce62, 0x59c8ad, 0x9286ff, 0xff80bc] },
];
let themeIndex = 0;
const bulbs = [];
for (let i = 0; i < 88; i++) {
  const y = .55 + Math.random() * 4.35, maxR = 2.12 * (1 - y / 6.15), a = Math.random() * Math.PI * 2;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.055 + Math.random() * .035, 9, 8), new THREE.MeshStandardMaterial({ color: 0xffd27e, emissive: 0xffad47, emissiveIntensity: 1.8, roughness: .26 }));
  bulb.position.set(Math.cos(a) * maxR, y, Math.sin(a) * maxR); tree.add(bulb); bulbs.push(bulb);
}
const ornamentGeo = new THREE.SphereGeometry(.105, 12, 10);
for (let i = 0; i < 28; i++) {
  const y = .7 + Math.random() * 4.1, r = 2.15 * (1 - y / 6.1) * .96, a = Math.random() * Math.PI * 2;
  const m = new THREE.Mesh(ornamentGeo, new THREE.MeshStandardMaterial({ color: themes[0].ornaments[i % 3], metalness: .6, roughness: .23, emissive: themes[0].ornaments[i % 3], emissiveIntensity: .18 }));
  m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); tree.add(m); bulbs.push(m);
}
const baseRing = new THREE.Mesh(new THREE.TorusGeometry(2.25, .018, 6, 100), new THREE.MeshBasicMaterial({ color: 0xc8ab63, transparent: true, opacity: .48 }));
baseRing.rotation.x = Math.PI / 2; baseRing.position.y = -.01; tree.add(baseRing);

const snowCount = 1500, snowPositions = new Float32Array(snowCount * 3), snowSpeeds = new Float32Array(snowCount);
for (let i = 0; i < snowCount; i++) { snowPositions[i * 3] = (Math.random() - .5) * 27; snowPositions[i * 3 + 1] = Math.random() * 19 - 8; snowPositions[i * 3 + 2] = (Math.random() - .5) * 13; snowSpeeds[i] = .35 + Math.random() * .85; }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xf6f4eb, size: .055, transparent: true, opacity: .76, depthWrite: false })); scene.add(snow);
let snowRushUntil = 0;
const starPositions = new Float32Array(260 * 3);
for (let i = 0; i < 260; i++) { starPositions[i * 3] = (Math.random() - .5) * 28; starPositions[i * 3 + 1] = (Math.random() - .5) * 18; starPositions[i * 3 + 2] = -4 - Math.random() * 8; }
const starField = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xe5d5a4, size: .025, transparent: true, opacity: .55 }));
starField.geometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3)); scene.add(starField);

const fireworks = [];
function firework(x = (Math.random() - .5) * 10 + 4, y = Math.random() * 5 + 1) {
  const count = 150, positions = new Float32Array(count * 3), velocities = [];
  const color = new THREE.Color().setHSL(Math.random(), .82, .68);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = x; positions[i * 3 + 1] = y; positions[i * 3 + 2] = (Math.random() - .5) * .2;
    const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, speed = 1.1 + Math.random() * 3.4, q = Math.sqrt(1 - u * u);
    velocities.push(new THREE.Vector3(Math.cos(a) * q, u, Math.sin(a) * q).multiplyScalar(speed));
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: .075, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(points); fireworks.push({ points, velocities, age: 0 });
}
let stream = null, streamAt = 0;
function emitStream(nx, ny) {
  const point = new THREE.Vector3((.5 - nx) * 15 + 2.3, (0.5 - ny) * 10, 4.2);
  if (!stream) {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(850 * 3), 3));
    stream = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffe3a0, size: .08, transparent: true, opacity: .86, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(stream);
  }
  const now = performance.now(), pos = stream.geometry.attributes.position.array;
  if (now - streamAt > 20) { for (let i = 849; i > 0; i--) { pos[i * 3] = pos[(i - 1) * 3]; pos[i * 3 + 1] = pos[(i - 1) * 3 + 1]; pos[i * 3 + 2] = pos[(i - 1) * 3 + 2]; } pos[0] = point.x; pos[1] = point.y; pos[2] = point.z; streamAt = now; }
  stream.geometry.attributes.position.needsUpdate = true;
}
function setTheme() {
  themeIndex = (themeIndex + 1) % themes.length; const theme = themes[themeIndex];
  foliage.forEach(m => { m.material.color.setHex(theme.leaves); m.material.emissive.setHex(theme.leaves); m.material.emissiveIntensity = .15; });
  bulbs.forEach((m, i) => { const c = theme.ornaments[i % theme.ornaments.length]; m.material.color.setHex(c); m.material.emissive.setHex(c); });
  star.material.emissive.setHex(theme.ornaments[1 % theme.ornaments.length]); showToast(`✦ ${theme.name}`);
}

let drag = false, px = 0, py = 0, rotY = 0, rotX = 0;
renderer.domElement.addEventListener('pointerdown', e => { drag = true; px = e.clientX; py = e.clientY; renderer.domElement.setPointerCapture(e.pointerId); });
renderer.domElement.addEventListener('pointermove', e => { if (drag) { rotY += (e.clientX - px) * .006; rotX = THREE.MathUtils.clamp(rotX + (e.clientY - py) * .003, -.25, .25); px = e.clientX; py = e.clientY; } });
renderer.domElement.addEventListener('pointerup', () => { if (drag) { drag = false; } });
renderer.domElement.addEventListener('dblclick', e => firework((e.clientX / innerWidth - .5) * 15, (1 - e.clientY / innerHeight) * 10 - 2));
renderer.domElement.addEventListener('wheel', e => { camera.position.z = THREE.MathUtils.clamp(camera.position.z + e.deltaY * .008, 13, 27); }, { passive: true });

const toast = document.querySelector('#toast'); let toastTimer;
function showToast(message) { toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 1900); }
const badge = document.querySelector('#gestureBadge'); let badgeTimer;
function showBadge(message) { badge.textContent = message; badge.classList.add('show'); clearTimeout(badgeTimer); badgeTimer = setTimeout(() => badge.classList.remove('show'), 1600); }
let previousGesture = 'none', lastTrigger = 0;
function fingerExtended(lm, tip, pip) { return Math.hypot(lm[tip].x - lm[0].x, lm[tip].y - lm[0].y) > Math.hypot(lm[pip].x - lm[0].x, lm[pip].y - lm[0].y) * 1.18; }
function classify(lm) {
  const index = fingerExtended(lm, 8, 6), middle = fingerExtended(lm, 12, 10), ring = fingerExtended(lm, 16, 14), pinky = fingerExtended(lm, 20, 18);
  const thumb = lm[4].y < lm[3].y - .035 && Math.abs(lm[4].x - lm[2].x) > .055;
  if (thumb && !index && !middle && !ring && !pinky) return 'thumb';
  if (index && middle && !ring && !pinky) return 'peace';
  if (index && !middle && !ring && !pinky) return 'point';
  if (index && middle && ring && !pinky) return 'three';
  return 'other';
}
function handleGesture(kind, lm) {
  const now = performance.now();
  if (kind === 'point') { emitStream(lm[8].x, lm[8].y); showBadge('✧ 指尖星光'); return; }
  if (kind === 'other') { previousGesture = kind; return; }
  if (kind !== previousGesture && now - lastTrigger > 1050) {
    lastTrigger = now;
    if (kind === 'peace') { setTheme(); showBadge('✌ 主题已切换'); }
    if (kind === 'thumb') { firework(); showToast('✦ 烟花为你绽放'); showBadge('✦ 烟花'); }
    if (kind === 'three') { snowRushUntil = now + 5500; snow.material.size = .11; showToast('❄ 雪花加速中'); showBadge('❄ 雪花加速'); }
  }
  previousGesture = kind;
}

const video = document.querySelector('#video'), preview = document.querySelector('#cameraPreview'); let cameraStream = null, handModel = null, handLoop = 0;
const cameraBtn = document.querySelector('#cameraBtn'), cameraText = document.querySelector('#cameraText'), cameraDot = document.querySelector('#cameraDot');
async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) { showToast('当前浏览器无法使用摄像头'); return; }
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
    video.srcObject = cameraStream; await video.play(); preview.classList.remove('hidden');
    if (!window.Hands) throw new Error('手势识别模块未能加载');
    handModel = new window.Hands({ locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}` });
    handModel.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: .65, minTrackingConfidence: .58 });
    handModel.onResults(results => {
      const canvas = document.querySelector('#overlay'), ctx = canvas.getContext('2d');
      canvas.width = video.videoWidth; canvas.height = video.videoHeight; ctx.clearRect(0, 0, canvas.width, canvas.height);
      const lm = results.multiHandLandmarks?.[0];
      if (lm) {
        window.drawConnectors?.(ctx, lm, window.HAND_CONNECTIONS, { color: '#e5ce8e', lineWidth: 2 });
        window.drawLandmarks?.(ctx, lm, { color: '#fff2c4', lineWidth: 1, radius: 2 });
        handleGesture(classify(lm), lm);
      } else previousGesture = 'none';
    });
    let busy = false;
    handLoop = window.setInterval(async () => { if (!busy && video.readyState >= 2) { busy = true; try { await handModel.send({ image: video }); } catch (err) { console.warn('Gesture frame skipped', err); } finally { busy = false; } } }, 100);
    cameraText.textContent = '手势识别已开启'; cameraDot.classList.add('ready'); cameraBtn.innerHTML = '<span>◉</span> 关闭手势互动'; showToast('摄像头已开启，试试 ✌️ 👍 ☝️ 🤟');
  } catch (error) { console.error(error); showToast(error?.message || '摄像头启动失败，请检查权限'); stopCamera(); }
}
function stopCamera() {
  clearInterval(handLoop); handLoop = 0;
  if (handModel) { handModel.close(); handModel = null; }
  cameraStream?.getTracks().forEach(track => track.stop()); cameraStream = null;
  video.srcObject = null; preview.classList.add('hidden'); cameraText.textContent = '摄像头未连接'; cameraDot.classList.remove('ready'); cameraBtn.innerHTML = '<span>◉</span> 开始手势互动'; previousGesture = 'none';
}
cameraBtn.addEventListener('click', () => cameraStream ? stopCamera() : startCamera());
document.querySelector('#closeCamera').addEventListener('click', stopCamera);
document.querySelector('#replayBtn').addEventListener('click', () => { themeIndex = -1; setTheme(); firework(4, 4); snowRushUntil = performance.now() + 2600; });
document.querySelector('#soundBtn').addEventListener('click', e => { e.currentTarget.textContent = e.currentTarget.textContent === '♫' ? '♪' : '♫'; showToast('把喜欢的圣诞音乐留给这一刻'); });

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate); const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, now = performance.now();
  if (!drag) rotY += dt * .035;
  tree.rotation.y = rotY; tree.rotation.x = rotX; star.rotation.y += dt * .55; star.rotation.z = Math.sin(t) * .12;
  bulbs.forEach((b, i) => { if (i < 88) b.material.emissiveIntensity = 1.1 + (Math.sin(t * (1.1 + i % 5 * .14) + i) + 1) * .75; });
  const p = snow.geometry.attributes.position.array, fast = now < snowRushUntil;
  if (!fast && snow.material.size !== .055) snow.material.size = .055;
  for (let i = 0; i < snowCount; i++) { const k = i * 3; p[k + 1] -= snowSpeeds[i] * dt * (fast ? 8 : 1); p[k] += Math.sin(t + i) * dt * (fast ? .42 : .07); if (p[k + 1] < -9) { p[k + 1] = 10; p[k] = (Math.random() - .5) * 27; } }
  snow.geometry.attributes.position.needsUpdate = true;
  for (let i = fireworks.length - 1; i >= 0; i--) { const f = fireworks[i]; f.age += dt; const a = f.points.geometry.attributes.position.array; for (let j = 0; j < f.velocities.length; j++) { const k = j * 3, v = f.velocities[j]; a[k] += v.x * dt; a[k + 1] += v.y * dt; a[k + 2] += v.z * dt; v.y -= dt * 1.25; } f.points.geometry.attributes.position.needsUpdate = true; f.points.material.opacity = Math.max(0, 1 - f.age / 1.65); if (f.age > 1.7) { scene.remove(f.points); f.points.geometry.dispose(); f.points.material.dispose(); fireworks.splice(i, 1); } }
  if (stream) { stream.material.opacity = Math.max(.2, .65 + Math.sin(t * 8) * .2); }
  renderer.render(scene, camera);
}
animate();
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); });
addEventListener('beforeunload', stopCamera);
