// 位置编码这篇的动画讲解：每一步是一段 SVG（舞台 480 × 300）加一句旁白，画图函数在 draw.js
import { C, text, title, note, box, word, sentence, bar, shares, clock, arrow, dial, arc, mark } from './draw.js';

const A = [{ t: '小明', c: C.orange }, { t: '把' }, { t: '书', c: C.lime }, { t: '借', f: true }, { t: '给了' }, { t: '小红', c: C.violet }];
const B = [{ t: '小红', c: C.violet }, { t: '把' }, { t: '书', c: C.lime }, { t: '借', f: true }, { t: '给了' }, { t: '小明', c: C.orange }];
const share = shares;
const check = (y, s, d) => mark(y, s, d);

export default {
  title: '位置编码，两分钟看一遍',
  steps: [
    {
      title: '两句话',
      duration: 8000,
      caption: '先看一个前提。第三篇里三个头分清了谁借给谁，靠的是模型知道每个词排在第几个。只看注意力本身的计算，它知道吗？',
      svg: `${title('同样的词，不同的顺序')}
        ${text(40, 66, '句子 A', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in' })}${sentence(76, A, { d0: 0.3 })}
        ${text(40, 160, '句子 B · 只换了顺序', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 1.4 })}${sentence(170, B, { d0: 1.6 })}
        ${note(262, '只看注意力的计算，「借」的输出会变吗？', { d: 3.2, fill: C.ink, size: 16 })}`,
    },
    {
      title: '「借」打分',
      duration: 9000,
      caption: '「借」拿自己的 q 和每个词的 k 做点积，softmax 变成百分比，再按百分比把 V 加起来。三步用到的都是词向量本身，没有一步用到位置。',
      svg: `${title('「借」给每个词打分')}
        ${sentence(150, A)}
        <path class="draw" style="--d:1s" d="M273 148 Q171 70 69 148" fill="none" stroke="${C.orange}" stroke-width="2"/>
        <path class="draw" style="--d:1.3s" d="M273 148 Q239 90 205 148" fill="none" stroke="${C.lime}" stroke-width="2"/>
        <path class="draw" style="--d:1.6s" d="M273 148 Q327 70 381 148" fill="none" stroke="${C.violet}" stroke-width="2"/>
        ${bar(40, 212, 408, share({ c: C.orange, t: '小明 30%' }, { c: C.lime, t: '书 30%' }, { c: C.violet, t: '小红 30%' }), { d0: 2.4 })}
        ${text(40, 272, '0.3 V小明 + 0.3 V书 + 0.3 V小红 + …', { size: 15, anchor: 'start', weight: 500, mono: true, cls: 'in', d: 3.6 })}`,
    },
    {
      title: '一袋词',
      duration: 9000,
      caption: '换成「小红把书借给了小明」，加数只是换了位置，和不变，两句话里「借」的输出一模一样。对注意力来说，一句话就是一袋词。',
      svg: `${title('输出一样：一袋词')}
        ${text(40, 66, '句子 A', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in' })}${bar(40, 74, 196, share({ c: C.orange, t: '小明' }, { c: C.lime, t: '书' }, { c: C.violet, t: '小红' }), { d0: 0.3 })}
        ${text(40 + 208, 66, '句子 B', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 1 })}${bar(248, 74, 196, share({ c: C.violet, t: '小红' }, { c: C.lime, t: '书' }, { c: C.orange, t: '小明' }), { d0: 1.3 })}
        ${text(244, 94, '=', { size: 22, fill: C.amber, cls: 'in', d: 2.4 })}
        <rect class="in" style="--d:2.6s" x="120" y="186" width="240" height="90" rx="16" fill="none" stroke="${C.line}" stroke-dasharray="5 5"/>
        ${[[132, 196], [200, 196], [268, 196], [150, 232], [218, 232], [286, 232]].map(([tx, ty], i) =>
          word(40 + i * 68, 124, A[i].t, { color: A[i].c, focus: A[i].f, cls: 'fly', d: 2.8 + i * 0.12, vars: `--dx:${tx - (40 + i * 68)}px;--dy:${ty - 124}px` })).join('')}
        ${note(292, '没有先后，只有一堆词', { d: 4, size: 14 })}`,
    },
    {
      title: '贴座位号',
      duration: 9000,
      caption: '办法是在进注意力之前，给每个词贴上座位号：每个座位一个专属的位置向量 p，和词向量一样长，按维度逐个相加。',
      svg: `${title('每张卡片贴上座位号')}
        ${sentence(118, A)}
        ${A.map((w, i) => `<g class="pop" style="--d:${1.2 + i * 0.15}s"><circle cx="${69 + i * 68}" cy="104" r="13" fill="${C.violet}"/>${text(69 + i * 68, 109, String(i + 1), { size: 14, fill: '#06060a' })}</g>`).join('')}
        ${text(40, 206, '「借」的词向量 x', { size: 15, anchor: 'start', weight: 500, cls: 'in', d: 2.6 })}${text(250, 206, '[ 0.30, -0.50,  0.80 ]', { size: 15, anchor: 'start', mono: true, cls: 'in', d: 2.6, fill: C.orange })}
        ${text(40, 236, '第 4 个座位的 p', { size: 15, anchor: 'start', weight: 500, cls: 'in', d: 3.4 })}${text(250, 236, '[-0.76, -0.65,  0.04 ]', { size: 15, anchor: 'start', mono: true, cls: 'in', d: 3.4, fill: C.violet })}
        <path class="in" style="--d:4.2s" d="M250 248 H440" stroke="${C.line}"/>
        ${text(40, 270, '送进注意力 x + p', { size: 15, anchor: 'start', weight: 500, cls: 'in', d: 4.4 })}${text(250, 270, '[-0.46, -1.15,  0.84 ]', { size: 15, anchor: 'start', mono: true, cls: 'in', d: 4.4, fill: C.lime })}`,
    },
    {
      title: '三个条件',
      duration: 9000,
      caption: '位置向量要满足三条：每个座位都不一样；数要小，盖不住词义；只由座位决定，和句子多长无关，「往右一格」在哪里都长得一样。',
      svg: `${title('合格的位置向量要满足三条')}
        ${check(100, '每个座位的 p 都不一样', 0.6)}
        ${check(160, '数要小，盖不住词义', 1.8)}
        ${check(220, '只由座位决定，「往右一格」在哪都一样', 3)}
        ${note(276, '接下来的几种写法，都拿这三条来检验', { d: 4.4 })}`,
    },
    {
      title: '直接加序号',
      duration: 10000,
      caption: '最直接的写法：每一维都加上序号。排到第 5000 个座位时，词义的差别只有 0.1，座位号却是 5000，点积里冒出 5000 乘 5000，分数只看位置，不看词义。',
      svg: `${title('写法一：每一维直接加序号')}
        ${text(40, 76, '猫 0.3 → 5000.3', { size: 15, anchor: 'start', mono: true, weight: 500, cls: 'in', d: 0.4 })}${text(260, 76, '狗 0.4 → 5000.4', { size: 15, anchor: 'start', mono: true, weight: 500, cls: 'in', d: 0.8 })}
        ${text(40, 118, '词义的差别', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 1.4 })}
        <g class="grow" style="--d:1.6s"><rect x="40" y="126" width="6" height="22" rx="3" fill="${C.lime}"/></g>${text(54, 142, '0.1', { size: 14, anchor: 'start', mono: true, fill: C.lime, cls: 'in', d: 2 })}
        ${text(40, 184, '座位号', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 2.4 })}
        <g class="grow" style="--d:2.6s;--t:1.8s"><rect x="40" y="192" width="408" height="22" rx="3" fill="${C.orange}"/></g>${text(444, 208, '5000', { size: 14, anchor: 'end', mono: true, fill: '#06060a', cls: 'in', d: 4 })}
        ${note(256, '点积里冒出 5000 × 5000，词义贡献的 1 左右看不见了', { d: 4.6, fill: C.ink })}
        ${note(282, '违反第二条：数太大，盖住了词义', { d: 5.4, fill: C.orange, size: 14 })}`,
    },
    {
      title: '除以句长',
      duration: 10000,
      caption: '那就除以句子长度，让它落在 0 到 1 之间。可是 10 个词的句子里相邻两个词差 0.1，1000 个词的文章里相邻只差 0.001，同一个 0.5 指的是不同的座位。',
      svg: `${title('写法二：序号 ÷ 句子长度')}
        ${text(40, 80, '10 个词的句子', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 0.3 })}
        <g class="in" style="--d:.5s"><path d="M40 110 H440" stroke="rgba(255,255,255,.35)" stroke-width="2"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${40 + i * 40} 102 v16" stroke="rgba(255,255,255,.35)" stroke-width="2"/>`).join('')}</g>
        <g class="pop" style="--d:1.2s"><circle cx="240" cy="110" r="9" fill="${C.orange}"/></g>${text(240, 140, '第 5 个词 = 0.5，相邻差 0.1', { size: 14, fill: C.orange, weight: 500, cls: 'in', d: 1.5 })}
        ${text(40, 182, '1000 个词的文章', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 2.4 })}
        <g class="in" style="--d:2.6s"><path d="M40 212 H440" stroke="rgba(255,255,255,.35)" stroke-width="2"/>${Array.from({ length: 101 }, (_, i) => `<path d="M${40 + i * 4} ${i % 10 === 0 ? 204 : 208} v${i % 10 === 0 ? 16 : 8}" stroke="rgba(255,255,255,.3)" stroke-width="1"/>`).join('')}</g>
        <g class="pop" style="--d:3.3s"><circle cx="240" cy="212" r="9" fill="${C.violet}"/></g>${text(240, 242, '第 500 个词 = 0.5，相邻差 0.001', { size: 14, fill: C.violet, weight: 500, cls: 'in', d: 3.6 })}
        ${note(282, '违反第三条：「一步」没有固定的长度', { d: 4.8, fill: C.orange, size: 14 })}`,
    },
    {
      title: '一根针',
      duration: 10000,
      caption: '把座位号想成钟面上的时刻：读数永远不大，往后一格就是走一秒，在哪里都一样。可是只有一根针，转一圈就回到原处，座位 5 和座位 65 分不开。',
      svg: `${title('写法三：座位号当成钟面读数')}
        <g class="in" style="--d:.3s">${clock(140, 172, 72, C.orange, { from: 30, to: 390, t: 3, d: 1.6 })}</g>
        ${text(300, 130, '座位 5', { size: 17, anchor: 'start', cls: 'in', d: 0.8 })}${text(300, 154, '针在 30°', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 1 })}
        ${text(300, 196, '座位 65', { size: 17, anchor: 'start', cls: 'in', d: 4.6 })}${text(300, 220, '转了一圈，又是 30°', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 4.8 })}
        ${text(300, 258, '读数相同，分不开', { size: 15, fill: C.orange, anchor: 'start', cls: 'in', d: 5.6 })}`,
    },
    {
      title: '一排钟',
      duration: 10000,
      caption: '所以用一排走速不同的钟。原论文把 512 维分成 256 个钟，快钟分相邻的座位，慢钟分远处的座位，合起来几万个座位里没有两个读数相同。',
      svg: `${title('一排走速不同的钟')}
        ${[[80, 8, C.orange], [190, 32, C.amber], [300, 128, C.violet], [410, 512, C.lime]].map(([cx, period, color], i) =>
          `<g class="in" style="--d:${0.3 + i * 0.2}s">${clock(cx, 150, 44, color, { from: 0, to: (13 / period) * 360, t: 2.4, d: 1.4 })}${text(cx, 216, `${period} 格一圈`, { size: 14, fill: C.dim, weight: 500 })}</g>`).join('')}
        ${text(240, 86, '座位 0 → 13', { size: 14, fill: C.dim, weight: 500, cls: 'in', d: 1.2 })}
        ${text(240, 258, '座位 13：[-0.71, -0.71, 0.56, -0.83, 0.60, 0.80, …]', { size: 14, mono: true, weight: 500, cls: 'in', d: 4 })}
        ${note(284, '快钟分近处，慢钟分远处，合起来每个座位独一无二', { d: 4.8, size: 14 })}`,
    },
    {
      title: '查表',
      duration: 9000,
      caption: '另一条路是查表：每个座位一行数，随机初始化后和模型一起训练。BERT 的表有 512 行，第 513 个词往后就没有位置可查，只能截断。',
      svg: `${title('写法四：查表')}
        ${['座位 0', '座位 1', '座位 2', '…', '座位 511'].map((s, i) => `<g class="in" style="--d:${0.3 + i * 0.2}s">${box(120, 58 + i * 26, 240, 22)}${text(132, 74 + i * 26, s, { size: 14, anchor: 'start', weight: 500 })}${s === '…' ? '' : Array.from({ length: 8 }, (_, k) => `<rect x="${222 + k * 16}" y="${64 + i * 26}" width="10" height="10" rx="2" fill="${C.violet}" fill-opacity="${0.35 + ((i * 3 + k * 5) % 7) / 10}"/>`).join('')}</g>`).join('')}
        <g class="in" style="--d:1.8s"><rect x="120" y="188" width="240" height="22" rx="9" fill="none" stroke="${C.orange}" stroke-dasharray="4 4"/>${text(132, 204, '座位 512', { size: 14, anchor: 'start', weight: 500, fill: C.orange })}${text(340, 204, '没有这一行', { size: 14, anchor: 'end', weight: 500, fill: C.orange })}</g>
        ${note(246, '第 513 个词往后拿不到位置向量，只能截断', { d: 2.6, fill: C.ink })}
        ${note(276, 'BERT 最长 512 个词，GPT-2 最长 1024 个词，就是表的行数', { d: 3.4, size: 14 })}`,
    },
    {
      title: 'RoPE 转箭头',
      duration: 9000,
      caption: '现在大模型用 RoPE：不碰词向量，先照常算出 q 和 k，再按座位旋转它们，第 i 个座位转 i 乘 θ，座位越靠后转得越多。',
      svg: `${title('RoPE：按座位转箭头')}
        <g class="in">${dial(150, 176, 84)}</g>
        ${arrow(150, 176, 84, C.orange, { from: 0, to: 30, t: 1, d: 1 })}
        ${arrow(150, 176, 84, C.lime, { from: 0, to: 90, t: 1.4, d: 1.4 })}
        ${arc(150, 176, 38, 30, 90, { d: 3 })}${text(200, 140, '60°', { size: 15, fill: C.amber, cls: 'in', d: 3.4 })}
        ${text(290, 120, '座位 1 的 q', { size: 17, fill: C.orange, anchor: 'start', cls: 'in', d: 1 })}${text(290, 144, '转 1 × 30° = 30°', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 1.2 })}
        ${text(290, 190, '座位 3 的 k', { size: 17, fill: C.lime, anchor: 'start', cls: 'in', d: 1.6 })}${text(290, 214, '转 3 × 30° = 90°', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 1.8 })}
        ${text(290, 258, '夹角 60°', { size: 16, fill: C.amber, anchor: 'start', cls: 'in', d: 3.4 })}`,
    },
    {
      title: '夹角不变',
      duration: 10000,
      caption: '两支箭头的点积只由夹角决定，夹角是 (j − i) 乘 θ。座位 1 和 3、座位 5 和 7 都隔两格，夹角都是 60°，分数一样。相对位置直接进了注意力分数。',
      svg: `${title('两个都往后挪，夹角不变')}
        <g class="in">${dial(150, 176, 84)}</g>
        ${arrow(150, 176, 84, C.orange, { from: 30, to: 150, t: 1.8, d: 1.2 })}
        ${arrow(150, 176, 84, C.lime, { from: 90, to: 210, t: 1.8, d: 1.2 })}
        ${arc(150, 176, 38, 150, 210, { d: 3.2 })}${text(96, 182, '60°', { size: 15, fill: C.amber, cls: 'in', d: 3.6 })}
        ${text(290, 120, '座位 5 的 q', { size: 17, fill: C.orange, anchor: 'start', cls: 'in', d: 1.2 })}${text(290, 144, '转 150°', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 1.4 })}
        ${text(290, 190, '座位 7 的 k', { size: 17, fill: C.lime, anchor: 'start', cls: 'in', d: 1.6 })}${text(290, 214, '转 210°', { size: 14, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 1.8 })}
        ${text(290, 258, '夹角还是 60°，分数一样', { size: 15, fill: C.amber, anchor: 'start', cls: 'in', d: 3.6 })}
        ${note(292, '夹角 = (j − i) × θ，只看两个词隔了几格', { d: 4.4, size: 14 })}`,
    },
    {
      title: '三种做法',
      duration: 9000,
      caption: '三种做法放在一起：钟面能算任意座位，查表长度写死，RoPE 把相对位置放进分数，LLaMA、Qwen、DeepSeek 都在用它。下面的正文把每一步展开讲。',
      svg: `${title('三种做法')}
        ${[['正弦钟面', '算得出任意座位', '原论文 · 2017', C.amber], ['查表', '长度写死在表里', 'BERT · GPT-2', C.violet], ['RoPE', '相对位置进分数', 'LLaMA · Qwen', C.lime]].map(([name, line1, line2, color], i) =>
          `<g class="in" style="--d:${0.4 + i * 0.5}s"><rect x="${16 + i * 156}" y="70" width="136" height="150" rx="16" fill="rgba(255,255,255,.04)" stroke="${color}"/>
           ${text(84 + i * 156, 112, name, { size: 18, fill: color })}${text(84 + i * 156, 150, line1, { size: 14, weight: 500 })}${text(84 + i * 156, 180, line2, { size: 13, fill: C.dim, weight: 500 })}</g>`).join('')}
        ${note(268, '下面的正文把每一步展开讲，还有两个实验台可以自己动手', { d: 2.2 })}`,
    },
  ],
};
