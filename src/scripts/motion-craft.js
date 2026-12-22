// Kakarot Motion Craft Engine
// 融合 React Bits / Aceternity UI / Motion Primitives / Cult UI / Animate UI / Libraries.dev 核心微交互
// 零第三方依赖、空闲 0% CPU、完整尊重 prefers-reduced-motion 与站内 motion-paused 开关

import { reducedMotion, finePointer, isPaused, currentTheme } from './env.js';
import { rollOdometer } from './vernier.js';

/* ==========================================================================
   1. React Bits — ClickSpark (全站点击星火 Canvas)
   ========================================================================== */
function initClickSpark() {
  if (reducedMotion || !finePointer) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'click-spark-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const sparks = [];
  let rafId = 0;

  const pickColor = target => {
    if (target?.closest('.cover')) {
      const scene = document.querySelector('.cover')?.dataset.scene;
      return scene === 'night' ? '#76eeff' : '#ff8723';
    }
    return currentTheme() === 'light' ? '#e8461c' : '#d7ff3a';
  };

  const loop = now => {
    ctx.clearRect(0, 0, width, height);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      const elapsed = now - s.t0;
      const p = elapsed / s.dur;
      if (p >= 1) {
        sparks.splice(i, 1);
        continue;
      }
      const ease = 1 - Math.pow(1 - p, 3);
      const dist = s.dist * ease;
      const len = s.len * (1 - p);
      const x1 = s.x + Math.cos(s.angle) * dist;
      const y1 = s.y + Math.sin(s.angle) * dist;
      const x2 = s.x + Math.cos(s.angle) * (dist + len);
      const y2 = s.y + Math.sin(s.angle) * (dist + len);

      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p * p);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }

    if (sparks.length > 0) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = 0;
    }
  };

  const interactiveSel = 'a, button, summary, [role="tab"], [role="button"], .cartridge, .network-link';

  document.addEventListener('pointerdown', e => {
    if (e.button !== 0 || isPaused()) return;
    const hit = e.target instanceof Element ? e.target.closest(interactiveSel) : null;
    if (!hit) return;
    // 避开光绘画布与蓄力四星球，避免与专属粒子重叠
    if (hit.closest('.charge, .light-studio')) return;

    const color = pickColor(hit);
    const count = 8;
    const t0 = performance.now();
    const baseAngle = Math.random() * 0.4;
    for (let i = 0; i < count; i++) {
      sparks.push({
        x: e.clientX,
        y: e.clientY,
        angle: baseAngle + (i * Math.PI * 2) / count,
        dist: 18 + Math.random() * 10,
        len: 7 + Math.random() * 4,
        dur: 340 + Math.random() * 70,
        t0,
        color,
      });
    }
    if (!rafId) rafId = requestAnimationFrame(loop);
  }, { passive: true });
}

/* ==========================================================================
   2. Motion Primitives + Cult UI — Floating Dock Spring Nav Pill & Header Morph
   ========================================================================== */
