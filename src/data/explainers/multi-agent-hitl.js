// Agent 原理第 8 篇「多 Agent 协作与人机协同」的动画讲解
import { C, text, title, note, box, stroke, mark, pill, card } from './draw.js';

export default {
  title: '多 Agent 协作与人机协同闭环，两分钟看一遍',
  steps: [
    {
      title: '别为了拆而拆',
      duration: 9500,
      caption: '很多人一上来就画五个 Agent 互相开会，但工程共识恰恰相反：能用单 Agent 加好工具解决的，坚决不硬拆。盲目拆队会立刻踩进三大深坑。',
      svg: `${title('为什么不能动不动就拆 5 个 Agent？')}
        ${card(24, 72, 136, 132, C.orange, '1. 传话筒失真', 'A 摘要传给 B', '关键细节层层丢失', { d: 0.3 })}
        ${card(172, 72, 136, 132, C.amber, '2. 踢皮球循环', '互挑刺 / 反复转派', 'Token 烧光没结论', { d: 1.1 })}
        ${card(320, 72, 136, 132, C.violet, '3. 权限撕裂', '同时改同一份状态', '越权与并发冲突', { d: 1.9 })}
        ${note(248, '强耦合任务拆队，通信损耗往往大于分工收益', { d: 2.9, fill: C.orange, size: 13 })}
        ${note(276, '先榨干单 Agent + Skill + 工具，再谈多 Agent', { d: 3.5, size: 13 })}`,
    },
    {
      title: '拆分四象限',
      duration: 9500,
      caption: '真正值得拆成多 Agent 或 Subagent，只有四个硬理由：领域与上下文隔离、工具权限最小化、大小模型成本分层，以及真正可并行的独立子任务。',
      svg: `${title('什么时候真值得拆？看这四个硬标准')}
        ${mark(92, '1. 领域与上下文隔离：业务不串台 / Subagent 单独消化脏日志', 0.3)}
        ${mark(136, '2. 权限最小化：前台咨询只读，研发执行才配写权限', 1.1)}
        ${mark(180, '3. 成本与模型分层：路由问答用小模型，深度规划用强模型', 1.9)}
        ${mark(224, '4. 独立子任务并发：同时审前端、后端、安全再统一汇总', 2.7)}
        ${note(274, '命中至少一条再拆，否则单 Agent 更稳更省钱', { d: 3.5, fill: C.lime, size: 13 })}`,
    },
    {
      title: '三种主流拓扑',
      duration: 9500,
      caption: '工程上最稳的协作拓扑就三种：按业务分流的 Router 移交、总控拆派汇总的 Supervisor，以及只回传精炼结论不污染主窗口的 Subagent 分身隔离。',
      svg: `${title('工程落地的三种经典协作模式')}
        ${card(24, 72, 136, 136, C.amber, 'Router 移交', '按意图转专职小队', '产品 / 开发 / 商务', { d: 0.3 })}
        ${card(172, 72, 136, 136, C.violet, 'Supervisor 总控', '拆任务 · 并发派发', '最后统一校验汇总', { d: 1.1 })}
        ${card(320, 72, 136, 136, C.lime, 'Subagent 隔离', '独立窗口干脏活', '只带 200 字结论回来', { d: 1.9 })}
        ${note(252, '拓扑越扁平、信息传递越少，系统整体稳定性越高', { d: 2.9, fill: C.lime, size: 13 })}
        ${note(278, '核心抓手：管住每个节点的上下文边界与工具清单', { d: 3.5, size: 13 })}`,
    },
    {
      title: '人机三道关',
      duration: 9500,
      caption: '多 Agent 跑得越快，人机协同门禁越关键。把人卡在代价放大前的三道关口：立项定向、方案锁定、验收与高危放行，同时做好工具权限双保险。',
      svg: `${title('Human-in-the-Loop：把人卡在代价放大前')}
        ${pill(30, 82, '关口 1 · 定方向', { color: C.amber, d: 0.3, w: 124, size: 12 })}
        ${text(168, 100, '立项先拍板主体目标，防止 Agent 跑偏烧 Token', { size: 12.5, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 0.5 })}
        ${pill(30, 128, '关口 2 · 审方案', { color: C.violet, d: 1.2, w: 124, size: 12 })}
        ${text(168, 146, '执行包 / 方案审批生效后再动代码，防读未审草稿', { size: 12.5, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 1.4 })}
        ${pill(30, 174, '关口 3 · 放高危', { color: C.orange, d: 2.1, w: 124, size: 12 })}
        ${text(168, 192, '合 main / 发 Pre&Prod / 付费动作强制确认与鉴权', { size: 12.5, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 2.3 })}
        ${note(254, '只读自动跑、写草稿留痕、不可逆高危动作必须人拍板', { d: 3.2, fill: C.lime, size: 13 })}`,
    },
    {
      title: '强制线防串版',
      duration: 9500,
      caption: '如果审批拖了两小时，期间方案已经升级到 v2，旧弹窗点同意怎么办？审批单必须绑定版本号，执行前与最新强制线比对，v1 低于 v2 直接硬拦截作废！',
      svg: `${title('防 TOCTOU 事故：审批绑定版本 + 强制线校验')}
        <g class="in" style="--d:.3s">${box(28, 76, 186, 86, `stroke="${C.amber}" fill="rgba(255,184,77,.08)"`)}${text(121, 102, '旧审批单（绑定 v1）', { size: 13, fill: C.amber })}${text(121, 126, '2 小时后用户误点“同意”', { size: 11.5, fill: C.ink, weight: 500 })}${text(121, 146, 'action_hash + version=v1', { size: 11, fill: C.dim, mono: true })}</g>
        ${stroke('M218 119 H258', C.orange, { delay: 1.2, width: 2.5 })}
        <g class="pop" style="--d:1.5s">${box(262, 76, 190, 86, `stroke="${C.orange}" fill="rgba(255,92,40,.12)"`)}${text(357, 102, '执行前强制线比对', { size: 13, fill: C.orange })}${text(357, 126, '当前生效基线已是 v2！', { size: 11.5, fill: C.ink, weight: 500 })}${text(357, 146, 'v1 < v2 → 拒绝执行并作废', { size: 11, fill: C.orange, mono: true })}</g>
        ${note(220, '审批单绝不是一个孤零零的 approved = true', { d: 2.5, fill: C.amber, size: 14 })}
        ${note(250, '必须绑定生效快照与动作摘要，落后基线一律打回重算', { d: 3.2, size: 13 })}`,
    },
    {
      title: '挂起不空转',
      duration: 9500,
      caption: '人工审批动辄等几小时，进程不能占着内存死等，也不必靠频繁轮询空耗。标准做法是把状态持久化落盘释放资源，等审批回调事件到来再从断点秒级恢复。',
      svg: `${title('审批等待怎么实现？Checkpoint 落盘 + 事件唤醒')}
        ${card(24, 72, 136, 128, C.lime, '1. 触发挂起', '上下文与待调工具', '写入数据库释放内存', { d: 0.3 })}
        ${stroke('M162 136 H170', C.dim, { delay: 1.0, width: 2 })}
        ${card(172, 72, 136, 128, C.amber, '2. 人工审批', '几分钟或几小时后', '校验强制线并点确认', { d: 1.2 })}
        ${stroke('M310 136 H318', C.dim, { delay: 1.9, width: 2 })}
        ${card(320, 72, 136, 128, C.violet, '3. 回调唤醒', 'Webhook 触发 Resume', '任意节点断点续跑', { d: 2.1 })}
        ${note(246, '零内存空转 · 零轮询延迟 · 支持跨进程故障恢复', { d: 3.0, fill: C.lime, size: 13.5 })}
        ${note(274, '至此，Agent 原理 8 课核心工程闭环全部拼齐！', { d: 3.7, fill: C.amber, size: 13 })}`,
    },
  ],
};
