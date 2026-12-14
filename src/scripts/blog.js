// 文章页按栏目筛选；选中的栏目写在网址 # 后面，文章页顶部的栏目名可以直接链接过来
const root = document.querySelector('#blog-columns');
const tabs = root.querySelectorAll('.tl-tab');
const intros = root.querySelectorAll('.column-intro');
const list = document.querySelector('.post-list');
const rows = [...document.querySelectorAll('.post-list > li')];
const empty = document.querySelector('.column-empty');
const hasPosts = Boolean(list);

function pick(column) {
  tabs.forEach(tab => tab.setAttribute('aria-selected', String(tab.dataset.column === column)));
  intros.forEach(intro => { intro.hidden = intro.dataset.column !== column; });
  // 选中具体系列栏目时按 NO.01 → NO.08 顺序排；切回「全部」时恢复最新优先顺序
  if (list) {
    const ordered = [...rows].sort((a, b) => {
      if (column) {
        const ao = a.dataset.order ? Number(a.dataset.order) : Infinity;
        const bo = b.dataset.order ? Number(b.dataset.order) : Infinity;
        if (ao !== bo) return ao - bo;
      }
      return Number(a.dataset.index) - Number(b.dataset.index);
    });
    ordered.forEach(row => list.appendChild(row));
  }
  let visible = 0;
  rows.forEach(row => {
    row.hidden = Boolean(column) && row.dataset.column !== column;
    if (!row.hidden) visible += 1;
  });
  // 全部文章为空时，列表组件自己会显示空状态
  empty.hidden = !hasPosts || visible > 0;
  history.replaceState(null, '', column ? `#${column}` : location.pathname);
}

tabs.forEach(tab => tab.addEventListener('click', () => pick(tab.dataset.column)));

const initial = location.hash.slice(1);
if ([...tabs].some(tab => tab.dataset.column === initial && initial)) pick(initial);

const layouts = root.querySelectorAll('[data-layout]');
layouts.forEach(button => button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') === 'true') return;
  const switchLayout = () => layouts.forEach(option => option.setAttribute('aria-pressed', String(button === option)));
  if (document.startViewTransition && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    document.startViewTransition(switchLayout);
  } else switchLayout();
}));
