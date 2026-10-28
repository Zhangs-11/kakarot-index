const root = document.querySelector('#reset-content');
const status = document.querySelector('#reset-status');
const interval = 10 * 60 * 1000;
let etag;
let snapshot;
let selectedDay;
let visibleMonth;
const cacheKey = 'kakarot:codex-resets:v1';
let storageWarning = '';

function saveCache(nextRequestAt) {
  try {
    localStorage.setItem(cacheKey, JSON.stringify({ snapshot, etag, nextRequestAt }));
  } catch {
    storageWarning = '浏览器无法保存记录，下次打开仍需联网读取。';
  }
}

const beijingDay = value => new Date(value).toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' });
const eventDay = event => event.occurredOn || beijingDay(event.confirmedAt || event.createdAt);
const moveMonth = (month, offset) => {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + offset, 1)).toISOString().slice(0, 7);
};

const formatTime = value => value ? new Date(value).toLocaleString('zh-CN', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hour12: false,
}) : '暂无核对时间';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function sourceLink(url, text) {
  const node = el('a', 'text-link', text);
  if (typeof url !== 'string' || !/^https?:\/\//.test(url)) return el('span', '', text);
  node.href = url;
  node.target = '_blank';
  node.rel = 'noreferrer';
  return node;
}

function stateOf(event) {
  return event.presentation?.status ?? event.status;
}

function stateLabel(event) {
  if (stateOf(event) === 'confirmed') {
    return event.confirmationBasis === 'source_post' ? 'Tibo 已确认' : event.confirmationBasis === 'receipt_review' ? '已有账户到账核实' : '已确认';
  }
  return { announced: '已预告', in_progress: '进行中', expired_unconfirmed: '预计时间已过 · 尚未确认', likely_completed: '推测已生效 · 尚未确认' }[stateOf(event)] ?? '状态待核实';
}

function eventCard(event) {
  const card = el('article', 'reset-card');
  const meta = el('div', 'reset-meta');
  const badge = el('span', 'reset-badge', stateLabel(event));
  badge.dataset.state = stateOf(event);
  meta.append(badge, el('span', '', event.displayLabel || '重置形式未明确'));
  card.append(meta, el('h3', '', event.title));
  const facts = el('dl', 'reset-facts');
  const fact = (name, value) => {
    const row = el('div');
    row.append(el('dt', '', name), el('dd', '', value));
    facts.append(row);
  };
  fact('记录更新', formatTime(event.updatedAt));
  fact('日历归属', event.occurredOn ? `${event.occurredOn} · 核实日期` : event.confirmedAt ? `${eventDay(event)} · 确认帖日期` : `${eventDay(event)} · 预告日期`);
  if (event.confirmedAt) fact('确认帖时间', `${formatTime(event.confirmedAt)}（非精确到账时间）`);
  if (event.occurredOn) fact('核实日期', event.occurredOn);
  fact('适用范围', event.presentation?.scopeLabel || '原帖未明确说明');
  if (event.presentation?.productsZh) fact('适用产品', event.presentation.productsZh);
  if (stateOf(event) !== 'confirmed' && event.schedule) fact('公告预计时间', `${event.schedule.label}${event.presentation?.timeInferred ? '（含时间推断）' : ''}`);
  if (stateOf(event) !== 'confirmed' && event.estimate) fact('AIHOT 估计', `${event.estimate.label}；${event.estimate.reason}（非到账确认）`);
  card.append(facts);
  if (event.confirmationBasis === 'receipt_review') card.append(el('p', 'reset-note', '人工核实仅说明已核实的账户收到，不代表全部用户到账。'));
  if (event.posts.length) {
    const details = el('details', 'reset-sources');
    details.append(el('summary', '', `公告原帖 · ${event.posts.length} 条`));
    for (const post of event.posts) {
      const entry = el('div', 'reset-post');
      entry.append(el('p', 'reset-note', `${post.stage} · ${formatTime(post.publishedAt)}`), el('blockquote', '', post.text || post.originalText), sourceLink(post.url, '查看原帖 ↗'));
      details.append(entry);
    }
    card.append(details);
  }
  return card;
}

function calendarNode(data) {
  const today = beijingDay(new Date());
  selectedDay ??= today;
  visibleMonth ??= selectedDay.slice(0, 7);
  const days = new Map();
  for (const event of data.events) {
    const key = eventDay(event);
    if (!days.has(key)) days.set(key, []);
    days.get(key).push(event);
  }
  const dates = [...days.keys()].sort();
  const firstMonth = [today, dates[0] || today].sort()[0].slice(0, 7);
  const lastMonth = [today, dates.at(-1) || today].sort().at(-1).slice(0, 7);
  visibleMonth = visibleMonth < firstMonth ? firstMonth : visibleMonth > lastMonth ? lastMonth : visibleMonth;
  if (!selectedDay.startsWith(visibleMonth)) selectedDay = `${visibleMonth}-01`;

  const section = el('section', 'reset-calendar-section');
  section.setAttribute('aria-label', '重置日历');
  section.append(el('h2', 'sub-heading', '重置日历'), el('p', 'reset-note', '切换月份，点选日期查看当天记录。已确认记录按核实日期或确认帖日期归档，未确认记录按预告日期归档。'));
  const layout = el('div', 'reset-calendar-layout');
  const calendar = el('div', 'reset-calendar');
  const toolbar = el('div', 'reset-calendar-toolbar');
  const heading = el('h3');
  heading.id = 'reset-month';
  heading.setAttribute('aria-live', 'polite');
  const controls = el('div', 'reset-calendar-controls');
  const previous = el('button', '', '←');
  previous.setAttribute('aria-label', '上个月');
  const current = el('button', '', '本月');
  current.setAttribute('aria-label', '回到本月');
  const next = el('button', '', '→');
  next.setAttribute('aria-label', '下个月');
  [previous, current, next].forEach(button => { button.type = 'button'; controls.append(button); });
  toolbar.append(heading, controls);
  const count = el('p', 'reset-calendar-count');
  const weekdays = el('div', 'reset-weekdays');
  weekdays.setAttribute('aria-hidden', 'true');
  for (const label of ['一', '二', '三', '四', '五', '六', '日']) weekdays.append(el('span', '', label));
  const grid = el('div', 'reset-calendar-grid');
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-labelledby', 'reset-month');
  const legend = el('div', 'reset-calendar-legend');
  for (const [kind, label] of [['reset', '重置已确认'], ['credit', '发卡已确认'], ['pending', '尚未确认']]) {
    const item = el('span', '', label);
    item.dataset.kind = kind;
    legend.append(item);
  }
  calendar.append(toolbar, count, weekdays, grid, legend, el('p', 'reset-note', `可查记录自 ${dates[0] || '暂无'} 起；空白日期表示无已收录记录。`));
  const detail = el('section', 'reset-day-detail');
  detail.setAttribute('aria-label', '选中日期的记录');
  const detailHeading = el('h3');
  const announcement = el('p', 'reset-note');
  announcement.setAttribute('role', 'status');
  const list = el('div', 'reset-list');
  detail.append(detailHeading, announcement, list);
  layout.append(calendar, detail);
  section.append(layout);

  function selectDay(key) {
    selectedDay = key;
    grid.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.day === key)));
    detailHeading.textContent = `${key.replaceAll('-', ' / ')}${key === today ? ' · 今天' : ''}`;
    const events = days.get(key) || [];
    announcement.textContent = `${events.length} 条记录`;
    list.replaceChildren(...events.map(eventCard));
    if (!events.length) list.append(el('p', 'reset-day-empty', '这一天暂无已收录的重置或发卡记录。可以点选有标记的日期，或切换月份查看历史。'));
  }

  function showMonth() {
    const [year, month] = visibleMonth.split('-').map(Number);
    heading.textContent = `${year} 年 ${month} 月`;
    previous.disabled = visibleMonth <= firstMonth;
    next.disabled = visibleMonth >= lastMonth;
    const events = data.events.filter(event => eventDay(event).startsWith(visibleMonth));
    count.textContent = `本月 ${events.length} 条记录 · ${events.filter(event => stateOf(event) === 'confirmed').length} 条已确认 · ${events.filter(event => stateOf(event) !== 'confirmed').length} 条未确认`;
    grid.replaceChildren();
    const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
    for (let i = 0; i < offset; i++) {
      const blank = el('span', 'reset-day-blank');
      blank.setAttribute('aria-hidden', 'true');
      grid.append(blank);
    }
    const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
    for (let day = 1; day <= length; day++) {
      const key = `${visibleMonth}-${String(day).padStart(2, '0')}`;
      const records = days.get(key) || [];
      const button = el('button', 'reset-day');
      button.type = 'button';
      button.dataset.day = key;
      button.setAttribute('aria-label', `${key}${key === today ? '，今天' : ''}，${records.length ? records.map(event => `${event.displayLabel || '重置'}，${stateLabel(event)}`).join('；') : '无已收录记录'}`);
      button.setAttribute('aria-controls', 'reset-date-records');
      if (key === today) button.setAttribute('aria-current', 'date');
      button.append(el('span', 'reset-day-number', String(day)));
      if (records.length) {
        const marks = el('span', 'reset-day-marks');
        for (const kind of new Set(records.map(event => stateOf(event) !== 'confirmed' ? 'pending' : event.type === 'reset_credit' ? 'credit' : 'reset'))) {
          const dot = el('i');
          dot.dataset.kind = kind;
          marks.append(dot);
        }
        marks.setAttribute('aria-hidden', 'true');
        const label = records.every(event => event.type === 'reset_credit') ? '发卡' : records.every(event => event.type === 'direct_reset') ? '重置' : '多项';
        button.append(marks, el('span', 'reset-day-label', `${label}${records.length > 1 ? ` ×${records.length}` : ''}`));
      }
      button.addEventListener('click', () => selectDay(key));
      grid.append(button);
    }
    selectDay(selectedDay);
  }
  list.id = 'reset-date-records';
  function changeMonth(offset) {
    visibleMonth = moveMonth(visibleMonth, offset);
    selectedDay = dates.filter(key => key.startsWith(visibleMonth)).at(-1) || `${visibleMonth}-01`;
    showMonth();
  }
  previous.addEventListener('click', () => changeMonth(-1));
  next.addEventListener('click', () => changeMonth(1));
  current.addEventListener('click', () => { visibleMonth = today.slice(0, 7); selectedDay = today; showMonth(); });
  showMonth();
  return section;
}

