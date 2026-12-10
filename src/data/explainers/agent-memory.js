// Agent 原理第 4 篇「记忆与上下文管理」的动画讲解
import { C, text, title, note, label, box, bar, stroke, mark, card } from './draw.js';

export default {
  title: '上下文窗口与 Agent 记忆，两分钟看一遍',
  steps: [
    {
      title: '窗口是桌面',
      duration: 9000,
      caption: '模型本身没有跨请求的长期脑子。每一次调用，宿主都得把系统指令、工具定义、历史对话和新问题全摆到同一张办公桌上，这张桌子的面积就是上下文窗口。',
      svg: `${title('上下文窗口 = 模型的办公桌大小')}
        <g class="in" style="--d:.3s">${box(30, 74, 420, 120, `stroke="${C.amber}"`)}</g>
        ${label(46, 98, '当前一次请求能塞进来的全部 Token 上限', { d: 0.4, fill: C.amber, size: 13 })}
        ${bar(46, 114, 388, [
          { p: 0.16, c: C.violet, t: '系统' },
          { p: 0.18, c: C.amber, t: '工具' },
          { p: 0.42, c: C.lime, t: '历史对话 + 工具输出' },
          { p: 0.12, c: C.orange, t: '新问' },
          { p: 0.12, c: 'rgba(255,255,255,.12)', t: '空余' },
        ], { d0: 0.8, h: 38, dstep: 0.3, size: 12 })}
        ${note(232, '模型是无状态的：多轮对话其实每次都在重传历史', { d: 2.6, fill: C.ink, size: 14 })}
        ${note(262, '聊得越久、工具返回越长，桌面很快就会被占满', { d: 3.3, size: 13 })}`,
    },
    {
      title: '满了与变糊',
      duration: 9000,
      caption: '桌面快满有两个麻烦：硬限制是超过上限直接报错；软限制是即使没超，塞进几万字无关日志也会稀释注意力、拉高成本和延迟，让模型变糊涂。',
      svg: `${title('装不下之前，注意力就已经先被稀释了')}
        ${label(34, 96, '窗口占用 95%（塞满原始工具日志）', { d: 0.3, fill: C.orange, size: 13 })}
        ${bar(34, 110, 412, [
          { p: 0.1, c: C.lime, t: '关键' },
          { p: 0.78, c: C.orange, t: '过期的中间试错与大段原始日志' },
          { p: 0.12, c: C.violet, t: '新问' },
        ], { d0: 0.6, h: 34, size: 12 })}
        ${mark(186, '超过上限直接截断或 API 报错', 1.7, { ok: false })}
        ${mark(228, '没超限也会「上下文腐烂」：贵、慢、抓不住重点', 2.5, { ok: false })}
        ${note(274, '所以上下文不能无限堆，必须主动做管理与压缩', { d: 3.4, fill: C.lime, size: 14 })}`,
    },
    {
      title: '历史压缩',
      duration: 9500,
      caption: '压缩最朴素的做法是直接丢掉最早的几轮，但容易忘掉最初的目标。更好的做法是摘要压缩和折叠：把旧轮次和冗长工具输出浓缩成结构化要点，腾出空间。',
      svg: `${title('历史压缩：别硬砍，要留骨架丢噪音')}
        <g class="in" style="--d:.3s">${box(30, 80, 166, 108, `stroke="${C.orange}"`)}${text(113, 108, '压缩前（24k token）', { size: 13, fill: C.orange })}${text(113, 134, '10 轮试错对话', { size: 12, fill: C.dim, weight: 500 })}${text(113, 156, '大段 HTML / 日志', { size: 12, fill: C.dim, weight: 500 })}${text(113, 176, '旧文件全文', { size: 12, fill: C.dim, weight: 500 })}</g>
        ${stroke('M202 134 H268', C.lime, { delay: 1.2, width: 2.5 })}
        <g class="pop" style="--d:1.5s">${box(274, 80, 176, 108, `stroke="${C.lime}" fill="rgba(215,255,58,.08)"`)}${text(362, 108, '压缩后（3k token）', { size: 13, fill: C.lime })}${text(362, 134, '目标与硬约束', { size: 12, fill: C.ink, weight: 500 })}${text(362, 156, '已验证的结论与决策', { size: 12, fill: C.ink, weight: 500 })}${text(362, 176, '未完成事项 + 文件路径', { size: 12, fill: C.ink, weight: 500 })}</g>
        ${note(234, '最难的地方不在调摘要接口，而在「怎么判断什么是关键信息」', { d: 2.6, fill: C.amber, size: 14 })}
        ${note(266, '保留因果和约束，折叠中间过程，原始数据留外部可回查', { d: 3.3, size: 13 })}`,
    },
    {
      title: '短期 vs 长期',
      duration: 9500,
      caption: '为了区分管理，Agent 的记忆通常分成两层：短期记忆放在上下文窗口里，服务当下任务；长期记忆存在外部数据库或文件系统里，跨会话持久保存。',
      svg: `${title('短期记忆 vs 长期记忆')}
        ${card(28, 72, 202, 136, C.lime, '短期记忆', '存在上下文窗口（桌面）', '当前任务状态 · 近期对话 · 临时结果', { d: 0.4 })}
        ${card(250, 72, 202, 136, C.violet, '长期记忆', '存在外部存储（文件柜）', '用户偏好 · 历史经验 · 事实档案', { d: 1.4 })}
        ${note(246, '短期记忆随窗口清空而消失，长期记忆跨会话一直留着', { d: 2.6, fill: C.ink, size: 14 })}
        ${note(276, '长期记忆可按类型分：事实记忆、情景经历、流程规则', { d: 3.3, size: 13 })}`,
    },
    {
      title: '存取闭环',
      duration: 9000,
      caption: '两层记忆怎么配合？任务结束后，把有价值的偏好和结论沉淀进外部存储；下次新开会话时，再按需检索相关记忆摆回桌面——这正是 RAG 思路在记忆上的复用。',
      svg: `${title('桌面与文件柜怎么联动')}
        <g class="in" style="--d:.3s">${box(34, 86, 156, 86, `stroke="${C.lime}"`)}${text(112, 120, '上下文窗口', { size: 15, fill: C.lime })}${text(112, 146, '短期工作记忆', { size: 12, fill: C.dim, weight: 500 })}</g>
        <g class="in" style="--d:.6s">${box(290, 86, 156, 86, `stroke="${C.violet}"`)}${text(368, 120, '外部存储', { size: 15, fill: C.violet })}${text(368, 146, 'DB / 向量库 / 文件', { size: 12, fill: C.dim, weight: 500 })}</g>
        ${stroke('M194 110 H286', C.amber, { delay: 1.3, width: 2.5 })}
        ${text(240, 100, '沉淀提炼 →', { size: 12, fill: C.amber, cls: 'in', d: 1.4 })}
        ${stroke('M286 150 H194', C.lime, { delay: 2.2, width: 2.5 })}
        ${text(240, 170, '← 按需检索回填', { size: 12, fill: C.lime, cls: 'in', d: 2.3 })}
        ${note(230, '不要把全部长期记忆一股脑倒回桌面，按相关性按需取', { d: 3.1, fill: C.ink, size: 14 })}
        ${note(260, '同时注意权限隔离：不同用户/项目的记忆绝不能串台', { d: 3.7, fill: C.orange, size: 13 })}`,
    },
    {
      title: '核心要点',
      duration: 8500,
      caption: '总结上下文工程的三条铁律：给桌面做预算分配、对旧内容按信息密度做压缩折叠、把跨会话价值沉淀到外部长期记忆并按需召回。',
      svg: `${title('上下文管理的三个抓手')}
        ${mark(102, '预算管理：系统指令、工具、记忆、历史各有配额', 0.4)}
        ${mark(158, '动态压缩：折叠大段工具输出，保留约束与关键决策', 1.4)}
        ${mark(214, '分层记忆：短期在窗口，长期在外部，用时按需召回', 2.4)}
        ${note(272, '工具、协议、知识库、记忆齐活了，接下来看 Agent 怎么自己循环干活', { d: 3.4, fill: C.amber, size: 13 })}`,
    },
  ],
};
