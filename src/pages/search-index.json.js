import { getCollection } from 'astro:content';
import { getPublishedPosts } from '../lib/content';
import { columnName } from '../data/columns.js';
import { interviewCards, cardDomains, practiceUrl } from '../data/interview-cards.js';

// 构建期生成的全站轻量检索索引，供 ⌘K 命令面板离线秒搜
export async function GET() {
  const posts = await getPublishedPosts();
  const works = (await getCollection('works')).sort((a, b) => a.data.order - b.data.order);

  const pages = [
    { kind: '页面', title: '首页', desc: 'Kakarot Index · 个人项目、Agent 轨迹终端与最近笔记', url: '/', keywords: 'home index 首页' },
    { kind: '页面', title: 'AI 原理游乐场（15 个交互实验台）', desc: '直接动手玩 Attention、RoPE、采样、Tool Calling、MCP 权限过滤、RAG 切块、上下文桌面、ReAct 守卫、Workflow 选型、Agent Eval、多 Agent 审批与 Harness 源码横评', url: '/labs/', keywords: 'labs playground 实验台 互动 游乐场' },
    { kind: '页面', title: `面试闪卡道场（${interviewCards.length} 题 · 4 大领域分模块）`, desc: 'AI Agent、后端与分布式、操作系统与云原生、算法模板与系统设计 3D 翻牌闪卡 + 考前速览清单', url: '/cards/', keywords: 'cards interview flashcard 面试 闪卡 口播 错题 复习 后端 网络 分布式 算法 系统设计 java redis mysql k8s' },
    { kind: '页面', title: '系统学习地图', desc: '从 Transformer 到 Agent 原理的可视化学习路径与本地进度打卡', url: '/map/', keywords: 'map 地图 路径 进度' },
    { kind: '页面', title: '全部技术笔记', desc: 'AI 发展史、Agent 原理、源码拆解与新技术速览', url: '/blog/', keywords: 'blog notes 笔记 文章' },
    { kind: '页面', title: 'AI 日报', desc: '每日精选 AI 行业与技术动态时间线', url: '/daily/', keywords: 'daily news 日报 aihot' },
    { kind: '页面', title: '编程风格测试', desc: '20 道情景题测出你在 AI 时代的 16 种编程人格', url: '/coder-style/', keywords: 'coder style 测试 风格' },
    { kind: '页面', title: '作品与 Skills', desc: '开发工具、可复用 Agent Skills 与互动作品', url: '/works/', keywords: 'works tools skills 作品' },
    { kind: '页面', title: '关于 Kakarot', desc: 'AI Agent 开发者名片、技术栈、111 个已合并开源 PR', url: '/about/', keywords: 'about 简历 关于 kakarot' },
    { kind: '页面', title: '商业合作', desc: '交流与合作方式', url: '/collab/', keywords: 'collab 合作' },
  ];

  const labs = [
    { kind: '实验台', title: 'Tool Calling 链路与高危拦截实验台', desc: '切换正常提问与高危删除，一步步看模型、宿主与外部系统的职责边界', url: '/labs/#lab-tool-call', keywords: 'function calling tool 工具 安全拦截' },
    { kind: '实验台', title: 'MCP 握手、权限过滤与 JSON-RPC 实验台', desc: '切换 stdio 与 Streamable HTTP、勾选工具权限，看 tools/list 发现、Host 过滤与 tools/call 报文', url: '/labs/#lab-mcp', keywords: 'mcp stdio http json-rpc 权限过滤 tools/list tools/call' },
    { kind: '实验台', title: 'RAG 切块与 Overlap 重叠实验台', desc: '拖动 Chunk 大小与 Overlap 滑块，观察关键事实是否被切碎', url: '/labs/#lab-rag-chunk', keywords: 'rag chunk overlap 切块 知识库' },
    { kind: '实验台', title: '上下文窗口办公桌模拟器', desc: '16k 窗口爆满时对比截断、摘要折叠与长短期分层记忆', url: '/labs/#lab-context-window', keywords: 'context window memory 上下文 记忆 压缩' },
    { kind: '实验台', title: 'ReAct 循环、熔断守卫与结构化收口模拟器', desc: '切换正常排查、工具报错自纠、同参死循环熔断与结构化收口打回重交', url: '/labs/#lab-react-loop', keywords: 'react loop 循环 熔断 结构化输出 prompt cache 幂等' },
    { kind: '实验台', title: 'Workflow vs Agent 架构选型台', desc: '在 4 个真实业务场景中切换纯 Workflow、纯 Agent 与混合编排，对比可控性、灵活性与成本', url: '/labs/#lab-workflow-agent', keywords: 'workflow agent planning reflection 混合编排 架构选型' },
    { kind: '实验台', title: 'Agent Eval 可靠性与分层裁判实验台', desc: '调节单次成功率对比 pass@k 与 pass^k，并在真实陷阱 Case 下比较不同裁判方式', url: '/labs/#lab-eval', keywords: 'eval judge pass@k pass^k rubric 可观测性 评测' },
    { kind: '实验台', title: '多 Agent 拓扑与人机强制线审批沙盒', desc: '在 4 个业务场景中对比单 Agent、Router、Subagent 与 Supervisor，并演练需求升版 v2 时的 TOCTOU 强制线拦截', url: '/labs/#lab-multi-agent', keywords: 'multi-agent subagent handoff router supervisor hitl toctou checkpoint 审批 强制线' },
    { kind: '实验台', title: '6 维开源 Harness 源码横评与三层架构选型台', desc: '横向对比 DeepSeek dsh、OpenAI Codex、Claude Agent SDK、Gemini CLI、LangGraph/Spring AI 与企业托管平台', url: '/labs/#lab-harness', keywords: 'harness deepseek dsh codex claude gemini langgraph spring ai 源码拆解 三层架构' },
    { kind: '实验台', title: '注意力权重实验台（AttentionLab）', desc: '拖动滑块看点积、softmax 和加权求和怎么变化', url: '/labs/#lab-attention', keywords: 'attention qkv 注意力 softmax' },
    { kind: '实验台', title: '多头注意力实验台（HeadsLab）', desc: '切换单头与三头注意力，看模型怎么同时看清多层关系', url: '/labs/#lab-heads', keywords: 'multi-head 多头注意力' },
    { kind: '实验台', title: '位置编码钟面实验台（ClockLab）', desc: '拖动座位号，看不同频率的正弦余弦指针怎么唯一标记位置', url: '/labs/#lab-clock', keywords: 'positional encoding 位置编码 钟面' },
    { kind: '实验台', title: 'RoPE 旋转位置编码实验台（RopeLab）', desc: '拖动两个词的位置，看旋转角差值如何只依赖相对距离', url: '/labs/#lab-rope', keywords: 'rope 旋转位置编码 相对位置' },
    { kind: '实验台', title: '层归一化实验台（NormLab）', desc: '调整数值幅度，观察 LayerNorm 如何把分布稳住', url: '/labs/#lab-norm', keywords: 'layernorm 残差 层归一化' },
    { kind: '实验台', title: '温度与 Top-K 采样实验台（SampleLab）', desc: '调高调低温度、切换 Top-K，抽签 20 次看下一个词怎么变', url: '/labs/#lab-sample', keywords: 'temperature topk topp 采样 gpt' },
  ];

  const noteItems = posts.map(post => ({
    kind: `笔记 · ${columnName(post.data.column)}`,
    title: post.data.title,
    desc: post.data.description,
    url: `/blog/${post.id}/`,
    keywords: [...post.data.tags, ...post.data.takeaways, post.id].join(' '),
  }));

  const termItems = posts.flatMap(post =>
    post.data.terms.map(t => ({
      kind: '术语',
      title: t.term,
      desc: `${t.desc}（出自《${post.data.title}》）`,
      url: `/blog/${post.id}/`,
      keywords: `${t.term} ${t.desc} ${post.data.title}`,
    }))
  );

  const workItems = works.map(w => ({
    kind: w.data.category === 'skills' ? 'Skill' : '作品',
    title: w.data.name,
    desc: w.data.description,
    url: w.data.url,
    external: w.data.url.startsWith('http'),
    keywords: [w.data.kind, ...w.data.tags].join(' '),
  }));

  const domainName = id => cardDomains.find(d => d.id === id)?.name || '';
  const cardItems = interviewCards.map(c => ({
    kind: c.pitfall ? '易混闪卡' : '面试闪卡',
    title: c.q,
    desc: c.pitch[0],
    url: practiceUrl(c.id),
    keywords: `${domainName(c.domain)} ${c.topic} ${c.pitch.join(' ')} ${c.trap} 面试 闪卡 口播`,
  }));

  return new Response(
    JSON.stringify({ items: [...pages, ...labs, ...cardItems, ...noteItems, ...termItems, ...workItems] }),
    { headers: { 'Content-Type': 'application/json; charset=utf-8' } }
  );
}
