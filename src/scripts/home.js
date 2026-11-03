import { root, reducedMotion, finePointer, isPaused, currentTheme } from './env.js';
import { energy, startEnergyField, playIgnition } from './ignition.js';

playIgnition(startEnergyField(document.querySelector('.hero')));

// 暂停动效
const motionButton = document.querySelector('.motion-toggle');
motionButton.addEventListener('click', () => {
  const paused = root.classList.toggle('motion-paused');
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.textContent = paused ? '播放动效' : '暂停动效';
});

// 标题第一行拆成单字，逐字出现
const firstLine = document.querySelector('.split .line');
const chars = [...firstLine.textContent];
firstLine.textContent = '';
chars.forEach((ch, i) => {
  const span = document.createElement('span');
  span.className = 'char';
  span.style.setProperty('--i', i);
  span.textContent = ch;
  firstLine.append(span);
});

// 数字从 0 滚动到目标值
function countUp(el, target) {
  if (reducedMotion) { el.textContent = target; return; }
  const start = performance.now();
  const duration = 1400;
  const tick = now => {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 4)));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// 终端命令打字效果，GitHub 区块进入视口时开始
const typed = document.querySelector('.typed');
const githubSection = document.querySelector('.github-live');
let githubSeen = false;
let pendingRepoCount = null;
new IntersectionObserver((entries, observer) => {
  if (!entries[0].isIntersecting) return;
  observer.disconnect();
  githubSeen = true;
  const text = typed.dataset.text;
  if (reducedMotion) typed.textContent = text;
  else [...text].forEach((ch, i) => setTimeout(() => { typed.textContent += ch; }, 300 + i * 32));
  document.querySelectorAll('.stats [data-count]').forEach(el => {
    if (el.dataset.count) countUp(el, Number(el.dataset.count));
  });
  if (pendingRepoCount !== null) countUp(document.querySelector('#stat-repos'), pendingRepoCount);
}, { threshold: 0.3 }).observe(githubSection);

// GitHub 公开项目
const languageColors = { Python: '#3572A5', TypeScript: '#3178c6', JavaScript: '#f1e05a', Go: '#00ADD8', Rust: '#dea584', Shell: '#89e051', HTML: '#e34c26', Vue: '#41b883', Java: '#b07219', Swift: '#F05138', CSS: '#563d7c' };
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

fetch('https://api.github.com/users/Zhangs-11/repos?per_page=100&sort=updated').then(r => r.json()).then(repos => {
  const list = document.querySelector('#repo-list');
  const featured = repos.filter(repo => !repo.fork).sort((a, b) => (b.stargazers_count - a.stargazers_count) || (new Date(b.updated_at) - new Date(a.updated_at))).slice(0, 4);
  document.querySelector('#repo-count').textContent = `Repositories / ${repos.length}`;
  if (githubSeen) countUp(document.querySelector('#stat-repos'), repos.length);
  else pendingRepoCount = repos.length;
  list.innerHTML = featured.map((repo, i) => `<a class="repo-row" style="--i:${i}" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noreferrer"><span class="repo-index">${String(i + 1).padStart(2, '0')}</span><span><strong>${escapeHtml(repo.name)}</strong><small>${escapeHtml(repo.description || 'Kakarot 的公开实验与工具')}</small></span><span class="repo-meta"><i class="lang-dot" style="--lang:${languageColors[repo.language] || 'currentColor'}"></i>${escapeHtml(repo.language || '—')} · ★ ${repo.stargazers_count}</span><b>↗</b></a>`).join('');
}).catch(() => {
  document.querySelector('#repo-list').innerHTML = '<p class="loading-line">GitHub 暂时没有返回数据，请直接访问个人主页。</p>';
});

// 首屏气场：粒子沿倾斜轨道绕头像旋转，远处的画在头像后面，近处的画在前面
const aura = document.querySelector('.hero-aura');
const backCanvas = aura.querySelector('.aura-back');
const frontCanvas = aura.querySelector('.aura-front');
const back = backCanvas.getContext('2d');
const front = frontCanvas.getContext('2d');
const palette = ['#ff5b2e', '#ffb547', '#d7ff3a', '#8d7bff', '#ffffff'];
const orbits = [
  { tilt: 1.15, spin: 0.35, radius: 0.5 },
  { tilt: 1.3, spin: -0.75, radius: 0.62 },
  { tilt: 0.95, spin: 1.55, radius: 0.74 },
];
const particles = Array.from({ length: 170 }, () => {
  const orbit = orbits[Math.floor(Math.random() * orbits.length)];
  return {
    orbit,
    angle: Math.random() * Math.PI * 2,
    speed: (0.18 + Math.random() * 0.32) * (Math.random() < 0.5 ? 1 : 1.4),
    offset: (Math.random() - 0.5) * 0.06,
    size: 0.6 + Math.random() * 1.8,
    color: palette[Math.floor(Math.random() * palette.length)],
  };
});
const sparks = [];

