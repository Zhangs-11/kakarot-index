import { root, reducedMotion, finePointer, isPaused } from './env.js';

const cover = document.querySelector('.cover');
const button = cover.querySelector('.charge');
const jewel = button.querySelector('.jewel');
const stars = jewel.querySelector('.star-layer');
const gloss = jewel.querySelector('.glass-shine');
const reading = button.querySelector('.power-text');
const bar = button.querySelector('.meter b');
const scene = cover.querySelector('.scene-switch');
const pause = cover.querySelector('.motion-switch');
const sound = cover.querySelector('.audio-switch');
const backdrop = cover.querySelector('.landscape');
const back = cover.querySelector('.winds').getContext('2d');
const front = cover.querySelector('.flames').getContext('2d');
const tau = Math.PI * 2;
const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(x, hi));
let width, height, cx, cy, radius;
let px = 0, py = 0, mouseX = 0, mouseY = 0;
let time = 0, lastTime = 0, frame = 0, onScreen = true;
let start = null, energy = 0, blast = 0, intensity = 0, slowUntil = 0;
let night = false, audio, drone, reset;
let intro = !reducedMotion && !location.hash;
const embers = Array.from({ length: 128 }, () => ({
  x: Math.random(), y: Math.random(), size: .38 + Math.random() ** 3 * 2.3,
  speed: .06 + Math.random() * .18, phase: Math.random() * tau
}));
const stones = Array.from({ length: 23 }, (_,n) => {
  const scale = n % 5 === 2 ? .098 : .016 + Math.random() * .045;
  const points = Array.from({length:6}, (_,i) => {
    const angle = tau * (i + .27 * Math.random()) / 6;
    const r = .63 + Math.random() * .48;
    return [r * Math.cos(angle), 1.46 * r * Math.sin(angle)];
  });
  return {points, scale, angle:(n + Math.random() * .65) * tau / 23, distance:1.35 + Math.random() * .95};
});

function sizeStage() {
  const rect = cover.getBoundingClientRect(), bounds = button.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  cx = bounds.left - rect.left + bounds.width / 2;
  cy = bounds.top - rect.top + bounds.height / 2;
  radius = bounds.width / 2;
  const ratio = Math.min(devicePixelRatio, 1.65);
  for (const ctx of [back, front]) {
    ctx.canvas.width = Math.round(width * ratio);
    ctx.canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  cover.style.setProperty('--x', cx + 'px');
  cover.style.setProperty('--y', cy + 'px');
  requestDraw();
}

// 音效在访客打开声音后合成，不播放背景音乐。
function tone(from, to, duration, amplitude, type = 'sine') {
  const oscillator = audio.createOscillator(), gain = audio.createGain();
  const t = audio.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from,t);
  oscillator.frequency.exponentialRampToValueAtTime(to,t+duration);
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.exponentialRampToValueAtTime(amplitude,t+.035);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(t);
  oscillator.stop(t+duration);
  return oscillator;
}
sound.addEventListener('click', () => {
  const enabled = sound.getAttribute('aria-pressed') !== 'true';
  sound.setAttribute('aria-pressed',String(enabled));
  sound.title = enabled ? '关闭音效' : '开启音效';
  if (enabled) {
    audio = new AudioContext();
    tone(740,1480,.44,.055);
    tone(988,1976,.54,.035);
  } else {
    drone = null;
    audio.close();
    audio = null;
  }
});

