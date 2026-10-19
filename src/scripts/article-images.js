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
viewport.setAttribute('aria-label', '配图，放大后可上下左右滚动查看');
const enlarged = document.createElement('img');
viewport.append(enlarged);
actions.append(zoom, close);
dialog.append(actions, viewport);
document.body.append(dialog);
let trigger;

zoom.addEventListener('click', () => {
  const zoomed = viewport.classList.toggle('zoomed');
  zoom.textContent = zoomed ? '适应屏幕' : '放大';
  zoom.setAttribute('aria-pressed', String(zoomed));
});
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => trigger.focus({ preventScroll: true }));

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
    enlarged.src = image.currentSrc || image.src;
    enlarged.alt = image.alt;
    viewport.classList.remove('zoomed');
    zoom.textContent = '放大';
    zoom.setAttribute('aria-pressed', 'false');
    dialog.showModal();
    viewport.scrollTo(0, 0);
    close.focus();
  });
});
