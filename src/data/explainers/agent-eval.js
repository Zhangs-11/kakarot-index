// Agent 原理第 7 篇「Agent 评测与可观测性」的动画讲解
import { C, text, title, note, box, stroke, mark, pill, card } from './draw.js';

export default {
  title: 'Agent 评测与可观测性闭环，两分钟看一遍',
  steps: [
    {
      title: '凭感觉的坑',
      duration: 9000,
      caption: '只靠自己聊两句“看着还行”就上线，是 Agent 最容易踩的坑。模型带概率性，改一句提示词或换个模型版本，原本好使的场景可能悄悄退化。',
      svg: `${title('为什么不能靠“试聊两句”验收 Agent？')}
        ${card(28, 72, 198, 128, C.orange, '玄学手测', '改完 Prompt 试跑 2 次', '漏掉边界 · 旧能力悄悄回退', { d: 0.3 })}
        ${stroke('M230 136 H258', C.lime, { delay: 1.0, width: 2.5 })}
        ${card(262, 72, 192, 128, C.lime, '工程化 Eval', '固定用例集 + 自动裁判', '量化对比 · 每次改动防回归', { d: 1.3 })}
        ${note(242, '没有评测集的提示词迭代，本质上是在蒙眼调参', { d: 2.4, fill: C.amber, size: 14 })}
        ${note(270, '把黑盒变成白盒：靠可观测性（Trace）+ 评测（Eval）', { d: 3.1, size: 13 })}`,
    },
    {
      title: '三维评测',
      duration: 9500,
      caption: '测 Agent 不能只看最终答案对不对，必须同时盯住三个维度：最终交付结果、中间执行轨迹（有没有调错工具或越权）、以及步数延迟和拒答边界。',
      svg: `${title('测什么？结果、轨迹、成本与边界缺一不可')}
        ${card(24, 72, 136, 132, C.lime, '1. 最终结果', '文件 / 页面 / 答案', '防 HTTP 200 但白屏', { d: 0.3 })}
        ${card(172, 72, 136, 132, C.violet, '2. 执行轨迹', '选的工具与参数', '防蒙对答案却越权', { d: 1.1 })}
        ${card(320, 72, 136, 132, C.amber, '3. 成本边界', '步数 · Token · 拒答', '防绕路烧钱与胡编', { d: 1.9 })}
        ${note(248, '结果对了但中间绕 15 步或误碰高危工具，同样是不合格！', { d: 2.9, fill: C.orange, size: 13 })}
        ${note(276, '三层产物校验：HTTP 响应 + 落盘文件 + 渲染可见文本', { d: 3.5, size: 13 })}`,
    },
    {
      title: '分层裁判',
      duration: 9500,
      caption: '谁来打分？最稳的架构是分层裁判：第一层先用硬代码规则零成本判死刑（Schema、文件、HTTP、工具白名单），第二层才用 LLM-as-a-Judge 审开放式语义质量。',
      svg: `${title('谁来判对错？硬规则优先，LLM 裁判兜底')}
        <g class="in" style="--d:.3s">${box(28, 76, 424, 62, `stroke="${C.lime}" fill="rgba(215,255,58,.08)"`)}${text(240, 102, '第一层：确定性硬规则（代码断言 · 0 Token · 100% 稳定）', { size: 13, fill: C.lime })}${text(240, 124, 'HTTP 200 · 文件完整性 · JSON Schema · 工具黑名单 · 步数上限', { size: 12, fill: C.ink, weight: 500 })}</g>
        ${stroke('M240 142 V166', C.amber, { delay: 1.3, width: 2 })}
        <g class="pop" style="--d:1.6s">${box(28, 170, 424, 62, `stroke="${C.violet}" fill="rgba(141,123,255,.1)"`)}${text(240, 196, '第二层：LLM-as-a-Judge（开放式语义与事实一致性评审）', { size: 13, fill: C.violet })}${text(240, 218, '结合业务设计规范（Rubric），逐项核对内容偏差与完整性', { size: 12, fill: C.ink, weight: 500 })}</g>
        ${note(268, '能用确定性代码判出来的，绝不浪费钱交给大模型猜', { d: 2.8, fill: C.amber, size: 13 })}`,
    },
    {
      title: '防裁判飘忽',
      duration: 9500,
      caption: '怎么防止大模型裁判自己乱打分或误杀？四招锁死：写清业务设计白名单防误判、拆成原子是/否题别打 1 到 10 分、低温度要求先引证据再下结论、并定期拿人工标注校准。',
      svg: `${title('管住 LLM 裁判：防飘忽、防误杀的 4 个硬招')}
        ${mark(94, '1. 注入业务设计规范：写明哪些是刻意设计，防裁判误判', 0.3)}
        ${mark(138, '2. 拆成原子二元 Check（Pass / Fail），别打 1~10 模糊分', 1.1)}
        ${mark(182, '3. 低温 + 证据先行 + 异源裁判，减少同源盲区偏见', 1.9)}
        ${mark(226, '4. 定期用人工黄金集校准一致率，裁判自己也要被评测', 2.7)}
        ${note(276, '没有清晰 Rubric 的 AI 裁判，本身就是新的噪音源', { d: 3.5, fill: C.orange, size: 13 })}`,
    },
    {
      title: 'pass@k vs pass^k',
      duration: 9500,
      caption: '面试高频指标区分：pass@5 是跑 5 次至少对 1 次，pass^5 是连续 5 次全对。单次 80% 成功率时，连续 5 次全对只剩 32.8%！生产级企业 Agent 必须死盯 pass^k。',
      svg: `${title('可靠性真相：pass@5（蒙对一次）vs pass^5（次次稳）')}
        ${card(28, 72, 200, 128, C.violet, 'pass@5（至少对 1 次）', '单次 80% → 99.97%', '适合创意/代码多选一', { d: 0.3 })}
        ${card(252, 72, 200, 128, C.orange, 'pass^5（连对 5 次）', '单次 80% → 仅 32.8%！', '单次提到 95% → 77.4%', { d: 1.2 })}
        ${note(242, '单次只涨 15%，连续 5 次全对率直接翻倍有余', { d: 2.4, fill: C.lime, size: 14 })}
        ${note(270, '企业自动化与客服场景，用户看的是 pass^k 不是运气', { d: 3.1, size: 13 })}`,
    },
    {
      title: '观测飞轮',
      duration: 9000,
      caption: '最后把线上观测和离线评测拧成进化飞轮：全链路轨迹落盘、失败根因自动归并生成日报、一键转研发任务追踪修复，并把每个线上 Bad Case 沉淀进回归集。',
      svg: `${title('工程终态：线上观测 → 归并修复 → 反哺回归飞轮')}
        ${pill(32, 84, '1. 轨迹落盘', { color: C.violet, d: 0.3, w: 112, size: 12 })}
        ${text(158, 102, '记录每轮上下文、工具调用树、耗时与终态', { size: 13, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 0.5 })}
        ${pill(32, 130, '2. 归并日报', { color: C.amber, d: 1.2, w: 112, size: 12 })}
        ${text(158, 148, '同类异常自动聚类，日报一键转研发任务回读进度', { size: 13, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 1.4 })}
        ${pill(32, 176, '3. 沉淀用例', { color: C.lime, d: 2.1, w: 112, size: 12 })}
        ${text(158, 194, '每个真实 Bad Case 进离线回归集，确保旧坑不复发', { size: 13, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 2.3 })}
        ${note(256, '做到这一步，Agent 才真正从“玄学玩具”变成“可靠工程”', { d: 3.1, fill: C.lime, size: 14 })}`,
    },
  ],
};
