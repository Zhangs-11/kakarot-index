import { root, reducedMotion, finePointer, isPaused, currentTheme } from './env.js';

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

// 悬停头像蓄力：粒子加速，战斗力读数上升
let charge = 0;
let charging = false;
const core = aura.querySelector('.aura-core');
const readout = aura.querySelector('.power-readout strong');
core.addEventListener('pointerenter', () => { charging = true; aura.classList.add('charging'); });
core.addEventListener('pointerleave', () => { charging = false; aura.classList.remove('charging'); });
core.addEventListener('click', () => {
  charging = true;
  aura.classList.add('charging');
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * Math.PI * 2;
    sparks.push({ x: 0, y: 0, vx: Math.cos(a) * (2 + Math.random() * 5), vy: Math.sin(a) * (2 + Math.random() * 5), life: 1, color: palette[i % palette.length] });
  }
  setTimeout(() => { if (!finePointer || !core.matches(':hover')) { charging = false; aura.classList.remove('charging'); } }, 1200);
});

const darkTheme = () => currentTheme() === 'dark';
let heroVisible = true;
new IntersectionObserver(entries => { heroVisible = entries[0].isIntersecting; }).observe(aura);

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  requestAnimationFrame(frame);
  if (!heroVisible || (isPaused() && charge === 0)) return;
  const running = !isPaused() && !reducedMotion;

  // 蓄力约 2.2 秒到满，松开后约 0.6 秒回落
  charge = Math.min(Math.max(charge + (charging ? dt / 2.2 : -dt / 0.6), 0), 1);
  const level = Math.round(charge * 9001);
  readout.textContent = String(level).padStart(4, '0');
  aura.classList.toggle('over', level >= 9000);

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

  // 点击头像迸发的火花
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.x += s.vx * dt * 60 * dpr;
    s.y += s.vy * dt * 60 * dpr;
    s.vx *= 0.96;
    s.vy *= 0.96;
    s.life -= dt * 1.1;
    if (s.life <= 0) { sparks.splice(i, 1); continue; }
    front.globalAlpha = s.life;
    front.fillStyle = s.color;
    front.beginPath();
    front.arc(cx + s.x, cy + s.y, 2.2 * dpr * s.life, 0, Math.PI * 2);
    front.fill();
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
