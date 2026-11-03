import { root, reducedMotion, isPaused, currentTheme } from './env.js';

// 首屏能量场：WebGL 片元着色器画出绕头像升腾的气焰、放射光束和流动极光。
// 头像蓄力时由 home.js 写入 energy，整屏气焰随战斗力变强，超过 9000 变成金色，释放时扩散一道冲击波。
export const energy = { charge: 0, over: 0, burstAt: -100, burstPower: 0 };

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uCenter;
uniform float uCoreR;
uniform vec2 uMouse;
uniform float uCharge;
uniform float uOver;
uniform float uBurst;
uniform float uBurstPower;
uniform float uLight;
uniform float uIntro;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

float hash3(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash3(i), hash3(i + vec3(1.0, 0.0, 0.0)), u.x), mix(hash3(i + vec3(0.0, 1.0, 0.0)), hash3(i + vec3(1.0, 1.0, 0.0)), u.x), u.y);
  float b = mix(mix(hash3(i + vec3(0.0, 0.0, 1.0)), hash3(i + vec3(1.0, 0.0, 1.0)), u.x), mix(hash3(i + vec3(0.0, 1.0, 1.0)), hash3(i + vec3(1.0, 1.0, 1.0)), u.x), u.y);
  return mix(a, b, u.z);
}

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise3(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return v;
}

// 品牌色带：紫 → 橙 → 琥珀 → 青柠
vec3 spectrum(float x) {
  vec3 violet = vec3(0.553, 0.482, 1.0);
  vec3 orange = vec3(1.0, 0.357, 0.18);
  vec3 amber = vec3(1.0, 0.71, 0.278);
  vec3 lime = vec3(0.843, 1.0, 0.227);
  x = clamp(x, 0.0, 1.0);
  vec3 c = mix(violet, orange, smoothstep(0.0, 0.38, x));
  c = mix(c, amber, smoothstep(0.38, 0.68, x));
  return mix(c, lime, smoothstep(0.68, 1.0, x));
}

void main() {
  float s = min(uRes.x, uRes.y);
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - uCenter) / s;
  vec2 q = frag / s;
  float r = length(p);
  float speed = 1.0 + uCharge * 3.0;
  float t = uTime * 0.05 * speed;

  // 远景极光：两层噪声互相扭曲，缓慢流动
  vec2 warp = vec2(fbm(q * 1.3 + vec2(0.0, t * 2.0)), fbm(q * 1.3 + vec2(5.2, -t * 1.6)));
  float n = fbm(q * 1.7 + warp * 2.4 + vec2(t, -t * 0.7));
  float aurora = smoothstep(0.42, 0.95, n) * (0.28 + 0.2 * uCharge);

  // 气焰：以头像为中心，向上拉长，边缘被噪声撕成火舌
  float up = clamp(p.y / max(r, 1e-3) * 0.5 + 0.5, 0.0, 1.0);
  // 用方向向量代替角度取噪声，避免 atan 在正左方从 π 跳到 -π 时出现一条接缝
  vec2 dir = p / max(r, 1e-3);
  float lick = fbm3(vec3(dir * 1.6 + warp * 0.5, r * 3.2 - uTime * (0.45 + 1.6 * uCharge)));
  float reach = uCoreR * (1.2 + 0.45 * uCharge) + (0.07 + 0.3 * up * up) * (0.55 + 0.55 * uCharge) * (0.4 + lick);
  float flame = smoothstep(reach, uCoreR * 0.95, r);
  float flameEdge = flame * (1.0 - flame) * 4.0;

  // 核心辉光与放射光束
  float glow = exp(-max(r - uCoreR, 0.0) * (5.5 - 1.5 * uCharge)) * (0.5 + 0.45 * uCharge);
  float beams = smoothstep(0.62, 1.0, noise3(vec3(dir * 7.0, uTime * (0.12 + 0.5 * uCharge))));
  beams *= exp(-r * (2.1 - 0.6 * uCharge)) * smoothstep(uCoreR * 0.9, uCoreR * 1.6, r) * (0.4 + 0.45 * uCharge);

  // 鼠标附近的一团冷光
  vec2 m = (frag - uMouse) / s;
  float mouseLight = exp(-dot(m, m) * 9.0) * 0.22;

  // 释放时的冲击波
  float ringR = uCoreR + uBurst * (0.9 + uBurstPower * 1.2);
  float ring = exp(-pow((r - ringR) * (14.0 - uBurst * 6.0), 2.0)) * max(0.0, 1.0 - uBurst * 0.85) * uBurstPower;

  vec3 col = spectrum(n * 1.15 - 0.1) * aurora;
  col += spectrum(0.35 + lick * 0.7) * (flame * 0.75 + flameEdge * 0.55) * (0.8 + uCharge * 0.6);
  col += mix(vec3(1.0, 0.72, 0.36), vec3(1.0, 0.95, 0.85), uCharge) * glow;
  col += vec3(1.0, 0.9, 0.75) * beams;
  col += vec3(0.553, 0.482, 1.0) * mouseLight;
  col += mix(spectrum(0.6), vec3(1.0), 0.5) * ring * 1.6;

  // 超过 9000：整片气焰转成金色
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(1.0, 0.82, 0.29) * lum * 1.7, uOver * 0.8);

  col *= uIntro;
  float alpha = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  // 浅色主题：颜色压深、整体更淡，避免在米白底上发灰
  col = mix(col, col * vec3(0.82, 0.62, 0.72), uLight);
  alpha *= mix(1.0, 0.8, uLight);
  col = min(col, vec3(alpha));
  gl_FragColor = vec4(col, alpha);
}
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

