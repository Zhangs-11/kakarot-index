// Agent 原理第 6 篇「规划、反思与 Workflow」的动画讲解
import { C, text, title, note, box, stroke, mark, pill, card } from './draw.js';

export default {
  title: 'Workflow vs Agent、规划与反思，两分钟看一遍',
  steps: [
    {
      title: '谁握方向盘',
      duration: 9000,
      caption: '区分 Workflow 和 Agent 最简单的一句话：谁握着控制流的方向盘？Workflow 是代码把路线写死，模型只在固定工位干活；Agent 是把方向盘交给模型现场决策。',
      svg: `${title('本质区别：谁握着控制流的方向盘？')}
        ${card(28, 72, 200, 134, C.violet, 'Workflow 工作流', '代码写死 A → B → C 路线', '稳 · 快 · 便宜 · 可预测', { d: 0.3 })}
        ${card(252, 72, 200, 134, C.lime, 'Agent 自主循环', '模型看观察现场决定下一步', '灵活 · 应对未知 · 成本高', { d: 1.2 })}
        ${note(246, '能用纯代码解决别用模型，能用确定性工作流别用自由 Agent', { d: 2.3, fill: C.amber, size: 13 })}
        ${note(274, '把所有需求塞进 while 循环，只会换来贵、慢、不稳定', { d: 3.0, size: 13 })}`,
    },
    {
      title: '五种编排',
      duration: 9500,
      caption: '大厂工程里常见五种编排模式，从最稳到最灵活依次排开：顺序流水线、意图路由、并行扇出、主控动态拆解、以及生成加评测的反思闭环。',
      svg: `${title('生产级 AI 系统的 5 种编排范式')}
        ${pill(26, 76, '1. 顺序流水线', { color: C.violet, d: 0.3, w: 124, size: 12 })}
        ${text(162, 94, 'A → 门禁校验 → B → C（固定步骤）', { size: 13, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 0.5 })}
        ${pill(26, 114, '2. 路由分发', { color: C.amber, d: 1.0, w: 124, size: 12 })}
        ${text(162, 132, '入口先判意图与范围，再分流专职链路', { size: 13, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 1.2 })}
        ${pill(26, 152, '3. 并行扇出', { color: C.lime, d: 1.7, w: 124, size: 12 })}
        ${text(162, 170, '无依赖子任务同时跑，最后汇总或投票', { size: 13, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 1.9 })}
        ${pill(26, 190, '4. 动态拆解', { color: C.orange, d: 2.4, w: 124, size: 12 })}
        ${text(162, 208, '主控按开放目标列计划，派工执行汇总', { size: 13, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 2.6 })}
        ${pill(26, 228, '5. 评测反思', { color: C.lime, d: 3.1, w: 124, size: 12 })}
        ${text(162, 246, '生成 → 硬校验/质检挑刺 → 打回重写', { size: 13, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 3.3 })}`,
    },
    {
      title: '先规划再做',
      duration: 9500,
      caption: '面对十几步的长任务，纯 ReAct 走一步看一步容易迷路漏项。Plan-and-Execute 先列粗粒度里程碑再逐项执行，中途遇到意外才动态重规划（Re-plan）。',
      svg: `${title('Planning：先列里程碑，遇意外再 Re-plan')}
        <g class="in" style="--d:.3s">${box(28, 76, 128, 108, `stroke="${C.amber}"`)}${text(92, 108, 'Planner 规划', { size: 14, fill: C.amber })}${text(92, 134, '拆出 3~5 个', { size: 12, fill: C.ink, weight: 500 })}${text(92, 156, '粗粒度里程碑', { size: 12, fill: C.dim, weight: 500 })}</g>
        ${stroke('M160 116 H204', C.lime, { delay: 1.0, width: 2.2 })}
        <g class="pop" style="--d:1.3s">${box(208, 76, 122, 108, `stroke="${C.lime}" fill="rgba(215,255,58,.08)"`)}${text(269, 108, 'Executor 执行', { size: 14, fill: C.lime })}${text(269, 134, '逐项调工具', { size: 12, fill: C.ink, weight: 500 })}${text(269, 156, '盯紧目标清单', { size: 12, fill: C.dim, weight: 500 })}</g>
        ${stroke('M334 116 H364', C.violet, { delay: 2.0, width: 2.2 })}
        <g class="pop" style="--d:2.2s">${box(368, 76, 86, 108, `stroke="${C.violet}"`)}${text(411, 114, '遇阻塞？', { size: 13, fill: C.violet })}${text(411, 144, '触发重排', { size: 12, fill: C.dim, weight: 500 })}</g>
        ${stroke('M411 188 Q250 230 92 188', C.orange, { delay: 2.7, width: 2, dash: '5 4' })}
        ${text(250, 224, '动态 Re-plan（不死守过时计划，也不每步都重排）', { size: 12, fill: C.orange, cls: 'in', d: 2.9 })}
        ${note(268, '把任务清单钉进上下文，能防止长程任务走着走着偏题', { d: 3.5, size: 13 })}`,
    },
    {
      title: '靠谱的反思',
      duration: 9500,
      caption: '反思最大的坑是让同一个模型闭眼自夸或胡乱挑刺。真正靠谱的反思闭环必须优先依赖外部硬反馈：单测报错、Schema 校验、页面渲染核验，再辅以有上限的独立评审。',
      svg: `${title('Reflection：外部硬反馈远胜模型“闭眼自查”')}
        ${mark(94, '盲区共振：同一模型自己审自己，常漏错或瞎改', 0.3, { ok: false })}
        ${mark(136, '过度挑刺：无上限反思会让模型越改越偏离原目标', 1.1, { ok: false })}
        ${mark(182, '硬反馈优先：编译器 / 单测 / Schema / 渲染文本核验', 2.0)}
        ${mark(224, '有界重试：独立评审对照清单打分，上限 2~3 轮止损', 2.9)}
        ${note(274, '没有真实反馈的自我反思，大多只是在消耗 Token', { d: 3.7, fill: C.amber, size: 13 })}`,
    },
    {
      title: '混合编排',
      duration: 9500,
      caption: '企业落地最稳的终态不是二选一，而是「Workflow 框住 Agent」：外层用确定性状态机管住触发、权限、审批与发布门禁，只在需要灵活探索的节点放权给有界 Agent。',
      svg: `${title('企业级终态：外层 Workflow 框住内层 Agent')}
        <g class="in" style="--d:.3s">${box(24, 68, 432, 144, `stroke="${C.violet}"`)}${text(240, 94, '外层确定性 Workflow 状态机（代码握方向盘）', { size: 14, fill: C.violet })}${text(240, 114, '触发调度 · 权限白名单 · 人工审批 · 计费确认 · 审计落盘', { size: 12, fill: C.dim, weight: 500 })}</g>
        <g class="pop" style="--d:1.2s">${box(48, 132, 116, 62, `stroke="${C.amber}"`)}${text(106, 158, '立项 / 鉴权', { size: 13, fill: C.amber })}${text(106, 178, '固定代码门禁', { size: 11, fill: C.dim, weight: 500 })}</g>
        ${stroke('M166 163 H186', C.lime, { delay: 1.7, width: 2 })}
        <g class="pop" style="--d:1.9s">${box(188, 132, 120, 62, `stroke="${C.lime}" fill="rgba(215,255,58,.12)"`)}${text(248, 158, '有界 Agent', { size: 13, fill: C.lime })}${text(248, 178, '探索 · 调工具 · 收口', { size: 11, fill: C.ink, weight: 500 })}</g>
        ${stroke('M310 163 H330', C.lime, { delay: 2.4, width: 2 })}
        <g class="pop" style="--d:2.6s">${box(332, 132, 102, 62, `stroke="${C.amber}"`)}${text(383, 158, '验收 / 发布', { size: 13, fill: C.amber })}${text(383, 178, '硬校验 + 留痕', { size: 11, fill: C.dim, weight: 500 })}</g>
        ${note(252, '既保住了底线可控、可审计，又把 AI 的灵活度用在了刀刃上', { d: 3.3, fill: C.lime, size: 13 })}`,
    },
    {
      title: '出口留痕',
      duration: 8500,
      caption: '最后别忘出口闭环：每次编排跑完，把每一步状态、耗时、工具入参和反思原因完整落盘。有了轨迹数据，才能做下一篇要讲的 Eval 自动化评测和持续迭代。',
      svg: `${title('完整闭环的最后一环：出口观测与持续进化')}
        ${mark(104, '确定性环节 → 写死 Workflow 与状态机', 0.4)}
        ${mark(156, '开放探索环节 → 放权给带守卫的规划/反思 Agent', 1.3)}
        ${mark(208, '出口全链路落盘 → 喂给 Eval 评测集反向优化策略', 2.2)}
        ${note(268, '怎么用数据证明你的 Agent 真的越跑越稳？下一篇看 Eval 与观测', { d: 3.2, fill: C.amber, size: 13 })}`,
    },
  ],
};
