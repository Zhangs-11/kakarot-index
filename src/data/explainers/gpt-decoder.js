// 解码器和预测下一个词这篇的动画讲解：每一步是一段 SVG（舞台 480 × 300）加一句旁白，画图函数在 draw.js
import { C, text, title, note, label, word, sentence, bar, cells, card, mark } from './draw.js';

// 一行横条：左边名字，右边按比例长出来的条和百分比
const shareRow = (y, name, p, color, d) =>
  `${text(120, y + 15, name, { size: 15, anchor: 'end', weight: 600, cls: 'in', d })}
   <rect x="136" y="${y}" width="280" height="20" rx="5" fill="rgba(255,255,255,.06)"/>
   <g class="grow" style="--d:${d + 0.2}s"><rect x="136" y="${y}" width="${Math.max(4, 280 * p)}" height="20" rx="5" fill="${color}"/></g>
   ${text(426, y + 15, `${Math.round(p * 1000) / 10}%`, { size: 14, anchor: 'start', mono: true, weight: 500, cls: 'in', d: d + 0.5 })}`;

// 一排词块：每块宽 46，间隔 6；c 是颜色，新接上去的词用青柠色
const chips = (y, items, d) =>
  items.map((item, i) => word(24 + i * 52, y, item.t, { w: 46, h: 34, size: 15, color: item.c, d: d + i * 0.06 })).join('');
const W = t => ({ t });
const NEW = t => ({ t, c: C.lime });
const BASE = ['小明', '借', '了', '一', '本'].map(W);
const arrowText = (x, y, d) => text(x, y, '→', { size: 18, fill: C.dim, cls: 'in', d });

// 温度一行：三个词的概率切成一条
const tempBar = (y, probs, d) =>
  bar(32, y, 416, probs.map((p, i) => ({ p, c: [C.lime, C.violet, C.amber][i], t: p > 0.12 ? `${['书', '小说', '杂志'][i]} ${Math.round(p * 100)}%` : '' })), { d0: d, h: 26, dstep: 0.15, size: 13 });

const WORDS = ['小明', '借', '了', '一', '本', '书'];

