// 残差、层归一化和前馈网络这篇的动画讲解：每一步是一段 SVG（舞台 480 × 300）加一句旁白，画图函数在 draw.js
import { C, text, title, note, label, word, sentence, cells, card, mark } from './draw.js';

const A = [{ t: '小明', c: C.orange }, { t: '把' }, { t: '书', c: C.lime }, { t: '借', f: true }, { t: '给了' }, { t: '小红', c: C.violet }];

// 一行横条：左边名字，右边按比例长出来的条和百分比
const shareRow = (y, name, p, color, d) =>
  `${text(120, y + 15, name, { size: 15, anchor: 'end', weight: 600, cls: 'in', d })}
   <rect x="136" y="${y}" width="280" height="20" rx="5" fill="rgba(255,255,255,.06)"/>
   <g class="grow" style="--d:${d + 0.2}s"><rect x="136" y="${y}" width="${Math.max(4, 280 * p)}" height="20" rx="5" fill="${color}"/></g>
   ${text(426, y + 15, `${Math.round(p * 1000) / 10}%`, { size: 14, anchor: 'start', mono: true, weight: 500, cls: 'in', d: d + 0.5 })}`;

// 一个小方框：两行字
const block = (x, y, w, name, color, d) =>
  `<g class="pop" style="--d:${d}s"><rect x="${x}" y="${y}" width="${w}" height="36" rx="10" fill="rgba(255,255,255,.05)" stroke="${color}"/>${text(x + w / 2, y + 23, name, { size: 15, fill: color })}</g>`;
const plus = (cx, cy, d) =>
  `<g class="pop" style="--d:${d}s"><circle cx="${cx}" cy="${cy}" r="13" fill="#111018" stroke="${C.lime}" stroke-width="3"/>${text(cx, cy + 6, '+', { size: 18, fill: C.lime })}</g>`;
const line = (d, delay) => `<path class="draw" style="--d:${delay}s" d="${d}" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2"/>`;

// 一排细格子：正数亮，负数在 off 为真时变暗
const strip = (x, y, values, { color = C.lime, off = false, w = 8, gap = 2, h = 22, d = 0 } = {}) =>
  `<g class="pop" style="--d:${d}s">${values.map((v, i) => {
    const fill = v > 0 ? color : off ? 'rgba(255,255,255,.08)' : C.orange;
    const opacity = v > 0 || !off ? 0.35 + 0.6 * Math.abs(v) : 1;
    return `<rect x="${x + i * (w + gap)}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" fill-opacity="${opacity.toFixed(2)}"/>`;
  }).join('')}</g>`;
const mid = [0.6, -0.4, 0.9, -0.8, 0.3, -0.2, 0.7, -0.9, 0.5, 0.4, -0.6, 0.8, -0.3, 0.2, -0.7, 0.9, -0.5, 0.6, 0.3, -0.8, 0.7, -0.4, -0.2, 0.5, 0.8, -0.6, 0.4, -0.9, 0.6, -0.3, 0.2, -0.5];

