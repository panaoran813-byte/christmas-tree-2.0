(() => {
  'use strict';
  if (window.__christmasGestureV5) return;
  window.__christmasGestureV5 = true;

  /* ── 样式与界面 ── */
  const css = document.createElement('style');
  css.textContent = `
    #christmas-fx { position:fixed; inset:0; width:100%; height:100%; z-index:30; pointer-events:none; display:none; }
    #christmas-fx-label { position:fixed; z-index:31; top:18%; left:50%; transform:translateX(-50%); padding:8px 16px; border:1px solid rgba(238,207,139,.42); border-radius:24px; background:rgba(8,18,25,.68); color:#f4dfac; font:12px/1.2 system-ui,sans-serif; letter-spacing:.12em; opacity:0; transition:opacity .18s; pointer-events:none; backdrop-filter:blur(8px); white-space:nowrap; }
    #christmas-fx-label.show { opacity:1; }
    #christmas-gesture-status { position:fixed; z-index:32; left:14px; bottom:104px; max-width:min(320px, calc(100vw - 28px)); padding:7px 11px; border:1px solid rgba(238,207,139,.28); border-radius:12px; background:rgba(8,18,25,.68); color:rgba(244,223,172,.92); font:11px/1.35 system-ui,sans-serif; letter-spacing:.02em; pointer-events:none; backdrop-filter:blur(8px); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    #christmas-gesture-help-btn { position:fixed; z-index:33; left:14px; bottom:60px; display:none; padding:6px 12px; border:1px solid rgba(238,207,139,.35); border-radius:999px; background:rgba(8,18,25,.72); color:#f4dfac; font:12px/1.2 system-ui,sans-serif; cursor:pointer; backdrop-filter:blur(8px); }
    #christmas-gesture-help-btn:hover { border-color:rgba(238,207,139,.75); color:#ffe7a5; }
    #christmas-gesture-help { position:fixed; z-index:33; left:14px; bottom:106px; width:min(292px, calc(100vw - 28px)); padding:14px 15px 12px; border:1px solid rgba(238,207,139,.32); border-radius:14px; background:rgba(6,13,24,.92); color:#f4dfac; font:12px/1.5 system-ui,sans-serif; box-shadow:0 12px 40px rgba(0,0,0,.35); backdrop-filter:blur(14px); display:none; pointer-events:auto; }
    #christmas-gesture-help.show { display:block; }
    #christmas-gesture-help .g-title { font-size:13px; letter-spacing:.08em; margin-bottom:8px; color:#ffe7a5; }
    #christmas-gesture-help .g-row { display:flex; justify-content:space-between; gap:12px; padding:3px 0; border-bottom:1px dashed rgba(255,217,138,.12); }
    #christmas-gesture-help .g-row:last-of-type { border-bottom:0; }
    #christmas-gesture-help .g-row b { font-weight:600; white-space:nowrap; color:#fff3d6; }
    #christmas-gesture-help .g-row span { text-align:right; color:rgba(244,223,172,.8); }
    #christmas-gesture-help .g-note { margin-top:8px; font-size:11px; color:rgba(244,223,172,.6); line-height:1.5; }
    @keyframes christmas-rainbow { from { filter:hue-rotate(0deg) saturate(1.45); } to { filter:hue-rotate(360deg) saturate(1.45); } }
    #root canvas.christmas-rainbow { animation:christmas-rainbow 4s linear infinite; }
    @media (max-width: 640px) {
      #christmas-gesture-status { white-space:normal; max-width:min(250px, calc(100vw - 28px)); }
    }
  `;
  document.head.appendChild(css);

  const canvas = document.createElement('canvas');
  canvas.id = 'christmas-fx';
  const label = document.createElement('div');
  label.id = 'christmas-fx-label';
  const status = document.createElement('div');
  status.id = 'christmas-gesture-status';
  status.textContent = '手势控制未开启';
  const helpBtn = document.createElement('button');
  helpBtn.id = 'christmas-gesture-help-btn';
  helpBtn.type = 'button';
  helpBtn.textContent = '手势说明';
  helpBtn.setAttribute('aria-expanded', 'false');
  const help = document.createElement('div');
  help.id = 'christmas-gesture-help';
  help.innerHTML = `
    <div class="g-title">🎄 手势控制指南</div>
    <div class="g-row"><b>🖐 张开手掌</b><span>星光绽放</span></div>
    <div class="g-row"><b>✊ 握拳</b><span>聚拢成树</span></div>
    <div class="g-row"><b>🤏 捏合后松开</b><span>切换下一张照片</span></div>
    <div class="g-row"><b>✌️ 剪刀手</b><span>切换颜色主题</span></div>
    <div class="g-row"><b>👍 大拇指</b><span>烟花绽放</span></div>
    <div class="g-row"><b>☝️ 单指</b><span>指尖星光笔</span></div>
    <div class="g-row"><b>🤙 三指 / 摇滚</b><span>雪花加速</span></div>
    <div class="g-note">让手完整出现在画面中，手势保持约 0.3 秒更稳；光线充足、手离镜头 40–70cm 效果更好。</div>
  `;
  document.body.append(canvas, label, status, helpBtn, help);

  const ctx = canvas.getContext('2d');
  let dpr = 1, width = 0, height = 0;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    width = innerWidth; height = innerHeight;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize(); addEventListener('resize', resize);

  const colors = ['gold', 'red', 'blue', 'rainbow'];
  const colorNames = ['金色主题', '红色主题', '蓝色主题', '彩虹主题'];
  const filters = ['hue-rotate(2deg) saturate(1.12) brightness(1.05)', 'hue-rotate(315deg) saturate(1.4)', 'hue-rotate(165deg) saturate(1.35)', ''];
  let theme = -1, labelTimer = 0;
  const sparks = [], flakes = [];
  let rushUntil = 0, animationFrame = 0;

  function scheduleDraw() {
    canvas.style.display = 'block';
    if (!animationFrame) animationFrame = requestAnimationFrame(draw);
  }

  function announce(text, duration) {
    label.textContent = text;
    label.classList.add('show');
    clearTimeout(labelTimer);
    labelTimer = setTimeout(() => label.classList.remove('show'), duration || 1500);
  }

  function setTheme() {
    theme = (theme + 1) % colors.length;
    const target = Array.from(document.querySelectorAll('#root canvas'))
      .sort((a, b) => (b.clientWidth * b.clientHeight) - (a.clientWidth * a.clientHeight))[0];
    if (target) {
      target.classList.remove('christmas-rainbow');
      target.style.filter = filters[theme];
      if (colors[theme] === 'rainbow') target.classList.add('christmas-rainbow');
    }
    announce('✦ ' + colorNames[theme]);
  }

  function burst(x, y) {
    const palette = ['#ffe7a5', '#ff6474', '#88d9ff', '#d8a7ff', '#fff5e7'];
    const color = palette[Math.floor(Math.random() * palette.length)];
    const n = 75 + Math.floor(Math.random() * 45);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, speed = 1.1 + Math.random() * 4.3;
      sparks.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1, color, size: 1 + Math.random() * 2.2 });
    }
    scheduleDraw();
  }

  function addFlakes() {
    const count = innerWidth < 600 ? 65 : 110;
    for (let i = 0; i < count; i++) flakes.push({ x: Math.random() * width, y: -Math.random() * height, speed: 2.5 + Math.random() * 4.5, r: 1 + Math.random() * 2.7, drift: Math.random() * 1.5 });
  }

  function startRush() {
    rushUntil = performance.now() + 5000;
    flakes.length = 0;
    addFlakes();
    scheduleDraw();
    announce('❄ 雪花加速');
  }

  function draw() {
    animationFrame = 0;
    ctx.clearRect(0, 0, width, height);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx; p.y += p.vy; p.vy += .035; p.vx *= .992; p.life -= .014;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, p.life * 1.5);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    const fast = performance.now() < rushUntil;
    if (fast && flakes.length === 0) addFlakes();
    for (let i = flakes.length - 1; i >= 0; i--) {
      const f = flakes[i];
      f.y += f.speed * (fast ? 3.4 : 1);
      f.x += Math.sin(f.y * .018) * f.drift;
      ctx.globalAlpha = .45 + Math.random() * .4;
      ctx.fillStyle = '#f5fbff';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (fast ? 1.1 : 1), 0, Math.PI * 2); ctx.fill();
      if (f.y > height + 8) {
        if (fast) { f.y = -8; f.x = Math.random() * width; }
        else flakes.splice(i, 1);
      }
    }
    ctx.globalAlpha = 1;
    if (sparks.length || flakes.length) animationFrame = requestAnimationFrame(draw);
    else { ctx.clearRect(0, 0, width, height); canvas.style.display = 'none'; }
  }

  /* ── 手势引擎 ── */
  const CONF = {
    stableMs: 140,
    extraMs: 240,
    minFrames: 2,
    lostMs: 430,
    pinchOn: 0.35,
    pinchOff: 0.55,
    tooSmall: 0.018
  };
  const EXTRA_COOLDOWN = { peace: 1000, thumb: 1200, three: 1800 };
  const POSE_INFO = {
    open: ['🖐 张开手掌', '星光绽放'],
    fist: ['✊ 握拳', '聚拢成树'],
    pinch: ['🤏 捏合', '松开切换下一张照片'],
    peace: ['✌️ 剪刀手', '切换颜色主题'],
    thumb: ['👍 大拇指', '烟花绽放'],
    point: ['☝️ 单指', '指尖星光笔'],
    three: ['🤙 三指 / 摇滚', '雪花加速'],
    other: ['🖐 已检测到手', '调整一下姿势']
  };
  const state = {
    lastSeen: 0,
    present: false,
    candidate: 'other',
    candidateSince: 0,
    candidateFrames: 0,
    stablePose: 'other',
    stableSince: 0,
    firedPose: null,
    pinchRatio: null,
    pinchLatch: false,
    indexX: 0.5,
    indexY: 0.5,
    hasIndex: false,
    lastFired: Object.create(null),
    tooSmall: false
  };
  let rawPose = 'other';
  let lastStatusText = '';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function vdist(a, b) {
    const dz = (a.z || 0) - (b.z || 0);
    return Math.hypot(a.x - b.x, a.y - b.y, dz);
  }
  function angleAt(a, b, c) {
    const v1x = a.x - b.x, v1y = a.y - b.y, v1z = (a.z || 0) - (b.z || 0);
    const v2x = c.x - b.x, v2y = c.y - b.y, v2z = (c.z || 0) - (b.z || 0);
    const m1 = Math.hypot(v1x, v1y, v1z), m2 = Math.hypot(v2x, v2y, v2z);
    if (!m1 || !m2) return 180;
    const cos = clamp((v1x * v2x + v1y * v2y + v1z * v2z) / (m1 * m2), -1, 1);
    return Math.acos(cos) * 180 / Math.PI;
  }
  function palmOf(pts) {
    const w = pts[0];
    return (vdist(w, pts[5]) + vdist(w, pts[9]) + vdist(w, pts[13]) + vdist(w, pts[17])) / 4;
  }
  function fingerInfo(pts, mcp, pip, tip) {
    const angle = angleAt(pts[mcp], pts[pip], pts[tip]);
    const radial = vdist(pts[0], pts[tip]) / (vdist(pts[0], pts[pip]) || 1e-6);
    return {
      angle,
      radial,
      extended: angle > 145 && radial > 1.08,
      curled: angle < 110 || radial < 1.02
    };
  }

  function analyze(lm, world, videoW, videoH) {
    const aspect = videoW > 0 && videoH > 0 ? videoW / videoH : 4 / 3;
    const p2 = lm.map(p => ({ x: p.x * aspect, y: p.y, z: 0 }));
    const useWorld = !!(world && world.length >= 21);
    let pts = useWorld ? world.map(p => ({ x: p.x, y: p.y, z: p.z || 0 })) : p2;
    let palm = palmOf(pts);
    if (useWorld && !(palm > 1e-5)) {
      pts = p2;
      palm = palmOf(pts);
    }
    const palm2 = palmOf(p2);
    if (!(palm > 1e-5) || palm2 < CONF.tooSmall) {
      state.pinchRatio = null;
      state.pinchLatch = false;
      return { pose: 'other', tooSmall: true, pinchRatio: 1 };
    }

    const index = fingerInfo(pts, 5, 6, 8);
    const middle = fingerInfo(pts, 9, 10, 12);
    const ring = fingerInfo(pts, 13, 14, 16);
    const pinky = fingerInfo(pts, 17, 18, 20);

    const thumbIP = angleAt(pts[2], pts[3], pts[4]);
    const thumbMCP = angleAt(pts[1], pts[2], pts[3]);
    const thumbSpan = vdist(pts[1], pts[4]) / palm;
    const thumbRadial = vdist(pts[0], pts[4]) / palm;
    const thumbExtended = thumbSpan > 0.5 && (thumbIP > 115 || thumbMCP > 130) && thumbRadial > 1.08;

    const pinchRaw = vdist(pts[4], pts[8]) / palm;
    state.pinchRatio = state.pinchRatio == null ? pinchRaw : state.pinchRatio + (pinchRaw - state.pinchRatio) * 0.55;
    const pinchRatio = state.pinchRatio;
    const pinchGeometry = index.angle > 92 || index.radial > 1.03;
    const pinchAllowed = thumbSpan > 0.45 && thumbRadial > 1.02 && pinchGeometry;
    if (pinchAllowed && pinchRatio < CONF.pinchOn) state.pinchLatch = true;
    else if (!pinchAllowed || pinchRatio > CONF.pinchOff) state.pinchLatch = false;

    const tdx = p2[4].x - p2[2].x, tdy = p2[4].y - p2[2].y;
    const tlen = Math.hypot(tdx, tdy);
    const thumbUp = thumbExtended && tlen > palm2 * 0.3 && tdy / tlen < -0.45;

    let pose = 'other';
    if (state.pinchLatch) pose = 'pinch';
    else if (index.extended && middle.extended && ring.extended && (pinky.extended || !pinky.curled)) pose = 'open';
    else if (thumbUp && !index.extended && !middle.extended && !ring.extended) pose = 'thumb';
    else if (index.extended && middle.extended && ring.extended && pinky.curled) pose = 'three';
    else if (thumbExtended && pinky.extended && !index.extended && !middle.extended && !ring.extended) pose = 'three';
    else if (index.extended && middle.extended && !ring.extended && !pinky.extended) pose = 'peace';
    else if (index.extended && !middle.extended && !ring.extended && !pinky.extended) pose = 'point';
    else if (index.curled && middle.curled && ring.curled && pinky.curled) pose = 'fist';

    return { pose, tooSmall: false, pinchRatio };
  }

  function updateStable(raw, now) {
    if (raw === state.stablePose) {
      state.candidate = raw;
      state.candidateSince = now;
      state.candidateFrames = 0;
      return;
    }
    if (raw === state.candidate) state.candidateFrames += 1;
    else {
      state.candidate = raw;
      state.candidateSince = now;
      state.candidateFrames = 1;
    }
    if (state.candidateFrames >= CONF.minFrames && now - state.candidateSince >= CONF.stableMs) {
      state.stablePose = raw;
      state.stableSince = state.candidateSince;
      state.firedPose = null;
    }
  }

  function emitPoint() {
    const x = clamp((1 - state.indexX) * width, 8, width - 8);
    const y = clamp(state.indexY * height, 8, height - 8);
    for (let i = 0; i < 2; i++) {
      sparks.push({
        x: x + (Math.random() - .5) * 12,
        y: y + (Math.random() - .5) * 12,
        vx: (Math.random() - .5) * .7,
        vy: .6 + Math.random() * 1.5,
        life: .7,
        color: '#ffe7a5',
        size: 1.3 + Math.random() * 1.4
      });
    }
    scheduleDraw();
  }

  function maybeTriggerExtra(now) {
    const pose = state.stablePose;
    const cooldown = EXTRA_COOLDOWN[pose];
    if (!cooldown || rawPose !== pose || state.firedPose === pose) return;
    if (now - state.stableSince < CONF.extraMs) return;
    state.firedPose = pose;
    const last = state.lastFired[pose] || 0;
    if (now - last < cooldown) return;
    state.lastFired[pose] = now;
    if (pose === 'peace') setTheme();
    else if (pose === 'thumb') {
      burst(width * (.18 + Math.random() * .64), height * (.16 + Math.random() * .48));
      announce('✦ 烟花绽放');
    } else if (pose === 'three') startRush();
  }

  function coreGesture() {
    return state.stablePose === 'pinch' ? 'PINCH' : state.stablePose === 'open' ? 'OPEN' : 'HOVER';
  }

  function setStatus(text) {
    if (text === lastStatusText) return;
    lastStatusText = text;
    status.textContent = text;
  }

  function updateStatus() {
    if (state.tooSmall) {
      setStatus('🙌 手离镜头有点远 · 靠近一点');
      return;
    }
    const info = POSE_INFO[state.stablePose] || POSE_INFO.other;
    setStatus(info[0] + ' · ' + info[1]);
  }

  function resetTracking() {
    state.candidate = 'other';
    state.candidateSince = 0;
    state.candidateFrames = 0;
    state.stablePose = 'other';
    state.stableSince = 0;
    state.firedPose = null;
    state.pinchRatio = null;
    state.pinchLatch = false;
    state.hasIndex = false;
    state.tooSmall = false;
    rawPose = 'other';
  }

  function updateDiag(c) {
    const d = window.__gestureDiag;
    if (!d) return;
    d.gesture = state.stablePose;
    d.rawGesture = rawPose;
    d.present = state.present;
    d.pinchRatio = c && c.pinchRatio;
    d.engine = 'v5';
  }

  window.__christmasGesture = (lm, videoW, videoH, world) => {
    if (!lm || lm.length < 21) return;
    const now = performance.now();
    state.lastSeen = now;
    state.present = true;
    const result = analyze(lm, world, videoW, videoH);
    rawPose = result.tooSmall ? 'other' : result.pose;
    state.tooSmall = !!result.tooSmall;

    const tx = lm[8].x, ty = lm[8].y;
    if (!state.hasIndex) {
      state.indexX = tx;
      state.indexY = ty;
      state.hasIndex = true;
    } else {
      state.indexX += (tx - state.indexX) * 0.45;
      state.indexY += (ty - state.indexY) * 0.45;
    }

    updateStable(rawPose, now);
    if (state.stablePose === 'point' && rawPose === 'point') emitPoint();
    maybeTriggerExtra(now);
    updateStatus();
    updateDiag(result);
  };

  window.__christmasGestureState = () => ({
    gesture: coreGesture(),
    x: state.indexX,
    y: state.indexY,
    isPresent: state.present,
    pose: state.stablePose,
    rawPose
  });

  window.__christmasGestureAbsent = () => {
    const now = performance.now();
    if (state.present && now - state.lastSeen <= CONF.lostMs) {
      return { isPresent: true, x: state.indexX, y: state.indexY, gesture: coreGesture() };
    }
    if (state.present) {
      state.present = false;
      resetTracking();
      setStatus('请把手放进画面');
    }
    return { isPresent: false };
  };

  window.__christmasGestureReset = () => {
    state.present = false;
    resetTracking();
    setStatus('请把手放进画面');
  };

  /* ── 手势说明 / 摄像头状态 ── */
  let helpAutoShown = false;
  let helpTimer = 0;
  function showHelp(auto) {
    help.classList.add('show');
    helpBtn.setAttribute('aria-expanded', 'true');
    clearTimeout(helpTimer);
    if (auto) helpTimer = setTimeout(hideHelp, 6500);
  }
  function hideHelp() {
    clearTimeout(helpTimer);
    help.classList.remove('show');
    helpBtn.setAttribute('aria-expanded', 'false');
  }
  helpBtn.addEventListener('click', () => {
    if (help.classList.contains('show')) hideHelp();
    else showHelp(false);
  });

  function syncCameraUi() {
    const video = document.querySelector('video');
    const ready = !!(video && video.readyState >= 2 && video.videoWidth > 0);
    helpBtn.style.display = ready ? '' : 'none';
    if (!ready) {
      hideHelp();
      if (state.present) {
        state.present = false;
        resetTracking();
      }
      setStatus('手势控制未开启');
      return;
    }
    if (!helpAutoShown) {
      helpAutoShown = true;
      showHelp(true);
    }
    if (!state.present) setStatus('请把手放进画面');
  }
  setInterval(syncCameraUi, 900);
  syncCameraUi();
})();
