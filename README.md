<div align="center">

# 🐉 Kakarot Index

[简体中文](README.md) | [English](README.en.md)

**把 AI Agent 原理与开源 Harness 源码，做成能直接动手调参的漫画风交互图鉴。**

[![Live Site](https://img.shields.io/badge/Live_Demo-kakarotlab.pages.dev-ff570d?style=for-the-badge)](https://kakarotlab.pages.dev/)
[![Labs](https://img.shields.io/badge/Interactive_Labs-18_台实验-141311?style=for-the-badge)](https://kakarotlab.pages.dev/labs/)
[![Flashcards](https://img.shields.io/badge/3D_Flashcards-62_张闪卡-007268?style=for-the-badge)](https://kakarotlab.pages.dev/cards/)
[![Hot 100](https://img.shields.io/badge/Hot_100_Algo-25_题速查-246489?style=for-the-badge)](https://kakarotlab.pages.dev/algo/)

[**在线逛全站**](https://kakarotlab.pages.dev/) · [**工程作品与 PR**](https://kakarotlab.pages.dev/works/) · [**18 台交互实验室**](https://kakarotlab.pages.dev/labs/) · [**62 题 3D 闪卡道场**](https://kakarotlab.pages.dev/cards/) · [**Hot 100 手撕 25 题**](https://kakarotlab.pages.dev/algo/) · [**开源 Harness 源码拆解**](https://kakarotlab.pages.dev/blog/agent-harness-anatomy/) · [**关于我**](https://kakarotlab.pages.dev/about/)

</div>

---

## ✨ 为什么做这个项目？

很多 AI / Agent 教程满屏都是概念和公式，读完当下觉得“懂了”，隔两天面试一追问全忘光。

**Kakarot Index** 试图用一套**纯前端、零后端、漫画印刷风**的交互体验，彻底打破技术长文的“文字墙疲劳”：

- **🎮 18 张漫画卡带实验台（`/labs/`）**：不用配环境、不花一分钱 API 费用，直接在浏览器里演练 Agent 运行时/MCP/RAG、HTTP/1→3 队头阻塞与 SSE、Redis 分布式锁与缓存三灾、数据库 MVCC/乐观锁 409/PG 咨询锁及 Transformer 底层原理。
- **🃏 62 张真 3D 翻牌面试闪卡（`/cards/`）**：4 大领域 × 18 个模块（AI Agent / 后端与分布式 / 系统与云原生 / 算法与系统设计），支持快捷键盲刷（`Space` 翻牌 / `1` 重刷 / `2` 秒答）与考前折叠速览，每题提炼为**「3 句口播模板 + 避坑红线」**。
- **⚡ Hot 100 高频手撕 25 题速背卡（`/algo/`）**：按 5 大题型整理触发信号、10 行核心骨架与易错边界，支持本机打卡进度。
- **🖍️ 15 篇动画精读笔记 + 荧光笔速读（`/blog/`）**：每篇自带 **6 步 SVG 动画讲解播放器**、三道随堂 Quiz，正文顶部一键开启 **`🖍️ 荧光笔速读`** 高亮全部核心结论，1 分钟扫完几千字骨架。
- **🔍 全站 `⌘K` Agent 命令面板 + 本地进度打卡**：离线秒搜 150+ 术语、笔记、实验台、闪卡与手撕算法题，学习进度与答题成绩自动保存在本地浏览器。

---

## 📸 实机界面预览

<table>
  <tr>
    <td width="50%">
      <p align="center"><strong>龙珠漫画风交互首页（支持蓄力切场景与光绘画布）</strong></p>
      <img src="docs/screenshots/home-cover.png" alt="Kakarot Index 首页封面" />
    </td>
    <td width="50%">
      <p align="center"><strong>AI 原理游乐场 · 18 张漫画卡带单聚焦工作台</strong></p>
      <img src="docs/screenshots/labs-arcade.png" alt="AI 原理游乐场漫画卡带实验台" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <p align="center"><strong>面试闪卡道场 · 真 3D 立体翻牌与 3 句口播模板</strong></p>
      <img src="docs/screenshots/cards-3d.png" alt="3D 翻牌面试闪卡道场" />
    </td>
    <td width="50%">
      <p align="center"><strong>源码拆解精读页 · 6 步动画 + 一键荧光笔速读</strong></p>
      <img src="docs/screenshots/article-highlighter.png" alt="源码拆解与荧光笔速读模式" />
    </td>
  </tr>
</table>

---

## 🗺️ 完整交互学习矩阵（15 篇动画笔记 + 18 台实验 + 62 张闪卡 + 25 题手撕）

### 1. Agent 原理核心全 8 篇（`/blog/#agent`）

| 序号 | 精读笔记 | 配套交互实验台 | 核心覆盖 |
|---:|---|---|---|
| 01 | [模型怎么调用工具：Function Calling](https://kakarotlab.pages.dev/blog/function-calling/) | `ToolCallLab` | 选工具与执行分离、Schema 定义、宿主高危拦截 |
| 02 | [MCP：工具怎么统一接入](https://kakarotlab.pages.dev/blog/mcp/) | `McpLab` | `M×N → M+N`、stdio vs Streamable HTTP、权限过滤 |
| 03 | [Agent 怎么查知识库：RAG](https://kakarotlab.pages.dev/blog/rag/) | `RagChunkLab` | 切块与 Overlap、双塔粗排 + ReRank 精排、检索排障 |
| 04 | [记忆与上下文管理](https://kakarotlab.pages.dev/blog/agent-memory/) | `ContextWindowLab` | 16k 办公桌模拟、日志折叠、固定槽位摘要、长短期记忆 |
| 05 | [Agent 核心循环与 ReAct](https://kakarotlab.pages.dev/blog/react-loop/) | `ReactLoopLab` | 5 道死循环熔断守卫、结构化收口工具、哈希幂等键、Prompt Cache |
| 06 | [规划、反思与 Workflow](https://kakarotlab.pages.dev/blog/planning-workflow/) | `WorkflowVsAgentLab` | Workflow vs Agent 边界、Plan-and-Execute、混合状态机编排 |
| 07 | [Agent 评测与可观测性](https://kakarotlab.pages.dev/blog/agent-eval/) | `EvalLab` | 结果/轨迹/成本三维评测、分层裁判、`pass@k` vs `pass^k` 计算器 |
| 08 | [多 Agent 协作与人机协同](https://kakarotlab.pages.dev/blog/multi-agent-hitl/) | `MultiAgentLab` | 拆分四象限、Router/Supervisor/Subagent、版本强制线防 TOCTOU、Checkpoint 唤醒 |

### 2. 源码拆解专栏（`/blog/#source` · 持续连载）

| 序号 | 精读笔记 | 配套交互实验台 | 核心覆盖 |
|---:|---|---|---|
| 01 | [从框架到 Harness：拆解 4 大开源 Agent 运行时源码](https://kakarotlab.pages.dev/blog/agent-harness-anatomy/) | `HarnessLab` | L1 框架（Spring AI / LangGraph）≠ L2 Harness（DeepSeek `dsh` / OpenAI `codex-rs` / Claude Agent SDK / Gemini CLI）≠ L3 托管平台 |

### 3. 后端与网络交互实验（`/labs/` · 3 台）

| 序号 | 交互实验台 | 核心覆盖 |
|---:|---|---|
| 16 | [HTTP/1.1 → 3.0 队头阻塞与 SSE](https://kakarotlab.pages.dev/labs/#lab-http-stream) | 注入丢包对比应用层与 TCP 传输层队头阻塞、QUIC 独立流、Nginx 缓冲与 `ctx.Done()` 断连取消 |
| 17 | [Redis 分布式锁与缓存三灾](https://kakarotlab.pages.dev/labs/#lab-redis-lock) | Lua 验值防误删、Watchdog 自动续期、DB Fencing Token 兜底、缓存穿透/击穿/雪崩 DB QPS 攻防 |
| 18 | [MVCC 与并发锁冲突](https://kakarotlab.pages.dev/labs/#lab-db-lock) | RC vs RR ReadView 快照读、2 小时审批乐观锁 409、多副本 `pg_advisory_xact_lock` 事务咨询锁 |

### 4. Transformer 底层基础全 6 篇（`/blog/#history`）

| 序号 | 精读笔记 | 配套交互实验台 |
|---:|---|---|
| 01 | [Transformer 到底解决了什么问题](https://kakarotlab.pages.dev/blog/transformer-what-problem/) | 6 步动画讲解 |
| 02 | [注意力分数：Q、K、V](https://kakarotlab.pages.dev/blog/attention-qkv/) | `AttentionLab`（点积与 Softmax 滑块） |
| 03 | [多头注意力](https://kakarotlab.pages.dev/blog/multi-head-attention/) | `HeadsLab`（单头 vs 三头分工对比） |
| 04 | [位置编码与 RoPE](https://kakarotlab.pages.dev/blog/positional-encoding/) | `ClockLab` + `RopeLab`（正弦钟面 & 旋转夹角） |
| 05 | [残差、层归一化与 FFN](https://kakarotlab.pages.dev/blog/transformer-layer/) | `NormLab`（分布稳定实验） |
| 06 | [GPT 解码器与预测下一个词](https://kakarotlab.pages.dev/blog/gpt-decoder/) | `SampleLab`（温度与 Top-K 抽签） |

### 5. 更多互动模块

- **🃏 [全栈 AI 面试闪卡道场](https://kakarotlab.pages.dev/cards/)**：62 张分领域 3D 闪卡，覆盖 AI Agent 工程（21）、后端与分布式（23）、系统与云原生（8）与算法系统设计（10）。
- **⚡ [Hot 100 高频手撕 25 题速背卡](https://kakarotlab.pages.dev/algo/)**：触发信号 + 10 行核心骨架 + 易错边界 + 本地刷题打卡。
- **🧭 [系统学习地图](https://kakarotlab.pages.dev/map/)**：串联 4 专栏笔记与全栈后端通关入口，本地自动统计已读进度与 Quiz 成绩。
- **🧪 [AI 时代编程风格测试](https://kakarotlab.pages.dev/coder-style/)**：20 道情景题测出你的 16 种编程人格。
- **📰 [AI 日报 & Codex 重置监控](https://kakarotlab.pages.dev/daily/)**：实时拉取 [AIHOT](https://aihot.news) 精选动态与月历重置记录。

---

## 🚀 本地运行与部署

环境要求：**Node.js 22**（仓库根目录已通过 `.node-version` 固定）。

```bash
git clone https://github.com/Zhangs-11/kakarot-index.git
cd kakarot-index
npm install
npm run dev      # 启动本地开发预览 http://localhost:4321
npm run build    # 构建纯静态产物到 dist/（可直接部署 Cloudflare Pages / Vercel / GitHub Pages）
```

<details>
<summary><strong>🛠️ 开发者维护与二次扩展说明（点击展开）</strong></summary>

### 1. 新增一篇交互式笔记
在 `src/content/blog/` 下新建 `.mdx` 文件（`column` 可选 `history` / `agent` / `source` / `brief`），正文可直接免 import 使用内置学习组件：
- `<Explainer name="xxx" />`：对应 `src/data/explainers/<name>.js`（并在 `src/data/explainers/index.js` 注册）
- `<Think q="...">...</Think>` / `<Confusing q="...">...</Confusing>`
- `<Quiz q="..." options={[...]} answer={0}>解析</Quiz>`
- `<ToolCallLab />` 等 18 个实验台组件位于 `src/components/learn/`，并在 `src/pages/labs.astro` 与 `src/pages/blog/[id].astro` 注册

### 2. 新增面试闪卡
直接编辑 `src/data/interview-cards.js`，`/cards/` 3D 闪卡道场、全站 `⌘K` 随机面试题与 `/search-index.json` 会在构建期自动同步。

### 3. 生成微信/社交 OG 分享图
新增笔记后运行：
```bash
python3 work/render-og-posts.py
```
会自动为缺失封面的文章在 `public/og/blog/` 生成 1200×630 分享卡片图。

### 4. 静态缓存策略
`public/_headers` 为 `/_astro/*` 带内容指纹的静态资源启用长期不可变缓存，HTML 页面保持即时更新。

</details>

---

## 🤝 交流与支持

如果这些交互实验台、源码拆解或 3D 面试闪卡帮你在学习或面试中省了时间，欢迎点一颗 **⭐ Star** 支持一下！也欢迎提 Issue / PR 一起补充更多交互实验或开源 Agent Harness 拆解。

- 个人主页：https://kakarotlab.pages.dev/
- 公众号：**卡卡罗特学AI**
- Agent Skills 合集：[Zhangs-11/zs-skills](https://github.com/Zhangs-11/zs-skills)
