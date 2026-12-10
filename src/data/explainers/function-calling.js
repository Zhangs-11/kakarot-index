// Agent 原理第 1 篇「Function Calling」的动画讲解
import { C, text, title, note, label, box, stroke, mark, pill, card } from './draw.js';

export default {
  title: 'Function Calling 怎么跑通，两分钟看一遍',
  steps: [
    {
      title: '模型没有手',
      duration: 8500,
      caption: '大模型本质上只会生成文字。你问它北京今天热不热，它没联网也没长手，只能靠训练时的旧知识去猜。想让 Agent 真去办事，就得给它接工具。',
      svg: `${title('模型只会生成文字')}
        ${card(32, 72, 175, 118, C.violet, '用户提问', '「北京今天热不热？」', '需要实时天气数据', { d: 0.3 })}
        ${stroke('M212 131 H268', C.amber, { delay: 1.0, width: 2.5 })}
        ${card(272, 72, 176, 118, C.orange, '纯大模型', '没有联网、没有手', '只能凭旧记忆乱猜', { d: 1.4 })}
        ${note(234, '给模型接上工具的能力，就是 Function Calling', { d: 2.4, fill: C.lime, size: 15 })}
        ${note(264, '关键问题：工具到底是谁在执行？', { d: 3.1, size: 14 })}`,
    },
    {
      title: '工具是菜单',
      duration: 9000,
      caption: '第一步是把可用工具写成一份菜单交给模型。每道菜包含三样东西：名称、参数 schema、自然语言描述。模型主要靠描述判断什么时候该点这道菜。',
      svg: `${title('工具定义三要素 = 一份菜单')}
        <g class="in" style="--d:.3s">${box(34, 68, 412, 146, `stroke="${C.lime}"`)}</g>
        ${pill(52, 86, '名称 name', { color: C.lime, d: 0.6, w: 108 })}
        ${text(176, 105, 'get_weather', { size: 15, fill: C.ink, anchor: 'start', mono: true, cls: 'in', d: 0.8 })}
        ${pill(52, 128, '描述 desc', { color: C.amber, d: 1.4, w: 108 })}
        ${text(176, 147, '查某城市今天天气，返回温度', { size: 14, fill: C.ink, anchor: 'start', weight: 500, cls: 'in', d: 1.6 })}
        ${pill(52, 170, '参数 schema', { color: C.violet, d: 2.2, w: 108 })}
        ${text(176, 189, '{ city: string (必填) }', { size: 14, fill: C.ink, anchor: 'start', mono: true, cls: 'in', d: 2.4 })}
        ${note(248, '模型读描述选工具，按 schema 抽参数', { d: 3.1, fill: C.ink, size: 15 })}
        ${note(276, '菜单写得不清楚，模型就容易选错或填错', { d: 3.7, size: 13 })}`,
    },
    {
      title: '模型写工单',
      duration: 9000,
      caption: '收到问题后，模型先从菜单里选中 get_weather，再抽出参数「北京」，输出一段结构化的调用指令。注意，这只是一张点菜单，模型自己不炒菜。',
      svg: `${title('模型只写调用指令，不干活')}
        <g class="in" style="--d:.3s">${box(32, 74, 152, 62)}${text(108, 100, '用户问题', { size: 13, fill: C.dim })}${text(108, 122, '北京今天热不热？', { size: 14, fill: C.ink })}</g>
        ${stroke('M188 105 H224', C.lime, { delay: 0.9, width: 2 })}
        <g class="pop" style="--d:1.1s">${box(228, 74, 220, 62, `stroke="${C.amber}" fill="rgba(255,181,71,.08)"`)}${text(338, 100, '大模型推理', { size: 14, fill: C.amber })}${text(338, 122, '选中 get_weather + 抽 city', { size: 13, fill: C.ink, weight: 500 })}</g>
        ${stroke('M338 140 V168', C.lime, { delay: 1.8, width: 2 })}
        <g class="pop" style="--d:2.1s">${box(52, 172, 376, 54, `stroke="${C.lime}" fill="rgba(215,255,58,.08)"`)}${text(240, 204, '{"name":"get_weather","arguments":{"city":"北京"}}', { size: 13, fill: C.lime, mono: true })}</g>
        ${note(264, '这段 JSON 只是文字工单，本身不会执行任何代码', { d: 3.0, fill: C.orange, size: 14 })}`,
    },
    {
      title: '宿主真执行',
      duration: 9000,
      caption: '真正执行代码的是跑在模型外面的宿主程序。宿主解析 JSON 工单，校验参数和权限，再调自己写好的天气函数去发请求拿真实数据。',
      svg: `${title('真正执行代码的是宿主程序')}
        ${card(28, 74, 126, 122, C.amber, '模型', '输出 JSON', '不碰系统', { d: 0.3 })}
        ${stroke('M158 122 H194', C.lime, { delay: 0.9, width: 2 })}
        ${card(198, 74, 134, 122, C.lime, '宿主代码', '校验 + 鉴权', '调真实函数', { d: 1.2 })}
        ${stroke('M336 122 H368', C.violet, { delay: 1.8, width: 2 })}
        ${card(372, 74, 84, 122, C.violet, '外部', '天气 API', '32°C 晴', { d: 2.1 })}
        ${note(236, '模型是前台写工单的客服，宿主才是真正干活的后厨', { d: 2.9, fill: C.ink, size: 14 })}
        ${note(266, '高危操作可以在宿主这一层直接拦截或要求人工审批', { d: 3.5, fill: C.lime, size: 14 })}`,
    },
    {
      title: '结果回传',
      duration: 9000,
      caption: '宿主拿到 32 度晴天的原始数据后，不会直接甩给用户，而是把结果连同前面的对话和调用指令一起送回模型，由模型包装成自然语言回复。',
      svg: `${title('结果送回模型，再包装成人话')}
        <g class="in" style="--d:.3s">${box(34, 70, 412, 50, `stroke="${C.violet}"`)}${text(240, 100, '输入给模型：原问题 + 调用指令 + 工具返回 {32°C, 晴}', { size: 13, fill: C.ink, weight: 500 })}</g>
        ${stroke('M240 124 V154', C.lime, { delay: 1.2, width: 2.5 })}
        <g class="pop" style="--d:1.5s">${box(62, 158, 356, 56, `stroke="${C.lime}" fill="rgba(215,255,58,.08)"`)}${text(240, 191, '「北京今天 32 度，晴天，挺热的，出门注意防晒。」', { size: 14, fill: C.lime })}</g>
        ${note(252, '完整来回：问 → 写指令 → 宿主执行 → 送回结果 → 写人话', { d: 2.6, size: 14 })}
        ${note(280, '如果一步不够，这个循环还可以连续多走几轮', { d: 3.3, fill: C.dim, size: 13 })}`,
    },
    {
      title: '分开的好处',
      duration: 8500,
      caption: '把选函数和执行函数拆开，换来三件事：安全上可校验拦截，控制上可管权限和确认，通用上模型只要会写 JSON 就能驱动任意工具。',
      svg: `${title('为什么要让模型只写字、不干活')}
        ${mark(104, '安全：参数校验与高危拦截都在宿主手里', 0.4)}
        ${mark(160, '可控：权限范围、计费确认由代码兜底', 1.4)}
        ${mark(216, '通用：模型不用懂函数内部，只要会写指令', 2.4)}
        ${note(272, '工具太多、接入五花八门怎么办？下一篇看 MCP', { d: 3.4, fill: C.amber, size: 14 })}`,
    },
  ],
};