function switchSky() {
  night = !night;
  cover.dataset.scene = night ? 'night' : 'sunset';
  scene.querySelector('.scene-no').textContent = night ? '02' : '01';
  scene.querySelector('.scene-name').textContent = night ? '星河之夜' : '落日峡谷';
  requestDraw();
}
function measure(now) {
  energy = clamp((now - start) / 1480);
  bar.style.transform = 'scaleX(' + Math.max(.05, energy) + ')';
  reading.textContent = energy === 1 ? '9001 · 松开！' : '战斗力 ' + Math.floor(energy * 9001);
}
function charge() {
  if (start !== null) return;
  clearTimeout(reset);
  start = performance.now();
  cover.classList.remove('burst');
  cover.classList.add('charging');
  if (audio) drone = tone(64,680,2.1,.12,'triangle');
  measure(start);
  requestDraw();
}
function release(cancel = false) {
  if (start === null) return;
  measure(performance.now());
  start = null;
  drone?.stop();
  drone = null;
  cover.classList.remove('charging');
  const full = energy >= 1;
  if (!cancel) {
    if (full) switchSky();
    cover.classList.add('burst');
    reading.textContent = full ? '战斗力 9001' : energy < .13 ? '按住，蓄满换景' : '战斗力 ' + Math.round(energy * 9001);
    if (audio) {
      tone(185,34,full ? 1.4 : .53,.19,'triangle');
      tone(full ? 1640 : 890,265,.55,.048);
    }
    if (!isPaused()) {
      intensity = .4 + energy * .6;
      blast = 1;
      slowUntil = time + .65;
      cover.querySelector('.shock').animate([{opacity:intensity*.9},{opacity:0}],{duration:full?800:350,easing:'ease-out'});
    }
  }
  energy = 0;
  reset = setTimeout(() => {
    cover.classList.remove('burst');
    reading.textContent = '按住四星球蓄力';
    bar.style.transform = '';
  },cancel ? 0 : 1550);
  requestDraw();
}
button.addEventListener('pointerdown', e => {
  if (e.button || !e.isPrimary) return;
  button.setPointerCapture(e.pointerId);
  charge();
});
button.addEventListener('pointerup', e => { if (e.isPrimary) release(); });
button.addEventListener('pointercancel', () => release(true));
button.addEventListener('lostpointercapture', () => release(true));
button.addEventListener('contextmenu', e => e.preventDefault());
button.addEventListener('keydown', e => {
  if ([' ', 'Enter'].includes(e.key)) {
    e.preventDefault();
    if (!e.repeat) charge();
  }
});
button.addEventListener('keyup', e => { if ([' ', 'Enter'].includes(e.key)) release(); });
button.addEventListener('blur', () => release(true));
window.addEventListener('blur', () => release(true));
scene.addEventListener('click', () => {
  switchSky();
  if (audio) tone(440,880,.6,.06);
  if (!isPaused()) {
    intensity = .46;
    blast = 1;
  }
});
function setPaused(paused) {
  root.classList.toggle('motion-paused',paused);
  pause.setAttribute('aria-pressed',String(paused));
  pause.title = paused ? '播放动效' : '暂停动效';
  pause.setAttribute('aria-label',pause.title);
  intro = false;
  blast = 0;
  requestDraw();
}
pause.addEventListener('click', () => setPaused(!isPaused()));
if (reducedMotion) setPaused(true);

cover.addEventListener('pointermove', e => {
  const bounds = cover.getBoundingClientRect();
  mouseX = clamp((e.clientX - bounds.left - cx) / (radius * 1.9), -1, 1);
  mouseY = clamp((e.clientY - bounds.top - cy) / (radius * 1.9), -1, 1);
});
cover.addEventListener('pointerleave', () => {mouseX = mouseY = 0;});

// 同一条倾斜轨道按深度绘在球的前后两侧，光尾沿切线收细。
function ribbon(x, y, a, b, tilt, head, length, weight, color) {
  const cos = Math.cos(tilt), sin = Math.sin(tilt);
  let prevX, prevY;
  for (let i = 0; i <= 84; i++) {
    const u = i / 84, t = head - length + u * length;
    const dx = a * Math.cos(t), dy = b * Math.sin(t);
    const sx = x + dx*cos - dy*sin, sy = y + dx*sin + dy*cos;
    if (i) {
      const ctx = dy > 0 ? front : back;
      ctx.globalAlpha = .84 * Math.sin(Math.PI*u) ** .45;
      ctx.strokeStyle = color;
      ctx.lineWidth = .32 + weight * Math.sin(Math.PI*u) ** .85;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(prevX,prevY);ctx.lineTo(sx,sy);ctx.stroke();
    }
    prevX = sx;
    prevY = sy;
  }
  front.globalAlpha = back.globalAlpha = 1;
}