export function startEnergyField(hero) {
  const canvas = hero.querySelector('.hero-shader');
  const core = hero.querySelector('.aura-core');
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  // 不支持 WebGL 的浏览器保留原来的 CSS 背景
  if (!gl) { canvas.remove(); return { setIntro() {} }; }

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = {};
  for (const name of ['uRes', 'uTime', 'uCenter', 'uCoreR', 'uMouse', 'uCharge', 'uOver', 'uBurst', 'uBurstPower', 'uLight', 'uIntro']) {
    u[name] = gl.getUniformLocation(program, name);
  }

  // 画面本身很柔和，按低分辨率渲染再由浏览器放大，手机上更省电
  let scale = 0.5;
  let width = 0;
  let height = 0;
  const center = { x: 0, y: 0, r: 0 };
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

  function measure() {
    scale = innerWidth < 700 ? 0.42 : 0.5;
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width * scale));
    height = Math.max(1, Math.round(rect.height * scale));
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
    const c = core.getBoundingClientRect();
    // gl_FragCoord 的 y 轴朝上，这里换算成画布底部为原点
    center.x = (c.left + c.width / 2 - rect.left) * scale;
    center.y = height - (c.top + c.height / 2 - rect.top) * scale;
    center.r = (c.width / 2) * scale / Math.min(width, height);
  }
  measure();
  new ResizeObserver(measure).observe(canvas);
  // 字体加载完可能挪动头像位置，再量一次
  addEventListener('load', measure);

  addEventListener('pointermove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.tx = (e.clientX - rect.left) * scale;
    mouse.ty = height - (e.clientY - rect.top) * scale;
    if (mouse.x < -999) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
  }, { passive: true });

  let visible = true;
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }).observe(hero);

  let intro = 1;
  let introTarget = 1;
  let clock = 0;
  let last = performance.now();
  let drawnStatic = false;

  function draw() {
    gl.uniform2f(u.uRes, width, height);
    gl.uniform1f(u.uTime, clock);
    gl.uniform2f(u.uCenter, center.x, center.y);
    gl.uniform1f(u.uCoreR, center.r);
    gl.uniform2f(u.uMouse, mouse.x, mouse.y);
    gl.uniform1f(u.uCharge, energy.charge);
    gl.uniform1f(u.uOver, energy.over);
    gl.uniform1f(u.uBurst, performance.now() / 1000 - energy.burstAt);
    gl.uniform1f(u.uBurstPower, energy.burstPower);
    gl.uniform1f(u.uLight, currentTheme() === 'light' ? 1 : 0);
    gl.uniform1f(u.uIntro, intro);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    // 动画时钟限制单帧步长，避免切回标签页时跳一大截；淡入和跟随鼠标按真实时间走，帧率低时也能按时完成
    const elapsed = Math.min((now - last) / 1000, 0.25);
    const dt = Math.min(elapsed, 0.05);
    last = now;
    if (!visible) return;
    const bursting = now / 1000 - energy.burstAt < 1.4;
    const still = reducedMotion || isPaused();
    // 静止状态下只在蓄力、冲击波或开场时继续画，其余时间保留最后一帧
    if (still && energy.charge === 0 && !bursting && intro === introTarget) {
      if (!drawnStatic) { draw(); drawnStatic = true; }
      return;
    }
    drawnStatic = false;
    if (!still || energy.charge > 0) clock += dt;
    intro += (introTarget - intro) * Math.min(elapsed * 2.2, 1);
    if (Math.abs(introTarget - intro) < 0.01) intro = introTarget;
    mouse.x += (mouse.tx - mouse.x) * Math.min(elapsed * 4, 1);
    mouse.y += (mouse.ty - mouse.y) * Math.min(elapsed * 4, 1);
    draw();
  }
  requestAnimationFrame(frame);

  // 主题切换后立即重画一帧
  new MutationObserver(() => { drawnStatic = false; }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { drawnStatic = false; });

  return {
    setIntro(value, immediate = false) {
      introTarget = value;
      if (immediate) intro = value;
    },
  };
}