function initSpringNavPill() {
  const header = document.querySelector('.site-header');
  const nav = header?.querySelector('nav');
  if (!header || !nav) return;

  // Dynamic Island 滚动形态微收紧
  const syncScrollMorph = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 120);
  };
  window.addEventListener('scroll', syncScrollMorph, { passive: true });
  syncScrollMorph();

  if (!finePointer) return;

  const links = [...nav.querySelectorAll('a')];
  if (!links.length) return;

  nav.classList.add('has-spring-pill');
  const pill = document.createElement('span');
  pill.className = 'nav-pill';
  pill.setAttribute('aria-hidden', 'true');
  nav.prepend(pill);

  const activeLink = links.find(a => a.getAttribute('aria-current') === 'page') || null;
  let currentTarget = activeLink;

  const moveTo = (el, immediate = false) => {
    if (!el || nav.offsetParent === null) {
      pill.classList.remove('is-visible');
      return;
    }
    const padX = 11;
    const padY = 2;
    if (immediate) pill.style.transition = 'none';
    pill.style.setProperty('--px', `${el.offsetLeft - padX}px`);
    pill.style.setProperty('--py', `${el.offsetTop + padY}px`);
    pill.style.setProperty('--pw', `${el.offsetWidth + padX * 2}px`);
    pill.style.setProperty('--ph', `${Math.max(24, el.offsetHeight - padY * 2)}px`);
    pill.classList.add('is-visible');
    pill.classList.toggle('is-active-home', el === activeLink);
    if (immediate) {
      void pill.offsetWidth;
      pill.style.transition = '';
    }
  };

  if (activeLink) {
    requestAnimationFrame(() => moveTo(activeLink, true));
  }

  links.forEach(link => {
    link.addEventListener('pointerenter', () => {
      currentTarget = link;
      moveTo(link);
    });
    link.addEventListener('focus', () => {
      currentTarget = link;
      moveTo(link);
    });
  });

  nav.addEventListener('pointerleave', () => {
    currentTarget = activeLink;
    if (activeLink) moveTo(activeLink);
    else pill.classList.remove('is-visible');
  });

  window.addEventListener('resize', () => {
    if (currentTarget) moveTo(currentTarget, true);
  }, { passive: true });
}

/* ==========================================================================
   3. React Bits — DecryptedText (密码解码微动效)
   ========================================================================== */
function initDecryptedText() {
  if (reducedMotion) return;

  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#+-';
  const autoTargets = [
    '.cover .greeting span',
    '.cover .bio-en',
    '.section-heading .eyebrow small',
    '.metric-tag',
    '.bento-handle',
    '.front-kicker',
  ];

  const nodes = new Set([
    ...document.querySelectorAll('[data-decrypt]'),
    ...document.querySelectorAll(autoTargets.join(', ')),
  ]);

  if (!nodes.size) return;

  const timers = new WeakMap();

  const scramble = el => {
    if (isPaused()) return;
    const original = el.dataset.decryptOriginal || el.textContent || '';
    if (!original.trim()) return;
    if (!el.dataset.decryptOriginal) {
      el.dataset.decryptOriginal = original;
      el.setAttribute('data-decrypt', '');
      if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', original);
    }

    const prev = timers.get(el);
    if (prev) clearInterval(prev);

    let frame = 0;
    const totalFrames = Math.min(18, Math.max(10, original.length));
    el.classList.add('is-scrambling');

    const id = window.setInterval(() => {
      frame++;
      const revealed = Math.floor((frame / totalFrames) * original.length);
      let out = '';
      for (let i = 0; i < original.length; i++) {
        const ch = original[i];
        if (i < revealed || ch === ' ' || ch === '·' || ch === '/' || ch === '-') {
          out += ch;
        } else {
          out += glyphs[(Math.random() * glyphs.length) | 0];
        }
      }
      el.textContent = out;
      if (frame >= totalFrames) {
        clearInterval(id);
        timers.delete(el);
        el.textContent = original;
        el.classList.remove('is-scrambling');
      }
    }, 28);
    timers.set(el, id);
  };

  const io = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      scramble(entry.target);
      io.unobserve(entry.target);
    }
  }, { threshold: 0.4 });

  nodes.forEach(el => {
    // 跳过含子元素的节点，确保不破坏内部 HTML
    if (el.children.length > 0) return;
    el.dataset.decryptOriginal = el.textContent || '';
    el.setAttribute('data-decrypt', '');
    io.observe(el);

    const hoverHost = el.closest('.bio, .metric-card, .section-heading, .greeting') || el;
    hoverHost.addEventListener('pointerenter', () => {
      if (!timers.has(el)) scramble(el);
    });
  });
}

/* ==========================================================================
   4. Motion Primitives / Cult UI — Spring Segmented Sliding Tabs
   ========================================================================== */
