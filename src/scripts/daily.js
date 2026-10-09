// 打开页面时从 AIHOT 读取最新一期日报，只在浏览器里显示，不保存
const API = 'https://aihot.news/api/v1/dailies/latest';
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

const beijing = iso => new Date(iso).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });

function itemNode(item, index) {
  const li = el('li', 'daily-item');
  const aihot = safeUrl(item.links?.aihot);
  const original = safeUrl(item.links?.original);
  const title = aihot ? link(aihot, item.title, 'daily-title') : el('strong', 'daily-title', item.title);
  li.append(el('span', 'daily-index', String(index).padStart(2, '0')));
  const body = el('div', 'daily-body');
  body.append(title);
  if (item.summary) body.append(el('p', 'daily-summary', item.summary));
  const meta = el('p', 'daily-meta');
  if (item.source?.name) meta.append(el('span', null, item.source.name));
  if (original) meta.append(link(original, '原文 ↗', 'daily-original'));
  body.append(meta);
  li.append(body);
  return li;
}

function render(report) {
  root.replaceChildren();
  const head = el('div', 'daily-head');
  head.append(el('p', 'daily-date', `${report.date} · 收录 ${beijing(report.windowStart)} 至 ${beijing(report.windowEnd)}`));
  const page = safeUrl(report.links?.aihot);
  if (page) head.append(link(page, '在 AIHOT 查看本期 ↗', 'text-link'));
  root.append(head);

  if (report.lead?.title) {
    const lead = el('div', 'daily-lead');
    lead.append(el('p', 'offering-kind', '今日头条'), el('h2', null, report.lead.title));
    if (report.lead.leadParagraph) lead.append(el('p', null, report.lead.leadParagraph));
    root.append(lead);
  }

  let index = 0;
  for (const section of report.sections ?? []) {
    if (!section.items?.length) continue;
    const block = el('section', 'daily-section');
    block.append(el('h2', 'sub-heading', section.label));
    const list = el('ol', 'daily-list');
    for (const item of section.items) list.append(itemNode(item, ++index));
    block.append(list);
    root.append(block);
  }

  if (report.flashes?.length) {
    const block = el('section', 'daily-section');
    block.append(el('h2', 'sub-heading', '快讯'));
    const list = el('ul', 'daily-flashes');
    for (const flash of report.flashes) {
      const li = el('li');
      if (flash.publishedAt) li.append(el('time', null, beijing(flash.publishedAt)));
      const href = safeUrl(flash.links?.aihot);
      li.append(href ? link(href, flash.title) : el('span', null, flash.title));
      if (flash.source?.name) li.append(el('small', null, flash.source.name));
      list.append(li);
    }
    block.append(list);
    root.append(block);
  }
}

function fail() {
  root.replaceChildren();
  const box = el('p', 'empty-state', 'AIHOT 暂时没有返回日报，稍后刷新试试，或者直接去 ');
  box.append(link('https://aihot.news/daily', 'AIHOT 看今天的日报 ↗', 'text-link'));
  root.append(box);
}

fetch(API, { headers: { Accept: 'application/json' } })
  .then(resp => {
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return resp.json();
  })
  .then(data => render(data.report))
  .catch(fail);