export default {
  title: '残差、层归一化和前馈网络，两分钟看一遍',
  steps: [
    {
      title: '还差三样',
      duration: 8000,
      caption: '前四篇讲完了注意力。原论文的结构图里，注意力旁边还有 Add & Norm 和 Feed Forward 两个方框，也就是残差连接、层归一化和前馈网络。',
      svg: `${title('一层 Transformer 里还有什么')}
        ${word(25, 104, '注意力', { w: 100, h: 60, focus: true, d: 0.3 })}
        ${word(135, 104, '残差连接', { w: 100, h: 60, d: 0.8 })}
        ${word(245, 104, '层归一化', { w: 100, h: 60, d: 1.1 })}
        ${word(355, 104, '前馈网络', { w: 100, h: 60, d: 1.4 })}
        ${text(75, 194, '前四篇', { size: 14, fill: C.dim, weight: 500, cls: 'in', d: 1.8 })}
        ${[185, 295, 405].map((x, i) => text(x, 196, '？', { size: 20, fill: C.amber, cls: 'pop', d: 2.2 + i * 0.2 })).join('')}
        ${note(262, '注意力负责交换信息，另外三样让它能一层层叠下去', { d: 3.2 })}`,
    },
    {
      title: '注意力的输出',
      duration: 9000,
      caption: '「借」进入一层时是一个向量。注意力按百分比把各个词的 V 加起来，得到一个新向量，记作 f(x)。它要交给下一层，当作下一层里的「借」。',
      svg: `${title('注意力的输出 f(x)')}
        ${label(40, 96, '「借」进入这一层 x', { size: 15, fill: C.ink })}
        ${cells(256, 76, ['0.8', '-0.3', '0.5'], { color: C.orange, w: 56, h: 30, d: 0.4 })}
        ${line('M340 116 V170', 1.2)}
        ${label(328, 148, '打分 · softmax · 加权求和', { d: 1.4, size: 13, anchor: 'end' })}
        ${label(40, 200, '注意力的输出 f(x)', { size: 15, fill: C.ink, d: 2.2 })}
        ${cells(256, 180, ['0.2', '0.6', '-0.1'], { color: C.violet, w: 56, h: 30, d: 2.4 })}
        ${note(262, '里面装的是从小明、书、小红那里拿来的信息', { d: 3.4 })}`,
    },
    {
      title: '直接替换',
      duration: 10000,
      caption: '最直接的做法是用 f(x) 替换 x。可是 f(x) 里大部分是别的词的 V，「借」自己只剩分给自己的那一点。假设每层分给自己 30%，三层以后不到 3%。',
      svg: `${title('直接替换：「借」自己还剩多少')}
        ${shareRow(76, '进入时', 1, C.orange, 0.3)}
        ${shareRow(116, '第 1 层后', 0.3, C.orange, 1.2)}
        ${shareRow(156, '第 2 层后', 0.09, C.orange, 2)}
        ${shareRow(196, '第 3 层后', 0.027, C.orange, 2.8)}
        ${note(262, '「借」自己的意思一层层被冲掉', { d: 3.8, fill: C.orange, size: 16 })}`,
    },
    {
      title: '坍缩',
      duration: 9000,
      caption: '每个词都在这样混，混合的混合，所有词的向量越来越像。到第 96 层，整句话的词都变成差不多的向量，这种现象叫坍缩。',
      svg: `${title('层层替换：所有词越来越像')}
        ${sentence(78, A, { d0: 0.2, dstep: 0.1 })}
        ${line('M240 124 V170', 1.4)}
        ${label(252, 152, '叠 96 层，每层都替换', { d: 1.6, size: 13 })}
        ${[0, 1, 2, 3, 4, 5].map(i => word(40 + i * 68, 180, '≈', { color: C.dim, d: 2.4 + i * 0.1 })).join('')}
        ${note(262, '分不出谁是谁，这叫坍缩', { d: 3.6, fill: C.orange, size: 16 })}`,
    },
    {
      title: '残差连接',
      duration: 10000,
      caption: 'Transformer 用相加：输出等于 x 加 f(x)。「借」原来的向量原样保留，注意力的输出当作一份补充。这条直通的路叫残差连接，来自 2015 年的 ResNet。',
      svg: `${title('相加：输入 + 注意力的输出')}
        ${label(40, 92, '「借」原来的 x', { size: 15, fill: C.ink })}
        ${cells(256, 72, ['0.8', '-0.3', '0.5'], { color: C.orange, w: 56, h: 30, d: 0.3 })}
        ${label(40, 142, '+ 注意力的输出 f(x)', { size: 15, fill: C.ink, d: 1 })}
        ${cells(256, 122, ['0.2', '0.6', '-0.1'], { color: C.violet, w: 56, h: 30, d: 1.2 })}
        <path class="in" style="--d:2s" d="M256 168 H436" stroke="${C.line}"/>
        ${label(40, 202, '= 交给下一层', { size: 15, fill: C.ink, d: 2.2 })}
        ${cells(256, 182, ['1.0', '0.3', '0.4'], { color: C.lime, w: 56, h: 30, d: 2.4 })}
        ${note(262, '输出 = x + f(x)：只补充，不改写', { d: 3.4, fill: C.lime, size: 16 })}`,
    },
    {
      title: '训练刚开始',
      duration: 10000,
      caption: '训练刚开始，矩阵里都是随机的小数，f(x) 接近 0。没有残差，「借」变成一堆 0，后面的层什么都拿不到；有残差，「借」原样传下去，坏的一层顶多等于没加。',
      svg: `${title('训练刚开始：f(x) 接近 0')}
        ${text(128, 76, '没有残差', { size: 16, fill: C.orange, cls: 'in', d: 0.3 })}
        ${text(352, 76, '有残差', { size: 16, fill: C.lime, cls: 'in', d: 0.3 })}
        ${cells(38, 90, ['0.8', '-0.3', '0.5'], { color: C.orange, w: 56, h: 30, d: 0.5 })}
        ${cells(262, 90, ['0.8', '-0.3', '0.5'], { color: C.orange, w: 56, h: 30, d: 0.5 })}
        ${text(128, 150, '输出 = f(x) ≈ 0', { size: 14, fill: C.dim, weight: 500, cls: 'in', d: 1.2 })}
        ${text(352, 150, '输出 = x + 0', { size: 14, fill: C.dim, weight: 500, cls: 'in', d: 1.2 })}
        ${cells(38, 164, ['0', '0', '0'], { color: C.faint, w: 56, h: 30, d: 1.8 })}
        ${cells(262, 164, ['0.8', '-0.3', '0.5'], { color: C.lime, w: 56, h: 30, d: 2.4 })}
        ${text(128, 226, '「借」没了', { size: 15, fill: C.orange, cls: 'in', d: 2.2 })}
        ${text(352, 226, '「借」原样往下传', { size: 15, fill: C.lime, cls: 'in', d: 2.8 })}
        ${note(276, '每一层的起点都是「什么都不做」，层数才叠得上去', { d: 3.6 })}`,
    },
    {
      title: '数字变大',
      duration: 9000,
      caption: '残差也带来一个新问题：每层都往向量上加东西，加了几十次，数字越来越大。「借」可能变成 30、-8、52，别的词还是零点几。',
      svg: `${title('每层都加一份，数字越加越大')}
        ${label(40, 96, '第 1 层', { size: 15, fill: C.ink, d: 0.3 })}${text(200, 96, '[ 0.8, -0.3, 0.5 ]', { size: 16, anchor: 'start', mono: true, weight: 500, fill: C.orange, cls: 'in', d: 0.4 })}
        ${label(40, 140, '第 30 层', { size: 15, fill: C.ink, d: 1.2 })}${text(200, 140, '[ 12, -4, 21 ]', { size: 18, anchor: 'start', mono: true, weight: 600, fill: C.orange, cls: 'in', d: 1.3 })}
        ${label(40, 190, '第 96 层', { size: 15, fill: C.ink, d: 2.1 })}${text(200, 192, '[ 30, -8, 52 ]', { size: 22, anchor: 'start', mono: true, weight: 700, fill: C.orange, cls: 'in', d: 2.2 })}
        ${label(40, 236, '另一个词「我」', { size: 15, d: 3 })}${text(200, 236, '[ 0.5, 0.2, 0.1 ]', { size: 15, anchor: 'start', mono: true, weight: 500, fill: C.violet, cls: 'in', d: 3.1 })}
        ${note(282, '下一层还要拿这些向量做点积', { d: 3.8 })}`,
    },
    {
      title: 'softmax 失控',
      duration: 10000,
      caption: '数字大了，点积打出的分数也大。softmax 看的是分数差多少：分数从 1、2、3 变成 50、100、150，注意力几乎全给了一个词，训练也会卡住。',
      svg: `${title('分数变大，注意力只剩一个词')}
        ${text(40, 80, '分数 [1, 2, 3]', { size: 15, anchor: 'start', cls: 'in', d: 0.2 })}
        ${shareRow(92, '小明', 0.09, C.orange, 0.4)}${shareRow(118, '小红', 0.24, C.violet, 0.6)}${shareRow(144, '书', 0.67, C.lime, 0.8)}
        ${text(40, 196, '分数 [50, 100, 150]', { size: 15, anchor: 'start', cls: 'in', d: 2 })}
        ${shareRow(206, '小明', 0, C.orange, 2.2)}${shareRow(232, '小红', 0, C.violet, 2.4)}${shareRow(258, '书', 1, C.lime, 2.6)}`,
    },
    {
      title: '层归一化',
      duration: 10000,
      caption: '层归一化对每个词单独算：减去平均值，再除以标准差。结果的平均值是 0、标准差是 1，各维的高低形状不变，丢掉的只是一层层加出来的整体偏移和大小。',
      svg: `${title('层归一化：减平均值，除标准差')}
        ${label(32, 92, '「借」', { size: 15, fill: C.ink })}
        ${cells(222, 72, ['30', '-8', '52'], { color: C.orange, w: 72, h: 30, d: 0.3 })}
        ${label(32, 150, '减去平均值 24.67', { size: 15, fill: C.ink, d: 1.2 })}
        ${cells(222, 130, ['5.33', '-32.67', '27.33'], { color: C.amber, w: 72, h: 30, d: 1.4 })}
        ${label(32, 208, '除以标准差 24.78', { size: 15, fill: C.ink, d: 2.4 })}
        ${cells(222, 188, ['0.22', '-1.32', '1.10'], { color: C.lime, w: 72, h: 30, d: 2.6 })}
        ${note(262, '第三维最大、第二维最小，形状没变', { d: 3.6, fill: C.lime, size: 16 })}`,
    },
    {
      title: '放在哪',
      duration: 9000,
      caption: '原论文把归一化放在相加之后，每层都要改一次主路上的数。GPT-2 以后改放在注意力前面，主路上不做任何处理，层数多了也好训练。',
      svg: `${title('归一化放在哪')}
        ${card(24, 66, 204, 160, C.dim, '原论文 2017', '归一化(x + f(x))', '每层都改主路上的数', { d: 0.3 })}
        ${card(252, 66, 204, 160, C.lime, 'GPT-2 以后', 'x + f(归一化(x))', '主路原样往下传', { d: 1.2 })}
        ${note(270, '只把送进注意力的那一份拷贝拉回来', { d: 2.4 })}`,
    },
    {
      title: '出不了圈',
      duration: 9000,
      caption: '注意力只做加权平均，权重都是正数、加起来是 1，结果永远落在几个 V 中间。它能搬运信息，却造不出这些 V 里都没有的新特征。',
      svg: `${title('加权平均出不了圈')}
        <path class="in" d="M60 150 H420" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
        <g class="grow" style="--d:1.6s"><rect x="132" y="138" width="216" height="24" rx="6" fill="rgba(255,181,71,.25)"/></g>
        ${[[132, '0.2', '小明', C.orange], [240, '0.5', '借', C.ink], [348, '0.8', '书', C.lime]].map(([x, v, n, c], i) =>
          `<g class="pop" style="--d:${0.3 + i * 0.3}s"><circle cx="${x}" cy="150" r="8" fill="${c}"/></g>${text(x, 124, n, { size: 15, fill: c, cls: 'in', d: 0.4 + i * 0.3 })}${text(x, 184, v, { size: 14, mono: true, weight: 500, cls: 'in', d: 0.4 + i * 0.3 })}`).join('')}
        <g class="pop" style="--d:2.4s"><path d="M272 136 L280 150 L272 164 L264 150 Z" fill="${C.amber}"/></g>
        ${text(240, 222, '0.2×0.2 + 0.3×0.5 + 0.5×0.8 = 0.59', { size: 14, mono: true, weight: 500, fill: C.amber, cls: 'in', d: 2.6 })}
        ${note(270, '权重怎么调，结果都在 0.2 和 0.8 之间', { d: 3.4 })}`,
    },
    {
      title: '前馈网络',
      duration: 11000,
      caption: '前馈网络让每个词自己消化：乘 W1 撑大到四倍，把负数变成 0，再乘 W2 缩回去，加回「借」。中间这一步让两次乘法合不成一次，才能造出新特征。',
      svg: `${title('前馈网络：撑大、关掉负数、缩回')}
        ${label(24, 82, '「借」 512 维', { size: 14, fill: C.ink })}${strip(140, 66, [0.6, -0.3, 0.8, -0.5, 0.2, 0.7, -0.6, 0.4], { w: 20, gap: 6, d: 0.3 })}
        ${label(24, 138, '× W1，撑大 4 倍', { size: 14, fill: C.ink, d: 1 })}${strip(140, 122, mid, { d: 1.2 })}
        ${label(24, 194, 'ReLU 关掉负数', { size: 14, fill: C.amber, d: 2.2 })}${strip(140, 178, mid, { off: true, d: 2.4 })}
        ${label(24, 250, '× W2，缩回', { size: 14, fill: C.ink, d: 3.4 })}${strip(140, 234, [0.5, 0.2, -0.4, 0.7, -0.2, 0.3, 0.6, -0.5], { color: C.violet, w: 20, gap: 6, d: 3.6 })}
        ${note(290, '缩回 512 维，再通过残差加回「借」', { d: 4.4, size: 14 })}`,
    },
    {
      title: '拼成一层',
      duration: 11000,
      caption: '拼起来就是一层：先归一化，进注意力，加回原向量；再归一化，进前馈网络，再加回。主路上的向量原样往下传，每一步只往上加一份补充。',
      svg: `${title('拼成一层')}
        <path class="draw" style="--d:.2s;--t:1.2s" d="M60 62 V282" stroke="${C.lime}" stroke-width="4" fill="none"/>
        ${label(72, 70, '「借」', { size: 14, fill: C.lime })}
        ${line('M60 100 H110', 0.8)}${block(110, 82, 104, '层归一化', C.amber, 0.9)}
        ${line('M214 100 H240', 1.2)}${block(240, 82, 130, '多头注意力', C.orange, 1.3)}
        ${line('M370 100 H420 V140 H73', 1.6)}${plus(60, 140, 2.2)}
        ${line('M60 176 H110', 2.6)}${block(110, 158, 104, '层归一化', C.amber, 2.7)}
        ${line('M214 176 H240', 3)}${block(240, 158, 130, '前馈网络', C.violet, 3.1)}
        ${line('M370 176 H420 V216 H73', 3.4)}${plus(60, 216, 4)}
        ${label(72, 268, '交给下一层', { size: 14, fill: C.lime, d: 4.4 })}
        ${text(300, 262, 'x = x + 注意力(归一化(x))', { size: 13, mono: true, weight: 500, cls: 'in', d: 4.8 })}
        ${text(300, 284, 'x = x + 前馈网络(归一化(x))', { size: 13, mono: true, weight: 500, cls: 'in', d: 5 })}`,
    },
    {
      title: '叠起来',
      duration: 9000,
      caption: '一层的输出和输入一样长，可以一层接一层叠上去。原论文 6 层，GPT-3 叠了 96 层，最后再做一次归一化，拿去预测下一个词。下面的正文把每一步展开讲。',
      svg: `${title('一层接一层叠上去')}
        ${card(16, 66, 136, 150, C.amber, '原论文', '编码器 6 层', '解码器 6 层', { d: 0.3 })}
        ${card(172, 66, 136, 150, C.violet, 'GPT-2', '最大 48 层', '2019', { d: 0.8 })}
        ${card(328, 66, 136, 150, C.lime, 'GPT-3', '96 层', '2020', { d: 1.3 })}
        ${mark(256, '最后做一次层归一化，再预测下一个词', 2.2, { x: 60, size: 15 })}`,
    },
  ],
};