function initSpringSegments() {
  const groups = document.querySelectorAll('.view-toggle, .mode-seg');
  if (!groups.length) return;

  groups.forEach(group => {
    const btns = [...group.querySelectorAll('button')];
    if (btns.length < 2) return;

    group.classList.add('spring-seg');
    const thumb = document.createElement('span');
    thumb.className = 'spring-seg-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    group.prepend(thumb);

    const sync = (immediate = false) => {
      const active = btns.find(b => b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-selected') === 'true') || btns[0];
      if (!active || active.offsetWidth === 0) return;
      if (immediate) thumb.style.transition = 'none';
      thumb.style.setProperty('--tx', `${active.offsetLeft}px`);
      thumb.style.setProperty('--ty', `${active.offsetTop}px`);
      thumb.style.setProperty('--tw', `${active.offsetWidth}px`);
      thumb.style.setProperty('--th', `${active.offsetHeight}px`);
      if (immediate) {
        void thumb.offsetWidth;
        thumb.style.transition = '';
      }
    };

    requestAnimationFrame(() => sync(true));
    const mo = new MutationObserver(() => sync(false));
    btns.forEach(b => mo.observe(b, { attributes: true, attributeFilter: ['aria-pressed', 'aria-selected'] }));
    window.addEventListener('resize', () => sync(true), { passive: true });
  });
}

/* ==========================================================================
   5. Aceternity UI — 3D Specular Glare Tilt Cards
   ========================================================================== */
function initGlareCards() {
  if (reducedMotion || !finePointer) return;

  // .picks .panel 已有 valley.js 驱动的 3D 倾斜，仅叠加高光层避免 transform 冲突
  document.querySelectorAll('.picks .panel').forEach(panel => {
    if (panel.querySelector('.glare-sheen')) return;
    const sheen = document.createElement('span');
    sheen.className = 'glare-sheen';
    sheen.setAttribute('aria-hidden', 'true');
    panel.appendChild(sheen);
    panel.addEventListener('pointermove', e => {
      if (isPaused()) return;
      const rect = panel.getBoundingClientRect();
      panel.classList.add('is-tilting');
      panel.style.setProperty('--gx', `${(e.clientX - rect.left).toFixed(1)}px`);
      panel.style.setProperty('--gy', `${(e.clientY - rect.top).toFixed(1)}px`);
    }, { passive: true });
    panel.addEventListener('pointerleave', () => panel.classList.remove('is-tilting'));
  });

  const cards = document.querySelectorAll('.pillar-card, .metric-card, .work-item');
  if (!cards.length) return;

  cards.forEach(card => {
    if (card.classList.contains('glare-card')) return;
    card.classList.add('glare-card');

    const sheen = document.createElement('span');
    sheen.className = 'glare-sheen';
    sheen.setAttribute('aria-hidden', 'true');
    card.appendChild(sheen);

    card.addEventListener('pointermove', e => {
      if (isPaused()) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const nx = px / rect.width - 0.5;
      const ny = py / rect.height - 0.5;

      card.classList.add('is-tilting');
      card.style.setProperty('--gx', `${px.toFixed(1)}px`);
      card.style.setProperty('--gy', `${py.toFixed(1)}px`);
      card.style.transition = 'transform 0.14s ease-out, border-color 0.25s';
      card.style.transform = `perspective(900px) rotateX(${(-ny * 5.5).toFixed(2)}deg) rotateY(${(nx * 5.5).toFixed(2)}deg) translateY(-3px)`;
    }, { passive: true });

    card.addEventListener('pointerleave', () => {
      card.classList.remove('is-tilting');
      card.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s';
      card.style.transform = '';
    });
  });
}

/* ==========================================================================
   6. Animate UI — Pointer-Origin Ripple Buttons
   ========================================================================== */
function initRippleButtons() {
  if (reducedMotion) return;

  const sel = '.cover-links a, .cta, .chapter-action, .stage-btn-accent, .trace-replay, .contact-link, .ctrl-btn';
  document.querySelectorAll(sel).forEach(el => el.classList.add('has-ripple'));

  document.addEventListener('pointerdown', e => {
    if (e.button !== 0 || isPaused()) return;
    const btn = e.target instanceof Element ? e.target.closest('.has-ripple') : null;
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    const wave = document.createElement('span');
    wave.className = 'ui-ripple';
    wave.setAttribute('aria-hidden', 'true');
    wave.style.width = `${size}px`;
    wave.style.height = `${size}px`;
    wave.style.left = `${e.clientX - rect.left}px`;
    wave.style.top = `${e.clientY - rect.top}px`;
    btn.appendChild(wave);
    wave.addEventListener('animationend', () => wave.remove(), { once: true });
  }, { passive: true });
}

/* ==========================================================================
   7. Animate UI — CodeBlock Copy with Animated Checkmark Morph
   ========================================================================== */
function attachCopyButton(pre) {
  if (!(pre instanceof HTMLElement) || pre.dataset.copyReady) return;
  const codeText = () => (pre.querySelector('code')?.textContent ?? pre.textContent ?? '').trim();
  if (!codeText()) return;

  pre.dataset.copyReady = '1';

  // 若父容器不是专属包装器，则给 pre 加定位包装器，不破坏已有布局
  let host = pre.parentElement;
  if (!host || !host.classList.contains('code-copy-wrap')) {
    const wrap = document.createElement('div');
    wrap.className = 'code-copy-wrap';
    pre.parentNode?.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    host = wrap;
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'code-copy-btn';
  btn.setAttribute('aria-label', '复制代码');
  btn.innerHTML = `
    <svg class="icon-copy" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2"></rect>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
    </svg>
    <svg class="icon-check" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 6 9 17l-5-5"></path>
    </svg>
    <span>复制</span>
  `;

  let resetTimer = 0;
  btn.addEventListener('click', async e => {
    e.stopPropagation();
    const text = codeText();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    btn.classList.add('is-copied');
    const label = btn.querySelector('span');
    if (label) label.textContent = '已复制';
    clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      btn.classList.remove('is-copied');
      if (label) label.textContent = '复制';
    }, 1800);
  });

  host.appendChild(btn);
}

