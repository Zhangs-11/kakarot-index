const dialog = document.createElement('dialog');
dialog.className = 'article-image-dialog';
dialog.setAttribute('aria-label', '文章配图大图');
const actions = document.createElement('div');
actions.className = 'article-image-actions';
const zoom = document.createElement('button');
zoom.type = 'button';
zoom.textContent = '放大';
const close = document.createElement('button');
close.type = 'button';
close.textContent = '关闭';
const viewport = document.createElement('div');
viewport.className = 'article-image-viewport';
viewport.tabIndex = 0;
viewport.setAttribute('role', 'region');
viewport.setAttribute('aria-label', '配图，滚轮缩放，放大后可使用滚动条或触摸滑动查看');
const enlarged = document.createElement('img');
viewport.append(enlarged);
actions.append(zoom, close);
dialog.append(actions, viewport);
document.body.append(dialog);
let trigger;
let pageY = 0;
let scale = 1;
let fitWidth = 0;

function setScale(value, x = viewport.clientWidth / 2, y = viewport.clientHeight / 2) {
  const previous = scale;
  scale = Math.min(4, Math.max(1, value));
  const left = viewport.scrollLeft;
  const top = viewport.scrollTop;
  enlarged.style.width = `${fitWidth * scale}px`;
  viewport.scrollLeft = (left + x) * scale / previous - x;
  viewport.scrollTop = (top + y) * scale / previous - y;
  zoom.textContent = scale > 1 ? '适应屏幕' : '放大';
  zoom.setAttribute('aria-pressed', String(scale > 1));
}

function fitImage() {
  fitWidth = Math.min(viewport.clientWidth, viewport.clientHeight * enlarged.naturalWidth / enlarged.naturalHeight);
  setScale(1);
  viewport.scrollTo(0, 0);
}
enlarged.addEventListener('load', fitImage);
window.addEventListener('resize', () => { if (dialog.open && enlarged.complete) fitImage(); });
viewport.addEventListener('wheel', event => {
  event.preventDefault();
  const bounds = viewport.getBoundingClientRect();
  const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1);
  setScale(scale * Math.exp(-delta * 0.002), event.clientX - bounds.left, event.clientY - bounds.top);
}, { passive: false });

zoom.addEventListener('click', () => {
  setScale(scale > 1 ? 1 : 2);
});
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  document.documentElement.classList.remove('article-image-open');
  document.body.style.removeProperty('--article-scroll-top');
  window.scrollTo({ top: pageY, behavior: 'instant' });
  trigger.focus({ preventScroll: true });
});

document.querySelectorAll('.article-body .prose img').forEach(image => {
  // 已经有链接的图片保留原有行为。
  if (image.closest('a')) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'article-image-button';
  button.setAttribute('aria-label', `查看大图：${image.alt}`);
  const hint = document.createElement('span');
  hint.textContent = '查看大图 ↗';
  image.replaceWith(button);
  button.append(image, hint);
  button.addEventListener('click', () => {
    trigger = button;
    pageY = window.scrollY;
    document.body.style.setProperty('--article-scroll-top', `${-pageY}px`);
    document.documentElement.classList.add('article-image-open');
    enlarged.src = image.currentSrc || image.src;
    enlarged.alt = image.alt;
    zoom.textContent = '放大';
    zoom.setAttribute('aria-pressed', 'false');
    dialog.showModal();
    if (enlarged.complete && enlarged.naturalWidth) fitImage();
    viewport.scrollTo(0, 0);
    close.focus();
  });
});