function drawRocks(x,y,r) {
  for (const stone of stones) {
    const {angle,scale,distance,points} = stone;
    const spin = angle + .08*Math.sin(time + angle) + energy*.86;
    const d = r*(distance - energy * (distance-1.21) + (1-blast)*blast*intensity*6);
    const tx = x + Math.cos(spin)*d*1.22, ty = y + Math.sin(spin)*d*.87 + r*.1*Math.cos(angle*11+time*1.8);
    if (width>740 && tx < width*.48 || width<=740 && ty < cy-radius*1.44) continue;
    const s = Math.max(2,scale*r);
    back.save();
    back.translate(tx,ty);back.rotate(angle + time*.33 + energy*1.7);
    back.beginPath();
    for (const [u,v] of points) back.lineTo(u*s,v*s);
    back.closePath();
    back.fillStyle = '#0d0b0a';back.fill();
    back.lineWidth = 1.25;
    back.strokeStyle = '#100d09';back.stroke();
    back.clip();
    back.fillStyle = night ? '#3558a9' : '#934323';
    back.beginPath();back.moveTo(-s*1.45,-s*1.48);back.lineTo(s*.65,-s);back.lineTo(-s*.28,-s*.15);back.lineTo(-s*.1,s*.85);back.lineTo(-s*1.45,s);back.fill();
    back.strokeStyle=night?'#8ad9ff':'#ffad61';
    back.lineWidth=2;back.beginPath();
    for(const [u,v] of points.slice(2,6)) back.lineTo(u*s,v*s);
    back.stroke();
    back.restore();
  }
}

function lightning(x,y,r,a,hot) {
  const tick = Math.floor(time*13);
  const length = width > 740 ? 1.14 : .85;
  // 沿放射线分段偏折，细小分叉从主电弧的转折点生长。
  front.beginPath();
  let prevX, prevY;
  for (let i=0;i<=13;i++) {
    const u=i/13, dist=r*(.96 + u*length);
    const t=a + .16*Math.sin(u*4+tick*.37) + .062*Math.sin(i*19.31+tick*1.51) + (i%3===0 ? .052 : -.015);
    const sx=x+dist*Math.cos(t), sy=y+dist*Math.sin(t);
    if (i===0) front.moveTo(sx,sy);
    else {
      front.moveTo(prevX,prevY);
      front.lineTo(sx,sy);
      front.shadowBlur=8;front.shadowColor=hot;front.lineWidth=(1-u)*3+1.2;front.strokeStyle=hot;front.stroke();
      front.shadowBlur=0;front.lineWidth=(1-u)*1.8+.36;front.strokeStyle='#fffee4';front.stroke();
      front.beginPath();
      if (i===5 || i===8) {
        const dir=a+(i===5 ? .61 : -.82);
        front.moveTo(sx,sy);
        front.lineTo(sx+r*.21*Math.cos(dir),sy+r*.21*Math.sin(dir));
        front.lineTo(sx+r*.24*Math.cos(dir-.2),sy+r*.24*Math.sin(dir-.2));
        front.lineTo(sx+r*.38*Math.cos(dir),sy+r*.38*Math.sin(dir));
        front.lineWidth=.9;front.stroke();front.beginPath();
      }
    }
    prevX=sx;prevY=sy;
  }
}

