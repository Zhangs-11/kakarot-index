// 打开页面时从 AIHOT 读取最新一期日报的导读和最近 7 天的精选动态，只在浏览器里显示，不保存
const BASE = 'https://aihot.news/api/v1';
const ITEMS = `${BASE}/items?mode=selected&window=7d&by=published&limit=100`;
const CATEGORIES = { 'ai-models': '模型', 'ai-products': '产品', industry: '行业', paper: '论文', tip: '教程', opinion: '观点' };
const root = document.querySelector('#daily');

// 外部内容一律用 textContent 写入；链接只接受 http(s)
const safeUrl = url => (typeof url === 'string' && /^https?:\/\//.test(url) ? url : null);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function link(href, text, className) {
  const a = el('a', className, text);
  a.href = href;
  a.target = '_blank';
  a.rel = 'noreferrer';
  return a;
}

function getJson(url) {
  return fetch(url, { headers: { Accept: 'application/json' } }).then(resp => {
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return resp.json();
  });
}

const zone = { timeZone: 'Asia/Shanghai' };
const dayKey = iso => new Date(iso).toLocaleDateString('sv-SE', zone);
const clock = iso => new Date(iso).toLocaleTimeString('zh-CN', { ...zone, hour: '2-digit', minute: '2-digit', hour12: false });
const dayTitle = iso => new Date(iso).toLocaleDateString('zh-CN', { ...zone, month: 'long', day: 'numeric' });
const weekday = iso => new Date(iso).toLocaleDateString('zh-CN', { ...zone, weekday: 'long' });

function leadNode(report) {
  const lead = el('section', 'daily-lead');
  const head = el('p', 'daily-lead-head');
  head.append(el('span', 'offering-kind', `今日导读 · ${report.date}`));
  const page = safeUrl(report.links?.aihot);
  if (page) head.append(link(page, '看完整日报 ↗', 'text-link'));
  lead.append(head, el('h2', null, report.lead.title));
  if (report.lead.leadParagraph) lead.append(el('p', null, report.lead.leadParagraph));
  return lead;
}

function itemNode(item) {
  const li = el('li', 'tl-item');
  li.dataset.category = item.category ?? '';
  li.append(el('time', 'tl-time', clock(item.publishedAt)));
  const card = el('article', 'tl-card');
  if (item.source?.name) card.append(el('p', 'tl-source', item.source.name));
  const aihot = safeUrl(item.links?.aihot);
  card.append(aihot ? link(aihot, item.title, 'tl-title') : el('h3', 'tl-title', item.title));
  if (item.summary) card.append(el('p', 'tl-summary', item.summary));
  const meta = el('p', 'tl-meta');
  if (CATEGORIES[item.category]) meta.append(el('span', 'tl-tag', CATEGORIES[item.category]));
  const original = safeUrl(item.links?.original);
  if (original) meta.append(link(original, '原文 ↗', 'tl-original'));
  card.append(meta);
  li.append(card);
  return li;
}

// 按北京时间的日期分组，接口已按发布时间倒序返回
function timelineNode(items) {
  const wrap = el('div', 'tl');
  const today = dayKey(new Date().toISOString());
  const groups = new Map();
  for (const item of items) {
    const key = dayKey(item.publishedAt);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  for (const [key, list] of groups) {
    const day = el('section', 'tl-day');
    const head = el('h2', 'tl-day-head');
    head.append(el('strong', null, dayTitle(list[0].publishedAt)), el('span', 'tl-day-meta', `${key === today ? '今天 · ' : ''}${weekday(list[0].publishedAt)} · `));
    const count = el('span', 'tl-day-count');
    head.lastChild.append(count);
    const ol = el('ol', 'tl-list');
    list.forEach(item => ol.append(itemNode(item)));
    day.append(head, ol);
    wrap.append(day);
  }
  return wrap;
}

function tabsNode(items, onPick) {
  const tabs = el('div', 'tl-tabs');
  tabs.setAttribute('role', 'tablist');
  const entries = [['', '全部', items.length], ...Object.entries(CATEGORIES).map(([key, label]) => [key, label, items.filter(item => item.category === key).length])];
  for (const [key, label, total] of entries) {
    if (!total) continue;
    const button = el('button', 'tl-tab');
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', String(key === ''));
    button.append(label, el('small', null, String(total)));
    button.addEventListener('click', () => {
      tabs.querySelectorAll('.tl-tab').forEach(tab => tab.setAttribute('aria-selected', String(tab === button)));
      onPick(key);
    });
    tabs.append(button);
  }
  return tabs;
}

// 切换分类时隐藏不属于该分类的条目，并更新每天的条数；某天没有条目时整天隐藏
function applyFilter(timeline, key) {
  for (const day of timeline.querySelectorAll('.tl-day')) {
    let shown = 0;
    for (const item of day.querySelectorAll('.tl-item')) {
      item.hidden = Boolean(key) && item.dataset.category !== key;
      if (!item.hidden) shown += 1;
    }
    day.querySelector('.tl-day-count').textContent = `${shown} 条`;
    day.hidden = shown === 0;
  }
}

function render(report, items) {
  root.replaceChildren();
  if (report?.lead?.title) root.append(leadNode(report));
  const timeline = timelineNode(items);
  const head = el('div', 'tl-head');
  const compact = el('button', 'brief-mode', '只看标题');
  compact.type = 'button';
  compact.setAttribute('aria-pressed', 'false');
  compact.addEventListener('click', () => {
    const active = timeline.classList.toggle('headlines');
    compact.setAttribute('aria-pressed', String(active));
    compact.textContent = active ? '展开摘要' : '只看标题';
  });
  head.append(el('h2', 'sub-heading', '最近 7 天 · 编辑精选'), compact, tabsNode(items, key => applyFilter(timeline, key)));
  root.append(head, timeline);
  applyFilter(timeline, '');
}

function fail() {
  root.replaceChildren();
  const box = el('p', 'empty-state', 'AIHOT 暂时没有返回内容，稍后刷新试试，或者直接去 ');
  box.append(link('https://aihot.news/daily', 'AIHOT 看今天的日报 ↗', 'text-link'));
  root.append(box);
}

// 一次最多返回 100 条，还有更多时按 cursor 继续读，直到读完 7 天
async function getAllItems() {
  const items = [];
  let url = ITEMS;
  for (;;) {
    const data = await getJson(url);
    items.push(...data.items);
    if (!data.page?.hasMore) return items;
    url = `${ITEMS}&cursor=${encodeURIComponent(data.page.nextCursor)}`;
  }
}

Promise.all([getJson(`${BASE}/dailies/latest`), getAllItems()])
  .then(([daily, items]) => render(daily.report, items))
  .catch(fail);