let size = 0;
let dpr = 1;
function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  size = backCanvas.clientWidth;
  for (const c of [backCanvas, frontCanvas]) {
    c.width = size * dpr;
    c.height = size * dpr;
  }
}
resize();
addEventListener('resize', resize);

let pointerX = 0;
let pointerY = 0;
let rotX = 0;
let rotY = 0;
if (finePointer) {
  addEventListener('pointermove', e => {
    pointerX = e.clientX / innerWidth - 0.5;
    pointerY = e.clientY / innerHeight - 0.5;
  }, { passive: true });
}

// 蓄力与释放：电脑上悬停或按住头像蓄力，手机上按住蓄力；点击或松开时按当前战斗力释放
const gold = ['#ffd84a', '#fff3b0', '#ffb547', '#ff5b2e'];
const rings = [];
const bolts = [];
const inflow = [];
let flash = 0;
let shake = 0;
let charge = 0;
let hovering = false;
let pressing = false;
const core = aura.querySelector('.aura-core');
const readout = aura.querySelector('.power-readout strong');
const readoutLabel = aura.querySelector('.power-readout span');
const labelText = readoutLabel.textContent;
let labelTimer = 0;
// 释放后鼠标还停在头像上时，歇 0.9 秒再重新蓄力，让释放的效果完整播完
let restUntil = 0;
const isCharging = () => pressing || (hovering && performance.now() > restUntil);
const coreRadius = () => size * dpr * 0.161;
const pick = colors => colors[Math.floor(Math.random() * colors.length)];

core.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hovering = true; });
core.addEventListener('pointerleave', () => { hovering = false; pressing = false; });
core.addEventListener('pointerdown', e => { pressing = true; core.setPointerCapture(e.pointerId); });
core.addEventListener('pointerup', () => { if (!pressing) return; pressing = false; release(); });
core.addEventListener('pointercancel', () => { pressing = false; });
core.addEventListener('contextmenu', e => e.preventDefault());

// 一道折线闪电，从半径 r0 延伸到 r1
function addBolt(angle, r0, r1, color, life) {
  const points = [];
  const steps = 7;
  for (let i = 0; i <= steps; i++) {
    const r = r0 + (r1 - r0) * i / steps;
    const off = i === 0 ? 0 : (Math.random() - 0.5) * (r1 - r0) * 0.3;
    points.push([Math.cos(angle) * r - Math.sin(angle) * off, Math.sin(angle) * r + Math.cos(angle) * off]);
  }
  bolts.push({ points, life, max: life, color });
}

// 释放的规模跟战斗力走：火花数量、速度、冲击波圈数、闪电和震动都随之变大
function release() {
  const power = Math.max(charge, 0.12);
  const over = charge * 9001 >= 9000;
  const colors = over ? gold : palette;
  const r = coreRadius();
  const count = Math.round(40 + power * 220);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = (2 + Math.random() * 8) * (0.5 + power) * dpr;
    sparks.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1, decay: 0.6 + Math.random() * 0.7, width: 1 + Math.random() * 1.6, drag: 0.95, rise: 0, color: pick(colors) });
  }
  const ringCount = 1 + Math.round(power * 2);
  for (let k = 0; k < ringCount; k++) {
    rings.push({ r, speed: (3 + power * 5 - k) * dpr, life: 1, delay: k * 0.09, color: colors[k % colors.length] });
  }
  if (power > 0.5) {
    const boltCount = Math.round((power - 0.5) * 18);
    for (let i = 0; i < boltCount; i++) addBolt(Math.random() * Math.PI * 2, r, r * (1.8 + power * 1.4), pick(colors), 0.25 + Math.random() * 0.15);
  }
  flash = power;
  if (!reducedMotion) shake = 3 + power * 14;
  if (over) {
    readoutLabel.textContent = "IT'S OVER 9000!";
    clearTimeout(labelTimer);
    labelTimer = setTimeout(() => { readoutLabel.textContent = labelText; }, 1800);
  }
  energy.burstAt = performance.now() / 1000;
  energy.burstPower = 0.35 + power * 0.65;
  charge = 0;
  restUntil = performance.now() + 900;
}