function shootingStar() {
  const lap = time % 3.6;
  if (lap>1.4) return;
  const u=lap/1.4;
  const x=width*(.99-.48*u), y=height*(.05+.39*u);
  const streak=back.createLinearGradient(x,y,x+width*.17,y-height*.14);
  streak.addColorStop(0,'#fffbd8');
  streak.addColorStop(.24,night ? '#75dcff' : '#ffac37');
  streak.addColorStop(1,'transparent');
  back.save();back.globalAlpha=Math.sin(u*Math.PI)*.94;back.strokeStyle=streak;
  back.beginPath();back.moveTo(x,y);back.lineTo(x+width*.17,y-height*.14);
  back.lineWidth=1.5;back.shadowBlur=6;back.shadowColor='#ffd984';back.stroke();
  back.fillStyle='#fff';back.beginPath();back.arc(x,y,2,0,tau);back.fill();back.restore();
}

function draw(now) {
  frame = 0;
  if (document.querySelector('dialog[open]')) return;
  const dt = lastTime ? clamp((now-lastTime)/1000,0,.05) : 0;
  lastTime = now;
  const still = isPaused();
  if (!still) time += dt;
  if (start !== null) measure(now);
  if (still && start !== null) {requestDraw();return;}
  const warm = night ? '#77dfff' : '#ffad2e';
  const bright = night ? '#beffff' : '#fff3a2';
  const power = still ? 0 : energy;
  const entrance = intro ? clamp((time-.17)/.96) : 1;
  if (entrance===1) intro = false;
  const introKick = 1-entrance;
  const easing = 1-Math.exp(-dt*5);
  px += (mouseX-px)*easing;py += (mouseY-py)*easing;
  const shift = still ? 0 : clamp(scrollY/height);
  const hover = still ? 0 : button.matches(':hover') && finePointer ? 1 : 0;
  const x = cx + (still ? 0 : radius * (px*.12 + Math.sin(1.26*time)*.046 + power*.02*Math.sin(time*80) + 1.88*introKick**3));
  const y = cy + (still ? 0 : radius * (py*.105 + .095*Math.sin(2.12*time) + power*.022*Math.cos(time*65)-.77*introKick**2 - shift*.23));
  const scale = 1 + hover*.055 + power*.14 + .23*blast**5*intensity - introKick**2*.73;
  const r = radius * scale;
  jewel.style.transform = 'translate3d('+(x-cx)+'px,'+(y-cy)+'px,0) scale('+scale+')';
  stars.style.transform = still ? '' : 'translate('+px*32+'px,'+py*30+'px) rotate('+(-9 + 5*Math.sin(time*.93) + px*14 + 240*introKick**2 + power**2*360)+'deg)';
  gloss.style.transform = still ? '' : 'rotate('+(-px*13+py*7 + 6*Math.sin(time*1.6))+'deg)';
  backdrop.style.transform = still ? '' : 'translate3d('+(-px*12)+'px,'+(-py*7 + shift*height*.18)+'px,0) scale('+(1 + power*.065 + blast**3*.1*intensity)+')';
  for (const ctx of [back,front]) ctx.clearRect(0,0,width,height);
  if (width>740) shootingStar();
  drawRocks(x,y,r);
  const tail = Math.min(1, power*1.55 + introKick);
  const impulse = Math.pow(blast,2)*intensity;
  for (const p of embers) {
    const phase = (p.y + time*p.speed)%1;
    let dx = (p.x-.5)*width*1.12, dy = (.57-phase)*height;
    const angle = p.phase+time*.2;
    const len = radius*(1+4*(1-phase));
    const pull = clamp(tail*1.4);
    let sx = (width*.52+dx + 60*Math.sin(time*.68+p.phase))*(1-pull) + (x+Math.cos(angle)*len)*pull;
    let sy = (height*.53+dy)*(1-pull) + (y+Math.sin(angle)*len)*pull;
    const burst = p.x<.74 && blast>0;
    if (burst) {
      const offset = radius*(.9 + (1-blast)*(3+p.speed*32));
      sx = x+offset*Math.cos(angle);sy = y+offset*Math.sin(angle);
    }
    const alpha = burst ? Math.min(1,blast*3) : Math.sin(phase*Math.PI)*(.7+.28*Math.sin(5*time+p.phase));
    const opacity = width<=740 ? clamp((sy-cy+radius*1.6)/(radius*.6),.12) : clamp((sx/width-.34)*5,.25);
    const layer = p.x>.86 || burst ? front : back;
    layer.globalAlpha = alpha*opacity;
    const streak = p.size*(2+tail*9+(burst ? impulse*42 : 0));
    const direction = burst || tail>.5 ? angle : 2.13+.5*Math.cos(time+p.phase);
    layer.strokeStyle = p.size>1.6 ? bright : warm;layer.lineWidth = p.size;
    layer.beginPath();layer.moveTo(sx,sy);layer.lineTo(sx+Math.cos(direction)*streak,sy+Math.sin(direction)*streak);layer.stroke();
  }
  back.globalAlpha=front.globalAlpha=1;
  const turn = time*1.32+power*5 + introKick*3.8;
  const tilt = -.31+.12*Math.sin(time*1.1)+py*.17;
  ribbon(x,y,2.02*r,.71*r,tilt,turn,2.64,2.7,warm);
  ribbon(x,y,2.12*r,.76*r,tilt,turn-.23,1.72,1.15,bright);
  ribbon(x,y,1.61*r,.84*r,tilt-.16,turn+Math.PI,2.87,1.65,bright);
  if (power>.04 || blast>.62) {
    for (let j=0; j<3;j++) {
      ribbon(x,y,r*(1.7+j*.22),r*.95,.38,turn*2+j*2,2.45,3.4,bright);
      if (power>.36 || blast>.68) lightning(x,y,r,turn*1.9+j*tau/3,warm);
    }
  }
  if (blast>0) {
    front.save();front.translate(x,y);front.rotate(-.29);
    front.globalAlpha=blast**1.6;
    for(const k of [1,.9,.62]) {
      front.strokeStyle=k===1?bright:warm;
      front.lineWidth=k===1 ? 5*blast : 2;
      const w=r*(1.1+(1-blast**2)*intensity*7)*k;
      front.beginPath();front.ellipse(0,0,w,w*(k===.62?.98:.53),0,0,tau);front.stroke();
    }
    front.restore();
    blast=Math.max(0,blast-dt*(time<slowUntil ? 1 : 1.5));
  }
  if (!still && onScreen) requestDraw();
}
function requestDraw() {
  if (!frame) frame=requestAnimationFrame(draw);
}
document.addEventListener('close', requestDraw, true);
new ResizeObserver(sizeStage).observe(cover);
new ResizeObserver(sizeStage).observe(button);
new IntersectionObserver(([entry]) => {
  onScreen=entry.isIntersecting;
  if (onScreen) requestDraw();
  else release(true);
}).observe(cover);
sizeStage();

const picks = document.querySelector('.picks');
if (!reducedMotion && !location.hash) {
  picks.dataset.wait='';
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    delete picks.dataset.wait;
    observer.disconnect();
  },{threshold:.015}).observe(picks.querySelector('.strips'));
}
if (finePointer) {
  for (const panel of picks.querySelectorAll('.panel')) {
    panel.addEventListener('pointermove', e => {
      if (isPaused()) return;
      const rect=panel.getBoundingClientRect();
      const dx=(e.clientX-rect.left)/rect.width-.5, dy=(e.clientY-rect.top)/rect.height-.5;
      panel.style.setProperty('--rx',(-dy*13)+'deg');
      panel.style.setProperty('--ry',(dx*14)+'deg');
      panel.style.setProperty('--px',(-dx*20)+'px');
      panel.style.setProperty('--py',(-dy*18)+'px');
    });
  }
}