// 开场：战斗力从 0 冲到 9001，光线一分为二拉开幕布，头像位置爆出冲击波。每个浏览器会话只播一次。
export function playIgnition(field) {
  const overlay = document.querySelector('.ignition');
  const finish = () => {
    root.classList.remove('igniting');
    try { sessionStorage.setItem('ignited', '1'); } catch (e) {}
  };
  if (!overlay || root.classList.contains('ignited')) {
    field.setIntro(1, true);
    finish();
    return;
  }

  root.classList.add('igniting');
  field.setIntro(0, true);
  const counter = overlay.querySelector('strong');
  const label = overlay.querySelector('.ign-label');
  const duration = 1500;
  const start = performance.now();
  let done = false;
  let raf = 0;

  const open = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    removeEventListener('wheel', open);
    removeEventListener('touchmove', open);
    removeEventListener('keydown', open);
    overlay.removeEventListener('pointerdown', open);
    counter.textContent = '9001';
    label.textContent = "IT'S OVER 9000!";
    overlay.classList.add('open');
    field.setIntro(1);
    energy.burstAt = performance.now() / 1000;
    energy.burstPower = 1;
    finish();
    setTimeout(() => overlay.remove(), 1400);
  };

  // 计数先慢后快，最后一段几乎是瞬间冲顶
  const tick = now => {
    const t = Math.min((now - start) / duration, 1);
    const eased = Math.pow(t, 2.6);
    counter.textContent = String(Math.round(eased * 9001)).padStart(4, '0');
    overlay.style.setProperty('--ign', t.toFixed(3));
    if (t < 1) raf = requestAnimationFrame(tick);
    else setTimeout(open, 220);
  };
  raf = requestAnimationFrame(tick);

  // 滚动、按键或点击都可以直接跳过开场
  addEventListener('wheel', open, { passive: true });
  addEventListener('touchmove', open, { passive: true });
  addEventListener('keydown', open);
  overlay.addEventListener('pointerdown', open);
}
