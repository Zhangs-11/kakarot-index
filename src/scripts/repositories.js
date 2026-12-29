import { reducedMotion } from './env.js';
import { rollOdometer } from './vernier.js';

// 机械滚轮计数器：数字按独立滚筒依次落位
function countUp(el, target) {
  rollOdometer(el, target, reducedMotion);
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

// GitHub 公开项目（优先展示 GitHub 主页置顶的 6 个核心代表仓库）
const languageColors = { Python: '#3572A5', TypeScript: '#3178c6', JavaScript: '#f1e05a', Go: '#00ADD8', Rust: '#dea584', Shell: '#89e051', HTML: '#e34c26', Vue: '#41b883', Java: '#b07219', Swift: '#F05138', CSS: '#563d7c' };
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pinnedOrder = ['spring-ai-agent-kit', 'agent-guard', 'agent-preview', 'agent-replay', 'agent-eval-lab', 'zs-skills'];
const fallbackRepos = [
  { name: 'spring-ai-agent-kit', html_url: 'https://github.com/Zhangs-11/spring-ai-agent-kit', description: 'Java 21 + Spring Boot 3.5 + Spring AI 1.0 企业级 Agent 后端护栏套件', language: 'Java', stargazers_count: 0 },
  { name: 'agent-guard', html_url: 'https://github.com/Zhangs-11/agent-guard', description: '零依赖 Python 生产级 Agent 运行时护栏：ReAct 熔断、MCP 权限与防 TOCTOU 审批', language: 'Python', stargazers_count: 0 },
  { name: 'agent-preview', html_url: 'https://github.com/Zhangs-11/agent-preview', description: '让远程 Agent 生成的网页，直接变成一个点开就能查看的预览链接。', language: 'Go', stargazers_count: 1 },
  { name: 'agent-replay', html_url: 'https://github.com/Zhangs-11/agent-replay', description: '单文件离线 Codex / Claude Code JSONL 会话回放与工具耗时分析', language: 'HTML', stargazers_count: 0 },
  { name: 'agent-eval-lab', html_url: 'https://github.com/Zhangs-11/agent-eval-lab', description: '零依赖离线 Codex JSONL 批量轨迹评测与自包含 HTML 报告', language: 'Python', stargazers_count: 0 },
  { name: 'zs-skills', html_url: 'https://github.com/Zhangs-11/zs-skills', description: '31 个可复用 Agent Skills，覆盖工程开发、代码审查、评测与内容创作。', language: 'Python', stargazers_count: 2 },
];

const renderRepos = items => {
  const list = document.querySelector('#repo-list');
  list.innerHTML = items.map((repo, i) => `<a class="repo-row" style="--i:${i}" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noreferrer"><span class="repo-index">${String(i + 1).padStart(2, '0')}</span><span><strong>${escapeHtml(repo.name)}</strong><small>${escapeHtml(repo.description || 'Kakarot 的公开实验与工具')}</small></span><span class="repo-meta"><i class="lang-dot" style="--lang:${languageColors[repo.language] || 'currentColor'}"></i>${escapeHtml(repo.language || '—')} · ★ ${repo.stargazers_count}</span><b>↗</b></a>`).join('');
};

fetch('https://api.github.com/users/Zhangs-11/repos?per_page=100&sort=updated')
  .then(r => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  })
  .then(repos => {
    const rank = name => {
      const idx = pinnedOrder.indexOf(name);
      return idx === -1 ? pinnedOrder.length : idx;
    };
    const featured = repos
      .filter(repo => !repo.fork)
      .sort((a, b) => (rank(a.name) - rank(b.name)) || (b.stargazers_count - a.stargazers_count) || (new Date(b.updated_at) - new Date(a.updated_at)))
      .slice(0, 6);
    document.querySelector('#repo-count').textContent = `Repositories / ${repos.length}`;
    if (githubSeen) countUp(document.querySelector('#stat-repos'), repos.length);
    else pendingRepoCount = repos.length;
    renderRepos(featured);
  })
  .catch(() => {
    document.querySelector('#repo-count').textContent = 'Featured / 06';
    renderRepos(fallbackRepos);
  });
