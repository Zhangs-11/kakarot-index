// Agent 原理第 2 篇「MCP」的动画讲解
import { C, text, title, note, box, stroke, mark, pill, card } from './draw.js';

export default {
  title: 'MCP 怎么把工具接入标准化，两分钟看一遍',
  steps: [
    {
      title: 'M × N 爆炸',
      duration: 9000,
      caption: '有了 Function Calling 以后，每个 Agent 应用都要自己写一遍接数据库、接 GitHub、接飞书的适配代码。M 个应用乘以 N 个工具，重复造轮子。',
      svg: `${title('没有统一协议：M × N 适配地狱')}
        ${['Claude', 'Codex', '自研App'].map((n, i) => `<g class="in" style="--d:${0.2 + i * 0.15}s">${box(36, 76 + i * 52, 98, 36)}${text(85, 99 + i * 52, n, { size: 13 })}</g>`).join('')}
        ${['GitHub', '数据库', '飞书'].map((n, i) => `<g class="in" style="--d:${0.2 + i * 0.15}s">${box(346, 76 + i * 52, 98, 36)}${text(395, 99 + i * 52, n, { size: 13 })}</g>`).join('')}
        ${[0, 1, 2].flatMap(a => [0, 1, 2].map(b => stroke(`M136 ${94 + a * 52} L344 ${94 + b * 52}`, C.orange, { delay: 0.9 + (a * 3 + b) * 0.12, width: 1.4 }))).join('')}
        ${note(252, '3 个应用 × 3 个工具 = 写 9 套私有胶水代码', { d: 2.6, fill: C.orange, size: 14 })}
        ${note(280, '换一个宿主，所有工具全得重接一遍', { d: 3.3, size: 13 })}`,
    },
    {
      title: 'USB-C 思路',
      duration: 9000,
      caption: 'MCP 就像 AI 世界的 USB-C 接口。每个宿主只要说一次 MCP 协议，每个工具只要实现一次 MCP Server，复杂度从 M 乘 N 降成 M 加 N。',
      svg: `${title('MCP：从 M × N 变成 M + N')}
        ${['Claude', 'Codex', '自研App'].map((n, i) => `<g class="in" style="--d:${0.2 + i * 0.15}s">${box(30, 76 + i * 52, 92, 36)}${text(76, 99 + i * 52, n, { size: 13 })}</g>${stroke(`M124 ${94 + i * 52} L190 146`, C.lime, { delay: 0.8 + i * 0.15, width: 2 })}`).join('')}
        <g class="pop" style="--d:1.2s">${box(192, 114, 96, 64, `stroke="${C.lime}" fill="rgba(215,255,58,.12)"`)}${text(240, 144, 'MCP', { size: 19, fill: C.lime })}${text(240, 165, '统一协议', { size: 12, fill: C.ink, weight: 500 })}</g>
        ${['GitHub', '数据库', '飞书'].map((n, i) => `${stroke(`M290 146 L356 ${94 + i * 52}`, C.violet, { delay: 1.6 + i * 0.15, width: 2 })}<g class="in" style="--d:${1.7 + i * 0.15}s">${box(358, 76 + i * 52, 92, 36)}${text(404, 99 + i * 52, n, { size: 13 })}</g>`).join('')}
        ${note(252, '应用写一次 Client，工具写一次 Server，互相即插即用', { d: 2.6, fill: C.lime, size: 14 })}
        ${note(280, '协议底层基于 JSON-RPC 2.0 通信', { d: 3.3, size: 13 })}`,
    },
    {
      title: '三个角色',
      duration: 9000,
      caption: 'MCP 里有三个核心角色：Host 是用户直接用的主程序，Client 是 Host 内部负责维持连接的协议客户端，Server 是真正把工具暴露出来的服务端。',
      svg: `${title('MCP 架构三角色')}
        <g class="in" style="--d:.3s">${box(28, 70, 248, 134, `stroke="${C.amber}"`)}${text(152, 96, 'Host（宿主应用）', { size: 15, fill: C.amber })}${text(152, 118, '如 Claude Code / IDE / Agent 平台', { size: 12, fill: C.dim, weight: 500 })}</g>
        <g class="pop" style="--d:1.0s">${box(48, 134, 96, 52, `stroke="${C.lime}" fill="rgba(215,255,58,.08)"`)}${text(96, 158, 'Client A', { size: 13, fill: C.lime })}${text(96, 176, '1 对 1 连接', { size: 11, fill: C.dim, weight: 500 })}</g>
        <g class="pop" style="--d:1.3s">${box(160, 134, 96, 52, `stroke="${C.lime}" fill="rgba(215,255,58,.08)"`)}${text(208, 158, 'Client B', { size: 13, fill: C.lime })}${text(208, 176, '1 对 1 连接', { size: 11, fill: C.dim, weight: 500 })}</g>
        ${stroke('M278 120 H322', C.violet, { delay: 1.8, width: 2 })}
        ${stroke('M278 172 H322', C.violet, { delay: 2.0, width: 2 })}
        <g class="in" style="--d:2.1s">${box(326, 94, 126, 48, `stroke="${C.violet}"`)}${text(389, 123, 'MCP Server 1', { size: 13, fill: C.violet })}</g>
        <g class="in" style="--d:2.3s">${box(326, 150, 126, 48, `stroke="${C.violet}"`)}${text(389, 179, 'MCP Server 2', { size: 13, fill: C.violet })}</g>
        ${note(244, '一个 Host 可以同时连多个 Server，集中管权限和路由', { d: 3.0, size: 14 })}
        ${note(274, 'Server 可暴露三样东西：Tools、Resources、Prompts', { d: 3.6, fill: C.lime, size: 13 })}`,
    },
    {
      title: '两种传输',
      duration: 9500,
      caption: 'Client 和 Server 怎么传消息？常用两种方式：本地工具走 stdio，通过标准输入输出直接对话；远程服务走 Streamable HTTP，跨机器共享和鉴权。',
      svg: `${title('两种传输：stdio vs Streamable HTTP')}
        ${card(28, 72, 202, 136, C.lime, 'stdio（本地）', '宿主拉起子进程，走 stdin/stdout', '零端口、极快、适合本机文件/CLI', { d: 0.4 })}
        ${card(250, 72, 202, 136, C.violet, 'Streamable HTTP', '远程 HTTP 端点，支持 SSE 流式', '可跨机器共享、集中鉴权与审计', { d: 1.4 })}
        ${note(246, '本机个人工具优先 stdio，团队共享或云端服务用 HTTP', { d: 2.6, fill: C.ink, size: 14 })}
        ${note(276, '协议内容完全一样，换传输层不用重写工具逻辑', { d: 3.3, size: 13 })}`,
    },
    {
      title: '发现与调用',
      duration: 9000,
      caption: '跑起来分两步：连上以后先发 tools/list 拿到工具清单并转给模型；模型用 Function Calling 选定工具后，Client 再发 tools/call 让 Server 执行。',
      svg: `${title('完整链路：先发现，再调用')}
        ${pill(32, 82, '1. 发现 tools/list', { color: C.amber, d: 0.4, w: 148 })}
        ${text(194, 100, 'Client 向 Server 拉取所有工具的 schema', { size: 13, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 0.7 })}
        ${pill(32, 132, '2. 选工具 FC', { color: C.lime, d: 1.5, w: 148 })}
        ${text(194, 150, '宿主把清单塞给模型，模型输出调用指令', { size: 13, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 1.8 })}
        ${pill(32, 182, '3. 执行 tools/call', { color: C.violet, d: 2.6, w: 148 })}
        ${text(194, 200, 'Client 发给对应 Server 执行并取回结果', { size: 13, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 2.9 })}
        ${note(258, '新增工具不用改宿主代码，重新 tools/list 就能发现', { d: 3.6, fill: C.lime, size: 14 })}`,
    },
    {
      title: '各管哪一段',
      duration: 8500,
      caption: '面试最常考 MCP 和 Function Calling 的区别：它们不是替代关系，而是上下游。Function Calling 管模型选工具，MCP 管宿主和工具怎么通信。',
      svg: `${title('MCP 与 Function Calling 不是替代关系')}
        ${mark(104, 'Function Calling：模型侧能力（决定调谁、填什么参数）', 0.4)}
        ${mark(162, 'MCP：工程协议层（宿主怎么发现、连接、调用工具）', 1.5)}
        ${mark(220, '配合使用：MCP 拿菜单 → FC 点菜 → MCP 通知后厨', 2.6)}
        ${note(274, '有了工具，那大段私有知识库怎么查？下一篇看 RAG', { d: 3.6, fill: C.amber, size: 14 })}`,
    },
  ],
};
