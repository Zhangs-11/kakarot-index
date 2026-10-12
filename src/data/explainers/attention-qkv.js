// 第二篇「注意力分数是怎么算出来的：Q、K、V」的动画讲解
import { C, text, title, note, label, box, word, sentence, bar, cells, stroke, mark, card, pill } from './draw.js';

const S = [{ t: '我' }, { t: '在' }, { t: '法国', c: C.lime }, { t: '长大', c: C.amber }, { t: '…' }, { t: '北京', c: C.violet }, { t: '…' }, { t: '空格', f: true }];
const row = (y, opts = {}) => sentence(y, S, { x0: 40, step: 55, w: 48, ...opts });
const soft = [{ p: 0.66, c: C.lime, t: '法国 66%' }, { p: 0.24, c: C.violet, t: '北京 24%' }, { p: 0.09, c: C.amber, t: '9%' }, { p: 0.01, c: C.faint }];
const mono = (x, y, s, { d = 0, fill = C.ink, size = 14, anchor = 'start' } = {}) => text(x, y, s, { size, fill, weight: 500, mono: true, anchor, cls: 'in', d });

export default {
  title: 'Q、K、V，两分钟看一遍',
  steps: [
    {
      title: '留下的问题',
      duration: 8000,
      caption: '上一篇讲到，注意力读到要填的空时，回头给每个词打一个相关度分数，「法国」最高。这一篇讲这个分数到底是怎么算出来的。',
      svg: `${title('上一篇留下的问题')}
        ${row(100, { d0: 0.2, dstep: 0.08 })}
        ${bar(40, 170, 408, [{ p: 0.62, c: C.lime, t: '法国 62%' }, { p: 0.12, c: C.amber, t: '长大' }, { p: 0.08, c: C.violet, t: '北京' }, { p: 0.18, c: C.faint }], { d0: 1.2 })}
        ${note(240, '空格回头给每个词打分，「法国」最高', { d: 2.6 })}
        ${note(272, '这个分数到底是怎么算出来的？', { d: 3.2, fill: C.ink, size: 16 })}`,
    },
    {
      title: '搜索引擎',
      duration: 9000,
      caption: '思路和搜索引擎一样。输入「法国 语言」，搜索引擎拿你的关键字和每个网页的标题比，越匹配的排得越靠前，你再点进去读正文。',
      svg: `${title('先看搜索引擎')}
        <g class="in" style="--d:.3s">${box(40, 66, 400, 44)}${text(60, 94, '法国 语言', { size: 17, fill: C.orange, anchor: 'start' })}</g>${pill(360, 76, 'Q 想要的', { color: C.orange, d: 0.8, size: 12 })}
        ${[['法语 — 维基百科', '法语是法国的官方语言，属于罗曼语族……'], ['法国旅游常用语', '去法国旅游，这几句法语要会说……'], ['北京话和普通话', '北京话是普通话的基础方言……']].map(([t, body], i) =>
          `${text(40, 146 + i * 48, t, { size: 15, fill: C.lime, anchor: 'start', cls: 'in', d: 1.2 + i * 0.5 })}${text(40, 167 + i * 48, body, { size: 12, fill: C.dim, weight: 500, anchor: 'start', cls: 'in', d: 1.4 + i * 0.5 })}`).join('')}
        ${pill(392, 134, 'K 标题', { color: C.lime, d: 2.8, size: 12 })}${pill(392, 158, 'V 正文', { color: C.violet, d: 3.2, size: 12 })}
        ${note(290, '拿关键字比标题，匹配的靠前，点进去读的是正文', { d: 3.8, size: 13 })}`,
    },
    {
      title: '三个角色',
      duration: 8000,
      caption: '这里有三个角色：Q 是查询，代表我想要的内容；K 是键，是每个词身上可以被查找到的标签；V 是值，是被选中以后真正拿走的内容。空格发出 Q，前面每个词各自带着 K 和 V。',
      svg: `${title('三个角色')}
        ${card(16, 70, 136, 150, C.orange, 'Q · 查询', '我想要的内容', '空格发出', { d: 0.3 })}
        ${card(172, 70, 136, 150, C.lime, 'K · 键', '被查找的标签', '每个词带着', { d: 0.8 })}
        ${card(328, 70, 136, 150, C.violet, 'V · 值', '真正拿走的内容', '每个词带着', { d: 1.3 })}
        ${note(268, '空格发出 Q，前面每个词各自带着 K 和 V', { d: 2.2 })}`,
    },
    {
      title: 'Q 和 K 写着什么',
      duration: 10000,
      caption: '空格的 Q 用大白话说是「我要填一种语言，是哪国的」。「法国」的 K 是「我是一个国家，他从小长大的地方」，「北京」的 K 是「我是一个城市，他现在住的地方」。空格的 Q 和「法国」的 K 对得更上。',
      svg: `${title('空格的 Q，「法国」的 K')}
        <g class="in" style="--d:.3s">${box(24, 70, 190, 110, `stroke="${C.orange}"`)}${text(44, 98, '空格的 Q', { size: 14, fill: C.orange, anchor: 'start' })}${text(44, 128, '我要填一种语言，', { size: 15, anchor: 'start', weight: 500 })}${text(44, 154, '是哪国的？', { size: 15, anchor: 'start', weight: 500 })}</g>
        <g class="in" style="--d:1s">${box(250, 70, 206, 82, `stroke="${C.lime}"`)}${text(268, 96, '「法国」的 K', { size: 14, fill: C.lime, anchor: 'start' })}${text(268, 120, '我是一个国家，', { size: 14, anchor: 'start', weight: 500 })}${text(268, 140, '他从小长大的地方', { size: 14, anchor: 'start', weight: 500 })}</g>
        <g class="in" style="--d:1.6s">${box(250, 168, 206, 82, `stroke="${C.violet}"`)}${text(268, 194, '「北京」的 K', { size: 14, fill: C.violet, anchor: 'start' })}${text(268, 218, '我是一个城市，', { size: 14, anchor: 'start', weight: 500 })}${text(268, 238, '他现在住的地方', { size: 14, anchor: 'start', weight: 500 })}</g>
        ${stroke('M214 112 H250', C.lime, { delay: 2.4, width: 3 })}${text(232, 102, '匹配', { size: 12, fill: C.lime, weight: 600, cls: 'in', d: 2.8 })}
        ${stroke('M214 140 Q232 200 250 208', 'rgba(141,123,255,.5)', { delay: 2.4, dash: '4 4' })}
        ${note(284, '关键在它们在句子里的身份：「在法国长大」和「住在北京」', { d: 3.4, size: 13 })}`,
    },
    {
      title: '点积',
      duration: 10000,
      caption: '模型里的 Q 和 K 都是一串数字。两串数字一一对应相乘，再全部加起来，这叫点积。「法国」得 2 分，「北京」1 分，「长大」0 分。越多特征对得上，分数越高。',
      svg: `${title('点积：对应相乘，再相加')}
        ${label(24, 96, '空格的 Q', { d: 0.3, fill: C.orange })}${cells(130, 76, [1, 1, 0], { color: C.orange, w: 36, d: 0.4 })}
        ${label(24, 146, '「法国」的 K', { d: 1 })}${cells(130, 126, [1, 1, 0], { color: C.lime, w: 36, d: 1.1 })}${mono(270, 146, '1×1+1×1+0×0 = 2', { d: 1.8, fill: C.lime })}
        ${label(24, 196, '「北京」的 K', { d: 2.2 })}${cells(130, 176, [1, 0, 0], { color: C.violet, w: 36, d: 2.3 })}${mono(270, 196, '1×1+1×0+0×0 = 1', { d: 3, fill: C.violet })}
        ${label(24, 246, '「长大」的 K', { d: 3.4 })}${cells(130, 226, [0, 0, 1], { color: C.amber, w: 36, d: 3.5 })}${mono(270, 246, '1×0+1×0+0×1 = 0', { d: 4.2, fill: C.amber })}
        ${note(288, '越多特征对得上，分数越高', { d: 4.8, size: 14 })}`,
    },
    {
      title: '分数不能直接用',
      duration: 9000,
      caption: '点积算出来的 2、1、0 还不能直接用，要变成一组百分比：每个都是正数，加起来 100%。而且真实的点积可能是负数，比如句子开头的「我」和空格几乎无关，点积可能是 -3。',
      svg: `${title('分数还不能直接用')}
        ${[['法国', 2, C.lime], ['北京', 1, C.violet], ['长大', 0, C.amber], ['我', -3, C.faint]].map(([w, v, c], i) => `${word(60 + i * 100, 86, w, { color: c === C.faint ? C.ink : c, d: 0.3 + i * 0.25 })}${mono(89 + i * 100, 150, String(v), { d: 0.5 + i * 0.25, size: 20, anchor: 'middle', fill: c === C.faint ? C.dim : c })}`).join('')}
        ${note(214, '要变成一组百分比：每个都是正数，加起来 100%', { d: 1.8 })}
        ${note(244, '真实的点积可能是负数，比如「我」的 -3', { d: 2.4, size: 14 })}
        ${note(284, '怎么变？', { d: 3, fill: C.ink, size: 16 })}`,
    },
    {
      title: '都加 3？',
      duration: 10000,
      caption: '一个容易想到的办法：每个都加上一个数变成正数，再除以总和。但加几没有标准，加 3 和加 4 是两组结果；而且差距被压平了，「法国」明显最高，却只分到四成。',
      svg: `${title('办法一：每个都加上 3')}
        ${mono(40, 90, '2+3=5    1+3=4    0+3=3    -3+3=0', { d: 0.4, size: 15 })}
        ${bar(40, 116, 408, [{ p: 0.42, c: C.lime, t: '法国 42%' }, { p: 0.33, c: C.violet, t: '北京 33%' }, { p: 0.25, c: C.amber, t: '长大 25%' }], { d0: 1.2 })}
        ${mark(206, '加几没有标准：加 4 又是另一组结果', 2.6, { ok: false, size: 15 })}
        ${mark(256, '差距被压平：「法国」明显最高，只分到四成', 3.4, { ok: false, size: 15 })}`,
    },
    {
      title: 'softmax',
      duration: 10000,
      caption: 'Transformer 用 e 的分数次方来变正数，再除以总和，这叫 softmax。e 的任何次方都是正数，不用挑加几；而且分数每多 1 就乘约 2.7 倍，高分和低分的差距拉开，注意力集中到「法国」上。',
      svg: `${title('softmax：用 e 的分数次方')}
        ${mono(40, 90, 'e²≈7.4   e¹≈2.7   e⁰=1   e⁻³≈0.05', { d: 0.4, size: 15 })}
        ${bar(40, 116, 408, soft, { d0: 1.2 })}
        ${mark(206, '都是正数，不用挑加几', 2.6, { size: 15 })}
        ${mark(256, '分数每多 1 就乘 2.7 倍，差距拉开，注意力集中', 3.4, { size: 15 })}`,
    },
    {
      title: '除以 √d',
      duration: 9000,
      caption: '真实的 Q 和 K 有几十到上百个数，点积很容易变得很大。分数太大，softmax 会把几乎全部注意力给一个词，模型很难学。所以先除以 Q 长度的平方根 √d，Q 有 64 个数时就除以 8。',
      svg: `${title('先除以 √d，再 softmax')}
        ${label(40, 82, '分数太大时', { d: 0.3 })}
        ${bar(40, 90, 408, [{ p: 0.985, c: C.lime, t: '法国 ≈100%' }, { p: 0.015, c: C.faint }], { d0: 0.6 })}
        ${label(40, 162, '除以 √d 缩小以后', { d: 1.8 })}
        ${bar(40, 170, 408, soft, { d0: 2.1 })}
        ${note(242, '分数太大，注意力几乎全给一个词，模型很难学', { d: 3.2, size: 14 })}
        ${note(272, 'Q 有 64 个数时就除以 8', { d: 3.8, size: 14 })}`,
    },
    {
      title: '加权求和',
      duration: 10000,
      caption: '有了百分比，用每个百分比乘上对应词的 V，再全部加起来，这叫加权求和。空格拿到的内容大部分来自「法国」，混进一点「北京」和「长大」。不只拿第一名，因为信息常分散在几个词里，模型也要能平滑地学。',
      svg: `${title('加权求和：按百分比取 V')}
        ${mono(60, 92, '66% × V法国', { d: 0.3, fill: C.lime, size: 16 })}
        ${mono(60, 124, '+ 24% × V北京', { d: 0.8, fill: C.violet, size: 16 })}
        ${mono(60, 156, '+ 9% × V长大', { d: 1.3, fill: C.amber, size: 16 })}
        ${mono(60, 188, '+ 0.4% × V我 + …', { d: 1.8, fill: C.dim, size: 16 })}
        ${label(300, 92, '= 空格拿到的内容', { d: 2.4, fill: C.ink })}
        ${bar(300, 104, 150, soft.map(s => ({ ...s, t: '' })), { d0: 2.6, h: 84, dstep: 0.15 })}
        ${note(248, '大部分来自「法国」，混进一点「北京」和「长大」', { d: 3.4, size: 14 })}
        ${note(278, '不只拿第一名：信息常分散在几个词里，模型也要平滑地学', { d: 4, size: 13 })}`,
    },
    {
      title: 'K、V 分开',
      duration: 10000,
      caption: '「法国」身上有两种信息：「他从小长大的地方」用来让空格找到自己，这是 K；找到以后真正要拿走的是「法语」，这是 V。标签只用来被找到，内容才拿去用，挤在一串数字里会互相干扰。',
      svg: `${title('为什么 K 和 V 要分开')}
        <g class="in" style="--d:.3s">${box(150, 64, 180, 170)}${text(240, 94, '法国', { size: 20 })}</g>
        <g class="in" style="--d:.9s">${text(170, 128, 'K', { size: 13, fill: C.lime, anchor: 'start' })}${text(170, 150, '他从小长大的地方', { size: 14, anchor: 'start', weight: 500 })}</g>
        <g class="in" style="--d:1.9s">${text(170, 186, 'V', { size: 13, fill: C.violet, anchor: 'start' })}${text(170, 208, '法语', { size: 14, anchor: 'start', weight: 500 })}</g>
        ${label(30, 128, '空格的 Q', { d: 1.2, fill: C.orange, size: 13 })}${stroke('M44 140 H150', C.lime, { delay: 1.4, width: 2.5 })}${label(44, 160, '负责被找到', { d: 1.7, size: 12, fill: C.lime })}
        ${stroke('M330 200 H436', C.violet, { delay: 2.4, width: 2.5 })}${label(436, 188, '拿去用', { d: 2.7, size: 12, fill: C.violet, anchor: 'end' })}${label(436, 220, '→ 空格', { d: 2.9, size: 13, fill: C.orange, anchor: 'end' })}
        ${note(272, '标签只用来被找到，内容才拿去用；挤在一串数字里会互相干扰', { d: 3.4, size: 13 })}`,
    },
    {
      title: 'Q、K、V 从哪来',
      duration: 10000,
      caption: '每个词本来只有一串数字。模型准备了三个矩阵，这串数字分别乘上它们，就得到这个词的 Q、K、V。三个矩阵一开始随机，训练时猜错就微调，最后学出该问什么、贴什么标签、交出什么。',
      svg: `${title('Q、K、V 从哪里来')}
        <g class="in" style="--d:.3s">${box(40, 128, 90, 52)}${text(85, 152, '法国', { size: 17 })}${text(85, 170, '一串数字 x', { size: 11, fill: C.dim, weight: 500 })}</g>
        ${[['Q', 'W_Q', C.orange, 80], ['K', 'W_K', C.lime, 154], ['V', 'W_V', C.violet, 228]].map(([name, w, color, y], i) =>
          `${stroke(`M130 154 Q230 ${y + 22} 330 ${y + 22}`, color, { delay: 1 + i * 0.5, width: 2 })}${text(220, y + 12, `× ${w}`, { size: 13, fill: color, weight: 500, mono: true, cls: 'in', d: 1.3 + i * 0.5 })}
           <g class="in" style="--d:${1.5 + i * 0.5}s">${box(330, y, 100, 44, `stroke="${color}"`)}${text(380, y + 28, name, { size: 18, fill: color })}</g>`).join('')}
        ${note(292, '三个矩阵一开始随机，训练时猜错就微调，慢慢学出该问什么、贴什么、交什么', { d: 3.2, size: 12 })}`,
    },
    {
      title: '一行公式',
      duration: 9000,
      caption: '合起来就是论文里的一行公式：Q 和每个 K 做点积打分，除以 √d 缩小，softmax 变成百分比，再按百分比把各个词的 V 加起来。每个词的计算互不依赖，所以能并行。',
      svg: `${title('合起来：一行公式')}
        ${mono(240, 110, 'Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V', { d: 0.4, size: 17, anchor: 'middle' })}
        ${[['① Q·Kᵀ：点积打分', C.orange], ['② ÷ √d：缩小', C.amber], ['③ softmax：变成百分比', C.lime], ['④ · V：加权求和', C.violet]].map(([s, color], i) => text(120, 166 + i * 30, s, { size: 15, fill: color, anchor: 'start', weight: 600, cls: 'in', d: 1.2 + i * 0.6 })).join('')}
        ${note(292, '每个词的计算互不依赖，所以能并行', { d: 3.8, size: 13 })}`,
    },
  ],
};
