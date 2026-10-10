import { axes, questions, types } from '../data/coder-style.js';

// 结果写在网址的 # 后面，格式 r=4 位数字：每个维度选了几次第一端（0 到 5），方便分享
const PER_AXIS = questions.length / axes.length;
const root = document.querySelector('#coder-style');
const steps = root.querySelectorAll('[data-step]');
const count = root.querySelector('.cs-count');
const bar = root.querySelector('.cs-bar i');
const questionTitle = root.querySelector('.cs-question');
const options = root.querySelector('.cs-options');
const back = root.querySelector('.cs-back');
const result = root.querySelector('.cs-result');

let answers = [];
let current = 0;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function show(step) {
  steps.forEach(node => { node.hidden = node.dataset.step !== step; });
  const top = root.getBoundingClientRect().top + scrollY - 120;
  if (scrollY > top) scrollTo({ top, behavior: 'smooth' });
}

function renderQuestion() {
  const item = questions[current];
  count.textContent = `${String(current + 1).padStart(2, '0')} / ${questions.length}`;
  bar.style.transform = `scaleX(${current / questions.length})`;
  questionTitle.textContent = item.q;
  options.replaceChildren(...item.options.map((option, index) => {
    const button = el('button', 'cs-option');
    button.type = 'button';
    if (answers[current] === option.pole) button.classList.add('selected');
    button.append(el('span', 'cs-option-key', index === 0 ? 'A' : 'B'), el('span', null, option.text));
    button.addEventListener('click', () => choose(option.pole));
    return button;
  }));
  back.hidden = current === 0;
}

function choose(pole) {
  answers[current] = pole;
  if (current === questions.length - 1) {
    const scores = axes.map(axis => {
      const first = Object.keys(axis.poles)[0];
      return questions.filter((q, i) => q.axis === axis.id && answers[i] === first).length;
    });
    history.replaceState(null, '', `#r=${scores.join('')}`);
    renderResult(scores, false);
    return;
  }
  current += 1;
  renderQuestion();
}

function renderResult(scores, shared) {
  const code = axes.map((axis, i) => {
    const [first, second] = Object.keys(axis.poles);
    return scores[i] * 2 > PER_AXIS ? first : second;
  }).join('');
  const type = types[code];

  const hero = el('header', 'cs-hero');
  hero.append(
    el('p', 'eyebrow', shared ? '朋友分享的测试结果' : '你的编程风格'),
    el('p', 'cs-code', code),
    el('h2', 'cs-name', type.name),
    el('p', 'cs-en', type.en),
    el('p', 'cs-tagline', type.tagline),
  );

  const meters = el('div', 'cs-meters');
  axes.forEach((axis, i) => {
    const [first, second] = Object.values(axis.poles);
    const percent = Math.round((scores[i] / PER_AXIS) * 100);
    const row = el('div', 'cs-meter');
    row.style.setProperty('--p', percent / 100);
    const left = el('span', percent >= 50 ? 'win' : null, `${first.name} ${percent}%`);
    const right = el('span', percent < 50 ? 'win' : null, `${100 - percent}% ${second.name}`);
    const track = el('span', 'cs-track');
    track.append(el('i'));
    row.append(el('small', null, axis.title), left, track, right);
    meters.append(row);
  });

  const cards = el('div', 'cs-cards');
  const strengths = el('section', 'cs-card');
  const list = el('ul');
  type.strengths.forEach(text => list.append(el('li', null, text)));
  strengths.append(el('h3', null, '你的强项'), list);
  const blind = el('section', 'cs-card');
  blind.append(el('h3', null, '要留意的地方'), el('p', null, type.blindspot));
  const tip = el('section', 'cs-card');
  tip.append(el('h3', null, '和 Agent 合作的建议'), el('p', null, type.agentTip));
  cards.append(strengths, blind, tip);

  const partner = types[type.partner];
  const partnerLine = el('p', 'cs-partner');
  partnerLine.append('最互补的搭档：', el('strong', null, `${partner.name} ${type.partner}`), ` —— ${partner.tagline}`);

  const actions = el('div', 'cs-actions');
  const copy = el('button', 'cta', '复制结果链接 ');
  copy.type = 'button';
  copy.append(el('b', null, '↗'));
  const status = el('span', 'cs-copied');
  status.setAttribute('aria-live', 'polite');
  copy.addEventListener('click', async () => {
    await navigator.clipboard.writeText(location.href);
    status.textContent = '已复制，发给朋友看看吧';
  });
  const save = el('button', 'cs-again', '生成结果图片');
  save.type = 'button';
  save.addEventListener('click', async () => {
    save.disabled = true;
    save.textContent = '正在生成…';
    const { drawResultCard } = await import('./coder-style-card.js');
    const canvas = await drawResultCard({ code, type, axes, scores, perAxis: PER_AXIS, url: `${location.origin}${location.pathname}#r=${scores.join('')}` });
    openSheet(canvas.toDataURL('image/png'), `coder-style-${code}.png`);
    save.disabled = false;
    save.textContent = '生成结果图片';
  });
  const again = el('button', 'cs-again', shared ? '我也来测一下' : '重新测试');
  again.type = 'button';
  again.addEventListener('click', () => {
    history.replaceState(null, '', location.pathname);
    start();
  });
  actions.append(copy, save, again, status);

  const all = el('section', 'cs-all');
  all.append(el('h3', 'sub-heading', '全部 16 种风格'));
  const grid = el('ul', 'cs-all-grid');
  Object.entries(types).forEach(([key, value]) => {
    const li = el('li', key === code ? 'current' : null);
    li.append(el('span', null, key), el('strong', null, value.name), el('small', null, value.tagline));
    grid.append(li);
  });
  all.append(grid);

  result.replaceChildren(hero, el('p', 'cs-desc', type.desc), meters, cards, partnerLine, actions, all);
  show('result');
}

// 结果图片弹层：微信里的浏览器不支持下载，所以直接显示图片，手机上长按保存，电脑上点按钮下载
function openSheet(src, filename) {
  const sheet = el('div', 'cs-sheet');
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', '结果图片');
  const panel = el('div', 'cs-sheet-panel');
  const image = el('img');
  image.src = src;
  image.alt = '编程风格测试结果图片';
  const download = el('a', 'cta', '下载图片 ');
  download.href = src;
  download.download = filename;
  download.append(el('b', null, '↓'));
  const close = el('button', 'cs-again', '关闭');
  close.type = 'button';
  const buttons = el('div', 'cs-actions');
  buttons.append(download, close);
  panel.append(image, el('p', 'cs-sheet-hint', '手机上长按图片，可以保存到相册或发给朋友。'), buttons);
  sheet.append(panel);

  const dismiss = () => {
    sheet.remove();
    document.removeEventListener('keydown', onKey);
  };
  const onKey = e => { if (e.key === 'Escape') dismiss(); };
  close.addEventListener('click', dismiss);
  sheet.addEventListener('click', e => { if (e.target === sheet) dismiss(); });
  document.addEventListener('keydown', onKey);
  document.body.append(sheet);
  close.focus();
}

function start() {
  answers = [];
  current = 0;
  renderQuestion();
  show('quiz');
}

root.querySelector('.cs-start').addEventListener('click', start);
back.addEventListener('click', () => {
  current -= 1;
  renderQuestion();
});

const shared = location.hash.match(/^#r=([0-5]{4})$/);
if (shared) renderResult([...shared[1]].map(Number), true);