function initCodeCopy() {
  document.querySelectorAll('.article .prose pre, .trace-timeline pre').forEach(attachCopyButton);

  // 监听 AgentTraceDemo 动态渲染的 pre 代码块
  document.querySelectorAll('.trace-timeline').forEach(list => {
    new MutationObserver(() => {
      list.querySelectorAll('pre').forEach(attachCopyButton);
    }).observe(list, { childList: true, subtree: true });
  });
}

/* ==========================================================================
   8. Animate UI — Viewport HighlightText & Motion Primitives Odometer
   ========================================================================== */
function initHighlightAndOdometers() {
  const sweeps = document.querySelectorAll('.hl-sweep');
  if (sweeps.length) {
    if (reducedMotion) {
      sweeps.forEach(el => el.classList.add('is-lit'));
    } else {
      const io = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-lit');
          io.unobserve(entry.target);
        }
      }, { threshold: 0.45 });
      sweeps.forEach(el => io.observe(el));
    }
  }

  const odos = document.querySelectorAll('[data-odo]');
  if (odos.length) {
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        const val = Number(el.dataset.odo);
        if (!Number.isNaN(val)) rollOdometer(el, val, reducedMotion);
        io.unobserve(el);
      }
    }, { threshold: 0.45 });
    odos.forEach(el => io.observe(el));
  }
}

/* ==========================================================================
   入口初始化
   ========================================================================== */
export function initMotionCraft() {
  initClickSpark();
  initSpringNavPill();
  initDecryptedText();
  initSpringSegments();
  initGlareCards();
  initRippleButtons();
  initCodeCopy();
  initHighlightAndOdometers();
}