function render(data) {
  const fragment = document.createDocumentFragment();
  const health = { healthy: '监控正常', delayed: '监控延迟', attention: '部分内容待核实', unknown: '监控状态未知' }[data.monitor?.status] ?? '监控状态未知';
  const overview = el('section', 'reset-overview');
  overview.append(el('p', 'offering-kind', health), el('h2', '', '最近一次完整核对'), el('p', 'reset-checked', formatTime(data.checkedAt)));
  if (data.monitor?.status !== 'healthy') overview.append(el('p', 'reset-note', '当前记录可能不完整，请留意最后核对时间。'));
  const pending = data.events.filter(event => ['announced', 'in_progress', 'expired_unconfirmed'].includes(stateOf(event)));
  overview.append(el('p', 'reset-note', pending.length ? `有 ${pending.length} 条预告或进行中的记录尚待确认，详见下方。` : '当前记录中没有待生效的新预告；未确认的历史记录请查看下方状态。'));
  fragment.append(overview, calendarNode(data));
  root.replaceChildren(fragment);
}

// 使用条件请求读取当前快照；每次替换记录，以反映上游更正和撤回。
async function refresh() {
  let delay = interval;
  let failureMessage;
  try {
    const response = await fetch('https://aihot.news/api/v1/codex-resets', {
      headers: { Accept: 'application/json', ...(etag ? { 'If-None-Match': etag } : {}) },
      signal: AbortSignal.timeout(20000),
    });
    const retryAfter = Number(response.headers.get('Retry-After'));
    if (response.status === 429 && retryAfter > 0) {
      delay = retryAfter * 1000;
      failureMessage = `AIHOT 历史接口限制频繁读取，将在约 ${Math.ceil(retryAfter / 60)} 分钟后自动重试。${snapshot ? '下方保留上次读取的记录。' : '也可以通过页尾链接前往 AIHOT 查看。'}`;
    } else if (Number.isFinite(retryAfter)) delay = Math.max(interval, retryAfter * 1000);
    if (response.status !== 304) {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      render(data);
      snapshot = data;
      etag = response.headers.get('ETag');
    }
    status.textContent = '每 10 分钟自动检查更新 · 时间均为北京时间';
  } catch {
    status.textContent = failureMessage || (snapshot ? '更新失败，当前显示上次读取的记录，稍后自动重试。' : '暂时无法读取 AIHOT，稍后自动重试。也可以前往 AIHOT 查看原始记录。');
  } finally {
    saveCache(Date.now() + delay);
    if (storageWarning) status.textContent += ` ${storageWarning}`;
    root.setAttribute('aria-busy', 'false');
    window.setTimeout(refresh, delay);
  }
}
function start() {
  let nextRequestAt = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey) || 'null');
    if (saved) {
      if (!Number.isFinite(saved.nextRequestAt)) throw new Error('Invalid cache time');
      if (saved.snapshot) {
        if (!Array.isArray(saved.snapshot.events)) throw new Error('Invalid cache records');
        render(saved.snapshot);
        snapshot = saved.snapshot;
        etag = typeof saved.etag === 'string' ? saved.etag : undefined;
      }
      nextRequestAt = saved.nextRequestAt;
    }
  } catch {
    storageWarning = '浏览器记录无法读取，本次将重新联网获取。';
  }
  const wait = Math.max(0, nextRequestAt - Date.now());
  if (snapshot) status.textContent = '已显示浏览器保存的记录；以页面核对时间为准，后台按接口允许的时间更新。';
  if (wait > 0) {
    if (!snapshot) status.textContent = `尚无浏览器记录，约 ${Math.ceil(wait / 60000)} 分钟后按接口限制重新读取。`;
    root.setAttribute('aria-busy', 'false');
    window.setTimeout(refresh, wait);
  } else refresh();
}
start();
