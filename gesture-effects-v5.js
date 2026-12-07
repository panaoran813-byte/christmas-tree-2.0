(() => {
  const css = document.createElement('style');
  css.textContent = `
    #christmas-fx { position:fixed; inset:0; width:100%; height:100%; z-index:30; pointer-events:none; display:none; }
    #christmas-fx-label { position:fixed; z-index:31; top:18%; left:50%; transform:translateX(-50%); padding:8px 16px; border:1px solid rgba(238,207,139,.42); border-radius:24px; background:rgba(8,18,25,.68); color:#f4dfac; font:12px/1.2 system-ui,sans-serif; letter-spacing:.12em; opacity:0; transition:opacity .18s; pointer-events:none; backdrop-filter:blur(8px); }
    #christmas-fx-label.show { opacity:1; }
    #christmas-gesture-status { position:fixed; z-index:32; right:14px; bottom:14px; padding:6px 10px; border:1px solid rgba(238,207,139,.28); border-radius:18px; background:rgba(8,18,25,.62); color:rgba(244,223,172,.85); font:10px/1.2 system-ui,sans-serif; letter-spacing:.04em; pointer-events:none; }
    @keyframes christmas-rainbow { from { filter:hue-rotate(0deg) saturate(1.45); } to { filter:hue-rotate(360deg) saturate(1.45); } }
    #root canvas.christmas-rainbow { animation:christmas-rainbow 4s linear infinite; }
  `;
  document.head.appendChild(css);
  const canvas = document.createElement('canvas');
  canvas.id = 'christmas-fx';
  const label = document.createElement('div');
  label.id = 'christmas-fx-label';
  const status = document.createElement('div'); status.id = 'christmas-gesture-status'; status.textContent = '手势识别等待中';
  document.body.append(canvas, label, status);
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
  let theme = -1, lastAction = 0, lastKind = 'none', labelTimer = 0;
  const sparks = [], flakes = [];
  let rushUntil = 0, animationFrame = 0;
  function scheduleDraw() { canvas.style.display='block'; if(!animationFrame) animationFrame=requestAnimationFrame(draw); }
  function announce(text) {
    label.textContent = text; label.classList.add('show');
    clearTimeout(labelTimer); labelTimer = setTimeout(() => label.classList.remove('show'), 1250);
  }
  function setTheme() {
    theme = (theme + 1) % colors.length;
    const target = document.querySelector('#root canvas');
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
      sparks.push({ x, y, vx:Math.cos(a)*speed, vy:Math.sin(a)*speed, life:1, color, size:1+Math.random()*2.2 });
    }
    scheduleDraw();
  }
  function addFlakes() {
    const count = innerWidth < 600 ? 65 : 110;
    for (let i = 0; i < count; i++) flakes.push({ x:Math.random()*width, y:-Math.random()*height, speed:2.5+Math.random()*4.5, r:1+Math.random()*2.7, drift:Math.random()*1.5 });
  }
  function draw() {
    animationFrame = 0;
    ctx.clearRect(0, 0, width, height);
    for (let i=sparks.length-1; i>=0; i--) {
      const p=sparks[i]; p.x+=p.vx; p.y+=p.vy; p.vy+=.035; p.vx*=.992; p.life-=.014;
      if (p.life<=0) { sparks.splice(i,1); continue; }
      ctx.globalAlpha=Math.min(1,p.life*1.5); ctx.fillStyle=p.color; ctx.shadowColor=p.color; ctx.shadowBlur=8;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2); ctx.fill();
    }
    ctx.shadowBlur=0; ctx.globalAlpha=1;
    const fast=performance.now()<rushUntil;
    if (fast && flakes.length===0) addFlakes();
    for (let i=flakes.length-1;i>=0;i--) {
      const f=flakes[i]; f.y += f.speed*(fast?3.4:1); f.x += Math.sin(f.y*.018)*f.drift;
      ctx.globalAlpha=.45+Math.random()*.4; ctx.fillStyle='#f5fbff';
      ctx.beginPath(); ctx.arc(f.x,f.y,f.r*(fast?1.1:1),0,Math.PI*2); ctx.fill();
      if(f.y>height+8) { if(fast){f.y=-8;f.x=Math.random()*width;} else flakes.splice(i,1); }
    }
    ctx.globalAlpha=1;
    if(sparks.length || flakes.length) animationFrame=requestAnimationFrame(draw);
    else { ctx.clearRect(0,0,width,height); canvas.style.display='none'; }
  }
  const extended = (lm, tip, pip) => {
    const tipDist=Math.hypot(lm[tip].x-lm[0].x,lm[tip].y-lm[0].y);
    const pipDist=Math.hypot(lm[pip].x-lm[0].x,lm[pip].y-lm[0].y);
    return tipDist>pipDist*1.08 || lm[tip].y<lm[pip].y-.035;
  };
  function classify(lm) {
    const i=extended(lm,8,6), m=extended(lm,12,10), r=extended(lm,16,14), p=extended(lm,20,18);
    const thumbUp=lm[4].y<lm[3].y-.025 && Math.abs(lm[4].x-lm[2].x)>.04;
    const thumbOut=Math.hypot(lm[4].x-lm[2].x,lm[4].y-lm[2].y)>.13;
    const shaka=thumbOut && p && !i && !m && !r;
    if(thumbUp&&!i&&!m&&!r&&!p) return 'thumb';
    if(i&&m&&!r&&!p) return 'peace';
    if(i&&!m&&!r&&!p) return 'point';
    if((i&&m&&r&&!p)||shaka) return 'three';
    return 'other';
  }
  window.__christmasGesture = (lm) => {
    const kind=classify(lm), now=performance.now();
    const names={peace:'✌️ 剪刀手',thumb:'👍 大拇指',point:'☝️ 指尖粒子',three:'🤙 三指手势',other:'已看到手掌'};
    status.textContent='手势识别中 · '+names[kind];
    if(kind==='point') {
      const x=(1-lm[8].x)*width, y=lm[8].y*height;
      for(let j=0;j<2;j++) sparks.push({x:x+(Math.random()-.5)*12,y:y+(Math.random()-.5)*12,vx:(Math.random()-.5)*.7,vy:.6+Math.random()*1.5,life:.7,color:'#ffe7a5',size:1.3+Math.random()*1.4});
      lastKind=kind; scheduleDraw(); return;
    }
    if(kind!=='other' && kind!==lastKind && now-lastAction>900) {
      lastAction=now;
      if(kind==='peace') setTheme();
      if(kind==='thumb') { burst(width*(.18+Math.random()*.64),height*(.16+Math.random()*.48)); announce('✦ 烟花绽放'); }
      if(kind==='three') { rushUntil=now+5000; flakes.length=0; addFlakes(); scheduleDraw(); announce('❄ 雪花加速'); }
    }
    lastKind=kind;
  };
})();