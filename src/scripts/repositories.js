import { reducedMotion } from './env.js';

// 数字从 0 滚动到目标值
function countUp(el, target) {
  if (reducedMotion) { el.textContent = target; return; }
  const start = performance.now();
  const duration = 1400;
  const tick = now => {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 4)));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// 终端命令打字效果，GitHub 区块进入视口时开始
const typed = document.querySelector('.typed');
const githubSection = document.querySelector('.github-live');
let githubSeen = false;
let pendingRepoCount = null;
new IntersectionObserver((entries, observer) => {
  if (!entries[0].isIntersecting) return;
  observer.disconnect();
  githubSeen = true;
  const text = typed.dataset.text;
  if (reducedMotion) typed.textContent = text;
  else [...text].forEach((ch, i) => setTimeout(() => { typed.textContent += ch; }, 300 + i * 32));
  document.querySelectorAll('.stats [data-count]').forEach(el => {
    if (el.dataset.count) countUp(el, Number(el.dataset.count));
  });
  if (pendingRepoCount !== null) countUp(document.querySelector('#stat-repos'), pendingRepoCount);
}, { threshold: 0.3 }).observe(githubSection);

// GitHub 公开项目
const languageColors = { Python: '#3572A5', TypeScript: '#3178c6', JavaScript: '#f1e05a', Go: '#00ADD8', Rust: '#dea584', Shell: '#89e051', HTML: '#e34c26', Vue: '#41b883', Java: '#b07219', Swift: '#F05138', CSS: '#563d7c' };
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

fetch('https://api.github.com/users/Zhangs-11/repos?per_page=100&sort=updated').then(r => r.json()).then(repos => {
  const list = document.querySelector('#repo-list');
  const featured = repos.filter(repo => !repo.fork).sort((a, b) => (b.stargazers_count - a.stargazers_count) || (new Date(b.updated_at) - new Date(a.updated_at))).slice(0, 4);
  document.querySelector('#repo-count').textContent = `Repositories / ${repos.length}`;
  if (githubSeen) countUp(document.querySelector('#stat-repos'), repos.length);
  else pendingRepoCount = repos.length;
  list.innerHTML = featured.map((repo, i) => `<a class="repo-row" style="--i:${i}" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noreferrer"><span class="repo-index">${String(i + 1).padStart(2, '0')}</span><span><strong>${escapeHtml(repo.name)}</strong><small>${escapeHtml(repo.description || 'Kakarot 的公开实验与工具')}</small></span><span class="repo-meta"><i class="lang-dot" style="--lang:${languageColors[repo.language] || 'currentColor'}"></i>${escapeHtml(repo.language || '—')} · ★ ${repo.stargazers_count}</span><b>↗</b></a>`).join('');
}).catch(() => {
  document.querySelector('#repo-count').textContent = '';
  document.querySelector('#repo-list').innerHTML = '<p class="loading-line">GitHub 暂时没有返回数据，请直接访问个人主页。</p>';
});