const darkTheme = () => currentTheme() === 'dark';
let heroVisible = true;
new IntersectionObserver(entries => { heroVisible = entries[0].isIntersecting; }).observe(aura);

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  requestAnimationFrame(frame);
  const effectsAlive = sparks.length || rings.length || bolts.length || inflow.length || flash > 0 || shake > 0;
  if (!heroVisible || (isPaused() && charge === 0 && !effectsAlive)) return;
  const running = !isPaused() && !reducedMotion;

  // 蓄力约 2.2 秒到满，松开后约 0.6 秒回落
  const charging = isCharging();
  aura.classList.toggle('charging', charging);
  charge = Math.min(Math.max(charge + (charging ? dt / 2.2 : -dt / 0.6), 0), 1);
  const level = Math.round(charge * 9001);
  const over = level >= 9000;
  readout.textContent = String(level).padStart(4, '0');
  energy.charge = charge;
  energy.over += ((over ? 1 : 0) - energy.over) * Math.min(dt * 5, 1);
  aura.classList.toggle('over', over);
  aura.style.setProperty('--charge', charge.toFixed(3));

  // 战斗力 70% 以上开始抖动，释放时再叠加一次衰减的震动
  shake = Math.max(shake - dt * 30, 0);
  const tremble = reducedMotion ? 0 : shake + Math.max(charge - 0.7, 0) * 8;
  aura.style.translate = tremble ? `${(Math.random() - 0.5) * tremble}px ${(Math.random() - 0.5) * tremble}px` : '';

  rotX += (pointerY * 0.5 - rotX) * Math.min(dt * 3, 1);
  rotY += (pointerX * 0.7 - rotY) * Math.min(dt * 3, 1);

  const dark = darkTheme();
  const scale = size * dpr * 0.5;
  const cx = size * dpr / 2;
  const cy = size * dpr / 2;
  for (const ctx of [back, front]) {
    ctx.clearRect(0, 0, size * dpr, size * dpr);
    ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
  }

  // 轨道线
  back.lineWidth = dpr;
  for (const o of orbits) {
    back.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.05) {
      const p = project(Math.cos(a) * o.radius, 0, Math.sin(a) * o.radius, o);
      if (a === 0) back.moveTo(cx + p.x * scale, cy + p.y * scale);
      else back.lineTo(cx + p.x * scale, cy + p.y * scale);
    }
    back.strokeStyle = dark ? 'rgba(255,255,255,0.08)' : 'rgba(18,16,20,0.12)';
    back.stroke();
  }

  const boost = 1 + charge * 5;
  for (const p of particles) {
    if (running) p.angle += p.speed * p.orbit.spin * dt * boost;
    const r = p.orbit.radius + p.offset + charge * 0.04 * Math.sin(now / 90 + p.angle * 3);
    const pos = project(Math.cos(p.angle) * r, p.offset * 2, Math.sin(p.angle) * r, p.orbit);
    const depth = (pos.z + 1) / 2;
    const ctx = pos.z < 0 ? back : front;
    const radius = p.size * dpr * (0.6 + depth * 0.9) * (1 + charge * 0.5);
    const x = cx + pos.x * scale;
    const y = cy + pos.y * scale;
    ctx.globalAlpha = dark ? 0.35 + depth * 0.65 : 0.45 + depth * 0.55;
    ctx.fillStyle = dark || p.color !== '#ffffff' ? p.color : '#121014';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    if (dark && depth > 0.7) {
      ctx.globalAlpha = 0.12;
      ctx.beginPath();
      ctx.arc(x, y, radius * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const ink = color => (dark || color !== '#ffffff' ? color : '#121014');
  const r = coreRadius();
  const colors = over ? gold : palette;

  // 蓄力时：能量从外圈被吸向头像；超过 35% 头像边缘冒电弧；超过 60% 向上升起气焰
  if (charging && running) {
    const gatherCount = Math.random() < dt * charge * 90 ? 1 + Math.floor(charge * 2) : 0;
    for (let i = 0; i < gatherCount; i++) inflow.push({ angle: Math.random() * Math.PI * 2, dist: r * (2.2 + Math.random() * 0.8), speed: (2 + Math.random() * 2) * r, color: pick(colors) });
    if (charge > 0.35 && Math.random() < dt * (charge - 0.35) * 14) addBolt(Math.random() * Math.PI * 2, r * 1.02, r * (1.3 + charge * 0.5), over ? pick(gold) : pick(palette), 0.12 + Math.random() * 0.08);
    const emberCount = charge > 0.6 ? Math.round((charge - 0.6) * 200 * dt + Math.random() * 0.5) : 0;
    for (let i = 0; i < emberCount; i++) {
      const a = Math.random() * Math.PI * 2;
      sparks.push({ x: Math.cos(a) * r * 1.05, y: Math.sin(a) * r * 1.05, vx: Math.cos(a) * 0.3 * dpr, vy: -(1 + Math.random() * 2) * charge * dpr, life: 1, decay: 1.4 + Math.random(), width: 1 + Math.random() * 2, drag: 1, rise: 0.08 * dpr, color: pick(colors) });
    }
  }

  front.lineCap = 'round';
  for (let i = inflow.length - 1; i >= 0; i--) {
    const p = inflow[i];
    p.dist -= p.speed * dt * (1 + charge * 2);
    if (p.dist <= r * 1.02) { inflow.splice(i, 1); continue; }
    const cos = Math.cos(p.angle);
    const sin = Math.sin(p.angle);
    const tail = r * 0.18;
    front.globalAlpha = Math.min((r * 3 - p.dist) / r, 1) * 0.9;
    front.strokeStyle = ink(p.color);
    front.lineWidth = 1.5 * dpr;
    front.beginPath();
    front.moveTo(cx + cos * p.dist, cy + sin * p.dist);
    front.lineTo(cx + cos * (p.dist + tail), cy + sin * (p.dist + tail));
    front.stroke();
  }

  // 释放时中心的闪光
  if (flash > 0) {
    const glow = front.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * (1.4 + (1 - flash) * 2.6));
    glow.addColorStop(0, dark ? 'rgba(255,255,255,1)' : 'rgba(255,181,71,1)');
    glow.addColorStop(1, 'rgba(255,181,71,0)');
    front.globalAlpha = flash * (dark ? 0.8 : 0.45);
    front.fillStyle = glow;
    front.beginPath();
    front.arc(cx, cy, r * 4.2, 0, Math.PI * 2);
    front.fill();
    flash = Math.max(flash - dt * 2.4, 0);
  }

  // 冲击波
  for (let i = rings.length - 1; i >= 0; i--) {
    const ring = rings[i];
    if (ring.delay > 0) { ring.delay -= dt; continue; }
    ring.r += ring.speed * dt * 60;
    ring.life -= dt * 1.6;
    if (ring.life <= 0) { rings.splice(i, 1); continue; }
    // 靠近画布边缘时淡出，避免圆环被画布的方形边界切断
    front.globalAlpha = ring.life * Math.min(Math.max((cx - ring.r) / (cx * 0.25), 0), 1);
    front.strokeStyle = ink(ring.color);
    front.lineWidth = (1 + ring.life * 7) * dpr;
    front.beginPath();
    front.arc(cx, cy, ring.r, 0, Math.PI * 2);
    front.stroke();
  }

  // 闪电：先画一层宽而淡的光晕，再画一层细而亮的芯
  for (let i = bolts.length - 1; i >= 0; i--) {
    const bolt = bolts[i];
    bolt.life -= dt;
    if (bolt.life <= 0) { bolts.splice(i, 1); continue; }
    const alpha = bolt.life / bolt.max;
    for (const [width, strength, color] of [[6, 0.25, ink(bolt.color)], [1.6, 1, dark ? '#ffffff' : ink(bolt.color)]]) {
      front.globalAlpha = alpha * strength;
      front.strokeStyle = color;
      front.lineWidth = width * dpr;
      front.beginPath();
      bolt.points.forEach(([x, y], j) => (j ? front.lineTo(cx + x, cy + y) : front.moveTo(cx + x, cy + y)));
      front.stroke();
    }
  }

  // 火花和气焰画成带拖尾的线段
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.x += s.vx * dt * 60;
    s.y += s.vy * dt * 60;
    s.vx *= s.drag;
    s.vy = s.vy * s.drag - s.rise * dt * 60;
    s.life -= dt * s.decay;
    if (s.life <= 0) { sparks.splice(i, 1); continue; }
    front.globalAlpha = s.life;
    front.strokeStyle = ink(s.color);
    front.lineWidth = s.width * dpr * (0.4 + s.life * 0.6);
    front.beginPath();
    front.moveTo(cx + s.x, cy + s.y);
    front.lineTo(cx + s.x - s.vx * 3, cy + s.y - s.vy * 3);
    front.stroke();
  }
  back.globalAlpha = 1;
  front.globalAlpha = 1;
}

// 先绕 X 轴倾斜轨道，再叠加鼠标带来的整体旋转
function project(x, y, z, orbit) {
  const t = orbit.tilt + rotX;
  const ct = Math.cos(t);
  const st = Math.sin(t);
  let y1 = y * ct - z * st;
  let z1 = y * st + z * ct;
  const tw = orbit.spin * 0.6 + rotY;
  const cw = Math.cos(tw);
  const sw = Math.sin(tw);
  const x1 = x * cw - y1 * sw;
  y1 = x * sw + y1 * cw;
  const persp = 1 / (1.6 - z1 * 0.35);
  return { x: x1 * persp * 1.4, y: y1 * persp * 1.4, z: z1 / 0.8 };
}

requestAnimationFrame(frame);
