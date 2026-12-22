import { root, reducedMotion, finePointer, isPaused } from './env.js';
import { initVernierSliders } from './vernier.js';
import { initMotionCraft } from './motion-craft.js';

// 主题：跟随系统 / 浅色 / 深色。跟随系统时不写 data-theme，样式按系统偏好走；选了固定主题才记到 localStorage
const themeMenu = document.querySelector('.theme-menu');
const themeToggle = themeMenu.querySelector('.theme-toggle');
const themeOptions = [...themeMenu.querySelectorAll('[data-theme-pick]')];
const themeNames = { system: '跟随系统', light: '浅色', dark: '深色' };
const applyTheme = mode => {
  if (mode === 'system') delete root.dataset.theme;
  else root.dataset.theme = mode;
  try { mode === 'system' ? localStorage.removeItem('theme') : localStorage.setItem('theme', mode); } catch (e) {}
  themeToggle.dataset.mode = mode;
  themeToggle.setAttribute('aria-label', `主题：${themeNames[mode]}`);
  themeOptions.forEach(option => option.setAttribute('aria-checked', String(option.dataset.themePick === mode)));
};
const openThemeMenu = open => {
  themeMenu.classList.toggle('open', open);
  themeToggle.setAttribute('aria-expanded', String(open));
};
applyTheme(root.dataset.theme || 'system');
themeToggle.addEventListener('click', () => openThemeMenu(!themeMenu.classList.contains('open')));
themeOptions.forEach(option => option.addEventListener('click', () => {
  applyTheme(option.dataset.themePick);
  openThemeMenu(false);
  if (!reducedMotion) {
    themeToggle.classList.remove('is-morphing');
    void themeToggle.offsetWidth;
    themeToggle.classList.add('is-morphing');
  }
}));
document.addEventListener('click', e => { if (!themeMenu.contains(e.target)) openThemeMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') openThemeMenu(false); });

// 滚动进度与导航栏随滚动收起
const progress = document.querySelector('.scroll-progress');
const header = document.querySelector('.site-header');
const toTop = document.querySelector('.to-top');
let lastY = scrollY;
const onScroll = () => {
  const max = root.scrollHeight - innerHeight;
  const ratio = max > 0 ? scrollY / max : 0;
  progress.style.setProperty('--progress', ratio);
  toTop.style.setProperty('--progress', ratio);
  header.classList.toggle('hidden', scrollY > lastY && scrollY > 240);
  // 回到顶部按钮：滚过一屏才出现
  toTop.classList.toggle('shown', scrollY > innerHeight);
  lastY = scrollY;
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));

// 进入视口时出现
const revealObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('visible');
    revealObserver.unobserve(entry.target);
  }
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// 卡片进入视口时依次升起；同一组里按顺序错开一点
if (!reducedMotion) {
  const cards = document.querySelectorAll('.post-row, .work-item, .offer-card, .stack-card, .tl-card, .map-step, .next-post, .cs-axes li, .network-link, .think, .quiz, .lab, .confusing');
  cards.forEach(card => {
    if (card.closest('.reveal')) return;
    const item = card.closest('li') || card;
    const index = [...item.parentElement.children].indexOf(item);
    card.style.setProperty('--rise-delay', `${Math.min(index, 6) * 70}ms`);
    card.classList.add('rise');
    revealObserver.observe(card);
  });
}

if (finePointer && !reducedMotion) {
  // 背景光斑跟随鼠标
  const glow = document.querySelector('.cursor-glow');
  addEventListener('pointermove', e => {
    glow.style.setProperty('--cx', `${e.clientX}px`);
    glow.style.setProperty('--cy', `${e.clientY}px`);
  }, { passive: true });

  // 卡片高光位置
  document.addEventListener('pointermove', e => {
    const card = e.target.closest('.spot, .work-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, { passive: true });

  // 3D 倾斜
  document.querySelectorAll('.tilt').forEach(el => {
    el.addEventListener('pointermove', e => {
      if (isPaused()) return;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transition = 'transform 0.12s linear';
      el.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = '';
      el.style.transform = '';
    });
  });

  // 磁吸按钮
  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      if (isPaused()) return;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

// 精密游标滑块：自动升级页面内所有 .lab-slider 调参滑块
initVernierSliders();

// Motion Craft 动效与微交互层（ClickSpark / Spring Nav Pill / DecryptedText / Glare / Ripple / CodeCopy）
initMotionCraft();
