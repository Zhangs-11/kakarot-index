// 源码拆解第 1 篇「从框架到 Harness：拆解 4 大开源 Agent 运行时源码」动画讲解
import { C, text, title, note, box, stroke, mark, pill, card } from './draw.js';

export default {
  title: '框架、Harness 与企业托管平台三层拆解，两分钟看一遍',
  steps: [
    {
      title: '先划三层边界',
      duration: 9500,
      caption: '千万别把 Spring AI、LangGraph 和 Claude Code 混为一谈！AI Agent 技术栈清晰分为三层：写代码的开发框架、套在裸模型外的 Harness，以及面向企业业务方的托管平台。',
      svg: `${title('AI Agent 技术栈三层定位：先分清谁在哪个层')}
        ${card(24, 72, 136, 134, C.violet, 'L1 · 开发框架', 'Spring AI / LangGraph', '零件与状态机积木', { d: 0.3 })}
        ${card(172, 72, 136, 134, C.amber, 'L2 · Harness', 'dsh / Codex / Claude', '配齐轮子的整车外壳', { d: 1.1 })}
        ${card(320, 72, 136, 134, C.lime, 'L3 · 托管平台', '多租户企业交付', '云沙箱 · 权限 · 计费', { d: 1.9 })}
        ${note(250, 'Agent = Model（裸大脑）+ Harness（马具与操作系统）', { d: 2.9, fill: C.lime, size: 13.5 })}
        ${note(276, '先划清三层边界，再在同一层内横向拆源码', { d: 3.5, size: 13 })}`,
    },
    {
      title: 'DeepSeek dsh',
      duration: 9500,
      caption: 'DeepSeek Harness（dsh）走极致的微内核插件路线：基于 Cordis 让主循环都能热插拔，用只追加 Session Log 支持分叉回放，还靠 spill 外溢与 PTC 代码调工具防爆窗。',
      svg: `${title('DeepSeek Harness (dsh)：Cordis 微内核 + 一切皆插件')}
        ${mark(92, '1. Cordis 插件树：模型、工具、甚至 agent-loop 都能配置替换', 0.3)}
        ${mark(136, '2. 只追加 Session Log 事件溯源：天生支持任意节点 fork 回放', 1.1)}
        ${mark(180, '3. 三层控长：spill/ 大输出先落盘 → 修剪旧输出 → 自动摘要', 1.9)}
        ${mark(224, '4. tool-registry-ptc：写小段代码批量调工具，省海量往返', 2.7)}
        ${note(274, '架构极纯粹，适合做可实验、可回放的通用底层底座', { d: 3.5, fill: C.lime, size: 13 })}`,
    },
    {
      title: 'OpenAI Codex',
      duration: 9500,
      caption: 'OpenAI Codex（codex-rs）用 Rust 彻底解耦引擎与界面：app-server 通过 JSON-RPC 供能 CLI、IDE 和 Web；压缩时死保前缀缓存，审批坚持无客户端在线即拒绝的 Fail-Closed。',
      svg: `${title('OpenAI Codex (codex-rs)：Rust 端核分离 + 严密风控')}
        <g class="in" style="--d:.3s">${box(28, 76, 184, 86, `stroke="${C.violet}" fill="rgba(141,123,255,.1)"`)}${text(120, 102, 'codex-rs / app-server', { size: 13, fill: C.violet })}${text(120, 126, 'JSON-RPC 供能多端', { size: 11.5, fill: C.ink, weight: 500 })}${text(120, 146, '断线重连补推 2w 字', { size: 11, fill: C.dim })}</g>
        ${stroke('M216 119 H258', C.amber, { delay: 1.1, width: 2.5 })}
        <g class="pop" style="--d:1.4s">${box(262, 76, 190, 86, `stroke="${C.lime}" fill="rgba(215,255,58,.08)"`)}${text(357, 102, 'codex-rs / core', { size: 13, fill: C.lime })}${text(357, 126, '压缩分 prefix 保缓存', { size: 11.5, fill: C.ink, weight: 500 })}${text(357, 146, '洗分叉前缀 + 防套娃', { size: 11, fill: C.dim })}</g>
        ${note(220, '高危命令支持不可绕过的人类强制检查点（Fail-Closed）', { d: 2.5, fill: C.amber, size: 13.5 })}
        ${note(250, '子 Agent Fork 时专门清洗父前缀，并硬卡派生深度上限', { d: 3.2, size: 13 })}`,
    },
    {
      title: 'Claude SDK',
      duration: 9500,
      caption: 'Claude Agent SDK 走极简克制路线：给模型一台带 Bash 和文件读写的电脑，严格拆开“能看见”和“能免审执行”，并用 PreToolUse 和 PreCompact 等 10 个硬代码钩子锁死安全边界。',
      svg: `${title('Claude Agent SDK：薄循环 + 电脑原语 + 10 个硬 Hook')}
        ${pill(30, 84, '电脑原语', { color: C.lime, d: 0.3, w: 108, size: 12 })}
        ${text(152, 102, '少工具哲学：Bash + Read/Edit/Grep 替代百个零碎 API', { size: 12.5, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 0.5 })}
        ${pill(30, 130, '权限拆分', { color: C.amber, d: 1.2, w: 108, size: 12 })}
        ${text(152, 148, 'tools（可见）≠ allowed_tools（免审），配 6 档权限模式', { size: 12.5, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 1.4 })}
        ${pill(30, 176, '硬核钩子', { color: C.orange, d: 2.1, w: 108, size: 12 })}
        ${text(152, 194, 'PreToolUse 最高优先级硬拦，PreCompact 压缩前归档', { size: 12.5, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 2.3 })}
        ${note(256, '用确定性宿主 Hook 锁死底线，不靠 Prompt 祈祷模型听话', { d: 3.2, fill: C.lime, size: 13 })}`,
    },
    {
      title: '反面教材警示',
      duration: 9500,
      caption: '为什么早期 Gemini CLI 频频被开发者吐槽“强模型配弱 Harness”？源码里看得一清二楚：编辑替换脆弱导致失败雪崩、三层死循环检测误杀长任务、压缩易丢前提，证明 Harness 决定下限。',
      svg: `${title('反面教材（早期 Gemini CLI）：强模型怎么被弱壳子拖垮？')}
        ${card(24, 72, 136, 132, C.orange, '1. 编辑雪崩', '0 occurrences 失败', '脏重试滚爆上下文', { d: 0.3 })}
        ${card(172, 72, 136, 132, C.amber, '2. 误杀长任务', '3 层循环熔断过猛', '正常批处理被拦停', { d: 1.1 })}
        ${card(320, 72, 136, 132, C.violet, '3. 协同不足', '压缩丢约束 + 解析洞', '模型与工具未深对齐', { d: 1.9 })}
        ${note(248, '好模型配粗糙 Harness，就像赛车手开方向盘松动的车', { d: 2.9, fill: C.orange, size: 13.5 })}
        ${note(276, '真正拉开代差的，一半是模型智商，一半是 Harness 工程细节', { d: 3.5, size: 13 })}`,
    },
    {
      title: '企业托管跃迁',
      duration: 9500,
      caption: '开源 Harness 解决的是单人终端与通用底座，而企业级多租户托管平台还要在此之上补齐云端沙箱、跨仓权限、实时计费、慢工具前后台切换以及线上观测 Eval 闭环。',
      svg: `${title('从 L2 Harness 到 L3 企业托管平台：补齐哪些硬基建？')}
        ${mark(92, '1. 云端多租户沙箱：gVisor 隔离 + 预热池 + 秒级快照休眠唤醒', 0.3)}
        ${mark(136, '2. 组织权限与商业化：跨仓 MCP 统一过滤 + 实时计费确认', 1.1)}
        ${mark(180, '3. 生产级容错：坏 Schema 预检摘除 + 慢工具前后台切换占位', 1.9)}
        ${mark(224, '4. 质量交付闭环：轨迹归并日报 + 页面真实可见文本 Eval', 2.7)}
        ${note(274, '选型没有绝对最强：看你造零件、造整车，还是运营云端平台', { d: 3.5, fill: C.lime, size: 13 })}`,
    },
  ],
};