export default {
  title: '解码器和预测下一个词，两分钟看一遍',
  steps: [
    {
      title: '叠完以后',
      duration: 8000,
      caption: '第五篇说，所有层走完以后，只拿最后一个位置的向量来预测下一个词。输入「小明借了一本」，最后一个位置是「本」。',
      svg: `${title('叠完所有层以后')}
        ${sentence(80, [W('小明'), W('借'), W('了'), W('一'), { t: '本', f: true }], { d0: 0.2, dstep: 0.1 })}
        ${word(390, 80, '？', { color: C.amber, d: 1.2 })}
        ${label(40, 168, '「本」这个位置最后的向量（GPT-2 小模型是 768 维）', { d: 1.6 })}
        ${cells(40, 184, ['0.9', '0.1', '0.8'], { color: C.orange, w: 56, h: 30, d: 1.8 })}${text(236, 205, '…', { size: 18, fill: C.dim, cls: 'in', d: 2.1 })}
        ${note(266, '只用它，猜出下一个词是 5 万个词里的哪一个', { d: 2.8 })}`,
    },
    {
      title: '乘一个矩阵',
      duration: 10000,
      caption: '这个向量乘一个 768 × 50257 的矩阵，得到 50257 个分数，一个词一个，再做 softmax 变成概率。GPT-2 直接拿输入时的词嵌入表当这个矩阵。',
      svg: `${title('乘一个矩阵，得到 5 万个分数')}
        ${word(24, 90, 'h', { w: 84, h: 56, color: C.orange, d: 0.3 })}${label(66, 170, '768 维', { anchor: 'middle', d: 0.5 })}
        ${text(127, 126, '×', { size: 22, fill: C.dim, cls: 'in', d: 0.9 })}
        ${word(146, 90, '词嵌入表', { w: 130, h: 56, d: 1.1 })}${label(211, 170, '768 × 50257', { anchor: 'middle', d: 1.3 })}
        ${text(296, 126, '=', { size: 22, fill: C.dim, cls: 'in', d: 1.7 })}
        ${word(314, 90, '分数', { w: 142, h: 56, color: C.lime, d: 1.9 })}${label(385, 170, '50257 个，一个词一个', { anchor: 'middle', d: 2.1 })}
        ${note(228, 'softmax 以后，就是每个词作为下一个词的概率', { d: 2.8 })}
        ${note(262, '这张表就是输入时把词换成向量的那张表', { d: 3.6, fill: C.lime })}`,
    },
    {
      title: '比方向',
      duration: 10000,
      caption: '矩阵的每一列对应一个词，分数就是 h 和这个词的嵌入向量做点积。方向越接近，分数越高。训练会把最后的向量调到靠近下一个词的方向。',
      svg: `${title('分数 = h 和每个词的嵌入做点积')}
        ${label(100, 86, 'h', { size: 15, fill: C.orange, anchor: 'end' })}
        ${cells(130, 66, ['0.9', '0.1', '0.8'], { color: C.orange, w: 56, h: 28, d: 0.3 })}
        ${[['书', ['1', '0', '1'], '1.7', C.lime], ['跑', ['0', '1', '0'], '0.1', C.violet], ['苹果', ['0.5', '0', '-1'], '-0.35', C.amber]].map(([w, v, s, c], i) =>
          `${label(100, 132 + i * 42, w, { size: 15, fill: c, anchor: 'end', d: 1 + i * 0.5 })}${cells(130, 112 + i * 42, v, { color: c, w: 56, h: 28, d: 1.1 + i * 0.5 })}${text(430, 132 + i * 42, s, { size: 16, mono: true, fill: c, anchor: 'end', cls: 'pop', d: 1.5 + i * 0.5 })}`).join('')}
        ${note(270, '「书」和 h 的方向最接近，分数最高', { d: 3.4, fill: C.lime, size: 16 })}`,
    },
    {
      title: '接上去再跑',
      duration: 10000,
      caption: '跑一遍只得到一个词。把「书」接到输入末尾，再跑一遍，得到「。」；再接上，再跑。预测出结束符或写到长度上限就停下，这叫自回归。',
      svg: `${title('写一个词，接到末尾，再跑一遍')}
        ${chips(66, BASE, 0.2)}${arrowText(290, 89, 0.7)}${word(310, 66, '书', { w: 46, h: 34, size: 15, color: C.lime, d: 0.9 })}
        ${chips(126, [...BASE, NEW('书')], 1.4)}${arrowText(342, 149, 1.9)}${word(362, 126, '。', { w: 46, h: 34, size: 15, color: C.lime, d: 2.1 })}
        ${chips(186, [...BASE, W('书'), NEW('。')], 2.6)}${arrowText(394, 209, 3.1)}${word(412, 186, '结束', { w: 56, h: 34, size: 15, color: C.orange, d: 3.3 })}
        ${note(272, '预测出结束符，或者写到长度上限，就停下', { d: 3.8 })}`,
    },
    {
      title: '前面的词会变',
      duration: 10000,
      caption: '按前几篇的注意力，第二遍里「借」能看到新来的「书」，会分一部分注意力给它，结果就变了。而且写到「借」的时候，「书」还没写出来。',
      svg: `${title('第二遍，「借」会变吗')}
        ${label(32, 84, '第 1 遍：「借」的注意力', { size: 15, fill: C.ink })}
        ${bar(32, 96, 416, [{ p: 0.3, c: C.orange, t: '小明' }, { p: 0.4, c: C.amber, t: '借' }, { p: 0.3, c: C.faint, t: '了 一 本' }], { d0: 0.3 })}
        ${label(32, 164, '第 2 遍：多了「书」', { size: 15, fill: C.ink, d: 1.4 })}
        ${bar(32, 176, 416, [{ p: 0.22, c: C.orange, t: '小明' }, { p: 0.3, c: C.amber, t: '借' }, { p: 0.2, c: C.faint, t: '了 一 本' }, { p: 0.28, c: C.lime, t: '书' }], { d0: 1.6 })}
        ${note(240, '「借」分了一部分给「书」，结果变了', { d: 2.8 })}
        ${note(272, '等于提前看了还没写出来的答案', { d: 3.6, fill: C.orange })}`,
    },
    {
      title: '遮罩',
      duration: 10000,
      caption: '解码器规定每个词只能看自己和前面的词。做法是 softmax 之前，把后面词的分数设成负无穷。e 的负无穷次方是 0，剩下两个词分到 31% 和 69%。',
      svg: `${title('遮罩：后面的分数设成负无穷')}
        ${WORDS.map((w, i) => text(123 + i * 62, 82, w, { size: 15, fill: i === 1 ? C.orange : C.ink, cls: 'in', d: 0.2 + i * 0.05 })).join('')}
        ${label(24, 132, '分数', { d: 0.6 })}${['1.2', '2.0', '0.5', '0.3', '0.1', '1.5'].map((s, i) => text(123 + i * 62, 132, s, { size: 15, mono: true, weight: 500, cls: 'in', d: 0.7 + i * 0.05 })).join('')}
        ${label(24, 180, '遮罩后', { d: 1.4 })}${['1.2', '2.0', '-∞', '-∞', '-∞', '-∞'].map((s, i) => text(123 + i * 62, 180, s, { size: 15, mono: true, weight: 600, fill: i > 1 ? C.orange : C.ink, cls: i > 1 ? 'pop' : 'in', d: 1.6 + i * 0.12 })).join('')}
        ${label(24, 228, 'softmax', { d: 2.6 })}${['31%', '69%', '0', '0', '0', '0'].map((s, i) => text(123 + i * 62, 228, s, { size: 15, mono: true, weight: 600, fill: i < 2 ? C.lime : C.faint, cls: 'in', d: 2.8 + i * 0.05 })).join('')}
        ${note(276, '后面四个词正好分到 0，前两个加起来还是 1', { d: 3.6 })}`,
    },
    {
      title: '一张方阵',
      duration: 9000,
      caption: '实际计算时，所有词两两打分是一张方阵。把对角线右上方全部设成负无穷，每个词就只看自己和前面。这叫因果遮罩，是解码器和普通注意力的主要差别。',
      svg: `${title('所有词一起算：右上角全遮住')}
        ${WORDS.map((w, i) => text(165 + i * 30, 64, w, { size: 12, fill: C.dim, weight: 500, cls: 'in', d: 0.2 })).join('')}
        ${WORDS.map((w, i) => text(142, 89 + i * 30, w, { size: 13, fill: C.dim, weight: 500, anchor: 'end', cls: 'in', d: 0.2 })).join('')}
        ${WORDS.map((_, i) => WORDS.map((__, j) => j <= i
          ? `<g class="pop" style="--d:${0.5 + i * 0.25}s"><rect x="${152 + j * 30}" y="${72 + i * 30}" width="26" height="26" rx="5" fill="${C.lime}" fill-opacity=".35"/></g>`
          : `<g class="in" style="--d:${2.2 + (j - i) * 0.1}s"><rect x="${152 + j * 30}" y="${72 + i * 30}" width="26" height="26" rx="5" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.1)"/>${text(165 + j * 30, 89 + i * 30, '-∞', { size: 10, fill: C.faint, weight: 500 })}</g>`).join('')).join('')}
        ${label(348, 110, '每一行是一个词', { size: 14, d: 2 })}
        ${label(348, 136, '只看自己和前面', { size: 14, d: 2.3 })}
        ${label(348, 182, '这叫因果遮罩', { size: 15, fill: C.lime, d: 3 })}
        ${note(282, '解码器和第二篇的注意力，主要就差这一点', { d: 3.6 })}`,
    },
    {
      title: 'KV 缓存',
      duration: 11000,
      caption: '加了遮罩，前面的词看不到「书」，结果和上一遍一样。所以把每个词每一层的 K 和 V 存起来，新词只算自己：用 Q 和所有 K 打分，再混合所有 V。',
      svg: `${title('KV 缓存：旧词的 K、V 存起来')}
        ${WORDS.map((w, i) => text(86 + i * 66, 74, w, { size: 15, fill: i === 5 ? C.lime : C.ink, cls: 'in', d: i === 5 ? 2.4 : 0.2 })).join('')}
        ${label(40, 106, 'K', { size: 15 })}${label(40, 144, 'V', { size: 15, d: 0.1 })}
        ${WORDS.map((_, i) => word(60 + i * 66, 84, 'K', { w: 52, h: 30, size: 14, color: i === 5 ? C.lime : C.violet, d: i === 5 ? 2.6 : 0.4 + i * 0.08 })
          + word(60 + i * 66, 122, 'V', { w: 52, h: 30, size: 14, color: i === 5 ? C.lime : C.amber, d: i === 5 ? 2.7 : 0.5 + i * 0.08 })).join('')}
        <g class="in" style="--d:2.4s"><rect x="384" y="56" width="70" height="104" rx="10" fill="none" stroke="${C.lime}" stroke-dasharray="4 3"/></g>
        ${label(40, 196, '新词「书」只算自己：Q 和所有 K 打分，混合所有 V', { size: 15, fill: C.ink, d: 1.4 })}
        ${note(236, '再把它的 K、V 也存进去，留给后面的词', { d: 2.8 })}
        ${note(270, '每一步只算一个新词，不用整句重跑', { d: 3.6, fill: C.lime, size: 16 })}`,
    },
    {
      title: '训练：5 道题',
      duration: 10000,
      caption: '训练时整句一次送进去。有遮罩，每个位置都看不到后面，所以一句话跑一遍，就能同时练 5 道「预测下一个词」的题，可以并行算。',
      svg: `${title('训练：一句话跑一遍，5 道题同时做')}
        ${[0, 1, 2, 3, 4].map(r => {
          const y = 80 + r * 40;
          const xs = [56, 98, 132, 166, 200, 234];
          return WORDS.map((w, i) => text(xs[i], y, w, { size: 16, fill: i <= r ? C.ink : C.faint, weight: i <= r ? 700 : 500, cls: 'in', d: 0.3 + r * 0.4 })).join('')
            + arrowText(290, y, 0.5 + r * 0.4)
            + word(320, y - 22, WORDS[r + 1], { w: 52, h: 30, size: 15, color: C.lime, d: 0.6 + r * 0.4 });
        }).join('')}
        ${text(400, 80, '要猜', { size: 13, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 0.3 })}
        ${note(286, '灰色的词对这个位置来说不存在', { d: 3 })}`,
    },
    {
      title: '每道题怎么打分',
      duration: 9000,
      caption: '每道题看模型给正确答案的概率。第 5 道题给「书」的概率是 0.6，损失就是负的 log 0.6，约 0.51。概率越接近 1，损失越接近 0。这叫交叉熵。',
      svg: `${title('每道题怎么打分')}
        ${label(32, 82, '第 5 道题：看到「小明借了一本」，要猜「书」', { size: 15, fill: C.ink })}
        ${shareRow(100, '书', 0.6, C.lime, 0.5)}${shareRow(132, '小说', 0.25, C.violet, 0.7)}${shareRow(164, '其他词', 0.15, C.faint, 0.9)}
        ${text(240, 226, '损失 = −log 0.6 ≈ 0.51', { size: 19, mono: true, fill: C.amber, cls: 'pop', d: 2 })}
        ${note(268, '给正确答案的概率越接近 1，损失越接近 0', { d: 3 })}`,
    },
    {
      title: '输入用原句',
      duration: 10000,
      caption: '模型在第 3 道题猜错成「过」，第 4 道题的输入仍然用原句「小明借了」。用自己猜的，错误会越滚越大，也没法并行。这叫教师强制。',
      svg: `${title('猜错了，下一题照样用原句')}
        ${label(40, 84, '第 3 道题：看到「小明借」，模型猜成了「过」', { size: 15, fill: C.ink })}
        ${label(40, 120, '第 4 道题的输入用哪个？', { size: 14, d: 0.8 })}
        ${mark(166, '原句：小明借了', 1.4, { ok: true })}
        ${mark(210, '模型猜的：小明借过', 2, { ok: false })}
        ${note(256, '用猜的，错误会越滚越大，也没法并行', { d: 2.8 })}
        ${note(286, '这叫教师强制', { d: 3.4, fill: C.lime, size: 16 })}`,
    },
    {
      title: '每次都一样',
      duration: 10000,
      caption: '生成时如果每一步都选概率最大的，参数和输入都一样，写十次就十次一模一样，还容易绕圈。实际大多按概率抽签，叫采样。',
      svg: `${title('选最大的，还是按概率抽签')}
        ${text(128, 78, '每步选最大的', { size: 16, fill: C.orange, cls: 'in', d: 0.2 })}
        ${text(352, 78, '按概率抽签', { size: 16, fill: C.lime, cls: 'in', d: 1.6 })}
        ${[0, 1, 2, 3].map(i => text(128, 114 + i * 32, '…借了一本书。', { size: 15, weight: 500, cls: 'in', d: 0.5 + i * 0.2 })).join('')}
        ${['…借了一本书。', '…借了一本小说。', '…借了一本书，', '…借了一本杂志。'].map((s, i) => text(352, 114 + i * 32, s, { size: 15, weight: 500, cls: 'in', d: 1.9 + i * 0.2 })).join('')}
        <path class="in" style="--d:.2s" d="M240 64 V230" stroke="${C.line}"/>
        ${note(268, '常见的词常被抽中，偶尔换一个', { d: 3.2 })}`,
    },
    {
      title: '温度',
      duration: 10000,
      caption: '抽签前可以调温度：分数先除以 T 再做 softmax。T 小于 1，差距拉大，更保守；T 大于 1，差距压小，冷门词更容易被抽中。',
      svg: `${title('温度：分数先除以 T，再 softmax')}
        ${label(32, 76, 'T = 0.5，分数变成 [4, 2, 0]', { size: 14, fill: C.ink })}${tempBar(86, [0.867, 0.117, 0.016], 0.3)}
        ${label(32, 142, 'T = 1，分数 [2, 1, 0]', { size: 14, fill: C.ink, d: 1.2 })}${tempBar(152, [0.665, 0.245, 0.09], 1.4)}
        ${label(32, 208, 'T = 2，分数变成 [1, 0.5, 0]', { size: 14, fill: C.ink, d: 2.3 })}${tempBar(218, [0.506, 0.307, 0.186], 2.5)}
        ${note(280, '温度越低越保守，温度越高越随意', { d: 3.4 })}`,
    },
    {
      title: '只留解码器',
      duration: 10000,
      caption: '原版 Transformer 为翻译设计，有编码器和解码器，要成对的原文和译文。GPT 只留下带遮罩的解码器，把原文放在前面接着写，任何文字都能拿来训练。',
      svg: `${title('GPT：只留下解码器')}
        ${card(16, 60, 214, 160, C.amber, '原版 2017', '编码器 + 解码器', '要成对的原文和译文', { d: 0.3 })}
        ${card(250, 60, 214, 160, C.lime, 'GPT', '只有解码器', '任何文字都能训练', { d: 1.2 })}
        ${note(258, '翻译变成接着写：英文：I borrowed a book. 中文：', { d: 2.4, size: 14 })}
        ${note(286, '→ 我借了一本书', { d: 3, fill: C.lime })}`,
    },
    {
      title: '越做越大',
      duration: 9000,
      caption: '数据不再受限，模型就能做大：GPT-1 有 1.17 亿参数，GPT-2 有 15 亿，GPT-3 有 1750 亿。它们都只做一件事：预测下一个词。下面的正文把每一步展开讲。',
      svg: `${title('只做一件事，越做越大')}
        ${card(16, 62, 136, 150, C.amber, 'GPT-1', '1.17 亿参数', '2018', { d: 0.3 })}
        ${card(172, 62, 136, 150, C.violet, 'GPT-2', '15 亿参数', '2019', { d: 0.8 })}
        ${card(328, 62, 136, 150, C.lime, 'GPT-3', '1750 亿参数', '2020', { d: 1.3 })}
        ${mark(256, '都只做一件事：预测下一个词', 2.2, { x: 60, size: 15 })}`,
    },
  ],
};
