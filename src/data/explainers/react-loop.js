// Agent 原理第 5 篇「Agent 核心循环与 ReAct」的动画讲解
import { C, text, title, note, box, stroke, mark, pill, card } from './draw.js';

export default {
  title: 'Agent 核心循环与 ReAct 守卫，两分钟看一遍',
  steps: [
    {
      title: '单次 vs 循环',
      duration: 9000,
      caption: '单次 Function Calling 只能一问一调一答，适合查天气这种一步到位的任务。复杂任务要先看上一步的返回才知道下一步查什么，必须套上一层 while 循环。',
      svg: `${title('为什么单次调用不够？复杂任务需要循环')}
        ${card(28, 72, 186, 122, C.dim, '单次工具调用', '问 → 调 1 次 → 答', '一步能做完的简单查询', { d: 0.3 })}
        ${stroke('M218 133 H258', C.lime, { delay: 1.0, width: 2.5 })}
        ${card(262, 72, 190, 122, C.lime, 'Agent 核心循环', 'Thought → Action → Obs', '反复滚动，直到达成目标', { d: 1.3 })}
        ${note(236, '把工具调用放进 while 循环，模型就从「问答机」变成「办事员」', { d: 2.4, fill: C.ink, size: 14 })}
        ${note(266, '这种边思考边行动的模式，最经典的叫法就是 ReAct', { d: 3.1, fill: C.amber, size: 14 })}`,
    },
    {
      title: 'ReAct 三拍',
      duration: 9500,
      caption: 'ReAct 循环每一轮走三拍：模型先 Thought 思考下一步，再 Action 输出工具调用指令，宿主执行完把结果作为 Observation 塞回上下文，再开启下一轮。',
      svg: `${title('ReAct 每轮三拍：想 → 做 → 看')}
        ${pill(174, 68, '1. Thought 思考', { color: C.amber, d: 0.3, w: 132 })}
        ${stroke('M308 82 Q382 90 382 142', C.amber, { delay: 0.9, width: 2 })}
        ${pill(304, 146, '2. Action 调工具', { color: C.violet, d: 1.2, w: 140 })}
        ${stroke('M374 176 Q374 224 276 226', C.violet, { delay: 1.8, width: 2 })}
        ${pill(40, 146, '3. Observation 观察', { color: C.lime, d: 2.1, w: 158 })}
        ${stroke('M200 226 Q118 224 118 176', C.lime, { delay: 2.0, width: 2 })}
        ${stroke('M118 142 Q118 90 170 82', C.lime, { delay: 2.7, width: 2 })}
        ${text(240, 232, '成功结果或报错都回传', { size: 13, fill: C.ink, cls: 'in', d: 2.4 })}
        ${note(272, '关键：工具报错不要直接崩，喂回 Observation 让模型自己修正！', { d: 3.3, fill: C.lime, size: 13 })}`,
    },
    {
      title: '五道刹车',
      duration: 9500,
      caption: '线上绝对不能写裸的 while True。生产级 Agent 循环至少要配五道刹车：同参重复调用熔断、空应答重试上限、最大步数上限、总超时、以及用户取消监听。',
      svg: `${title('防死循环与烧钱：生产级循环的 5 道刹车')}
        ${mark(92, '同参重复熔断：同一工具同样入参连调 N 次立刻停', 0.3)}
        ${mark(132, '空应答恢复与上限：偶发空回自动催促，超限判失败', 1.0)}
        ${mark(172, '最大步数上限：防止无限拆步，到 max_steps 强制止损', 1.7)}
        ${mark(212, '总超时 + 取消心跳：慢工具兜底 + 随时响应用户取消', 2.4)}
        ${note(268, '把「何时退出」写严实，才是能上生产的 Agent 运行时', { d: 3.3, fill: C.orange, size: 14 })}`,
    },
    {
      title: '结构化收口',
      duration: 9500,
      caption: '需要严格 JSON 输出时，别只靠提示词赌模型听话。把目标 Schema 做成一个收口工具：模型填错就由代码校验打回重改；没调工具就拦截退出拉回循环。',
      svg: `${title('结构化输出三道防线：收口工具 + 校验打回')}
        <g class="in" style="--d:.3s">${box(26, 78, 126, 94, `stroke="${C.violet}"`)}${text(89, 114, '1. 收口工具', { size: 14, fill: C.violet })}${text(89, 142, 'Schema 进参数', { size: 12, fill: C.dim, weight: 500 })}</g>
        ${stroke('M156 125 H182', C.amber, { delay: 0.9, width: 2 })}
        <g class="pop" style="--d:1.2s">${box(186, 78, 126, 94, `stroke="${C.amber}"`)}${text(249, 114, '2. 硬代码校验', { size: 14, fill: C.amber })}${text(249, 142, '错则打回自纠', { size: 12, fill: C.dim, weight: 500 })}</g>
        ${stroke('M316 125 H342', C.lime, { delay: 1.9, width: 2 })}
        <g class="pop" style="--d:2.2s">${box(346, 78, 110, 94, `stroke="${C.lime}" fill="rgba(215,255,58,.08)"`)}${text(401, 114, '3. 拦截纯文本', { size: 13, fill: C.lime })}${text(401, 142, '催促重交/兜底', { size: 12, fill: C.ink, weight: 500 })}</g>
        ${note(220, '把概率生成的文字，通过循环校验锁成确定性的下游契约', { d: 3.0, fill: C.ink, size: 14 })}
        ${note(252, '同时兼容前面 N 步自由调用其他工具，互不冲突', { d: 3.6, size: 13 })}`,
    },
    {
      title: '幂等与断链',
      duration: 9500,
      caption: '分布式跑循环还有两个经典暗坑：网络重试必须用「运行号+步数+调用号」算确定性幂等键，防止扣费写库执行两遍；中途取消导致缺工具结果时要补占位防 API 报错。',
      svg: `${title('真实生产里的两个隐形暗坑')}
        ${card(28, 72, 202, 134, C.lime, '确定性幂等键', 'hash(runId | step | callId)', '网络超时重发也不重复执行', { d: 0.4 })}
        ${card(250, 72, 202, 134, C.orange, '断链补占位', '每个 tool_call 必须配结果', '中途中断补占位防 API 报 400', { d: 1.4 })}
        ${note(248, '另外：客户端/审批类工具可中途暂停交回上游，带回结果再续跑', { d: 2.6, fill: C.ink, size: 13 })}
        ${note(276, '这些细节，正是 Demo 与企业级 Agent 运行时的分水岭', { d: 3.3, fill: C.amber, size: 13 })}`,
    },
    {
      title: '前缀缓存',
      duration: 9000,
      caption: '最后一条省钱提速铁律：循环跑十轮，每一轮都重传前缀。把不变的 System Prompt、技能简介和工具列表固定排在最前，动态时间和历史追在末尾，才能吃满 Prompt Cache。',
      svg: `${title('循环提速省钱铁律：保住 Prompt Cache 前缀')}
        <g class="in" style="--d:.3s">${box(30, 82, 266, 62, `stroke="${C.lime}" fill="rgba(215,255,58,.1)"`)}${text(163, 108, '稳定前缀（逐字固定 · 命中缓存）', { size: 13, fill: C.lime })}${text(163, 130, 'System 指令 + 技能简介 + 工具清单', { size: 12, fill: C.ink, weight: 500 })}</g>
        <g class="pop" style="--d:1.2s">${box(302, 82, 148, 62, `stroke="${C.amber}"`)}${text(376, 108, '动态末尾', { size: 13, fill: C.amber })}${text(376, 130, '历史 + 新问 + 时间', { size: 12, fill: C.dim, weight: 500 })}</g>
        ${mark(192, '别在 System Prompt 第一行塞精确到秒的当前时间', 2.0, { ok: false })}
        ${mark(234, '技能先放简介目录，用到时再按需读取全文（渐进披露）', 2.9)}
        ${note(278, '跑稳循环后，什么时候不该放权给循环？下一篇看规划与工作流', { d: 3.7, fill: C.dim, size: 13 })}`,
    },
  ],
};
