// 第一篇「Transformer 到底解决了什么问题」的动画讲解
import { C, text, title, note, label, box, word, sentence, bar, stroke, mark, pill } from './draw.js';

// 八个词的句子，格宽 48，间距 55：第 i 个词左边 x = 40 + i × 55
const S = [{ t: '我' }, { t: '在' }, { t: '法国', c: C.lime }, { t: '长大' }, { t: '…' }, { t: '北京', c: C.violet }, { t: '…' }, { t: '空格', f: true }];
const row = (y, opts = {}) => sentence(y, S, { x0: 40, step: 55, w: 48, ...opts });
// 一串首尾相连的记忆胶囊，一个接一个亮起来
const chain = (y, n, d0, dstep) => Array.from({ length: n }, (_, i) => {
  const x = 44 + i * 55;
  return `<g class="in" style="--d:${d0 + i * dstep}s">${box(x, y, 40, 24)}${text(x + 20, y + 16, '记忆', { size: 12, fill: C.dim, weight: 500 })}</g>${i < n - 1 ? stroke(`M${x + 40} ${y + 12} H${x + 55}`, C.amber, { delay: d0 + i * dstep + 0.2, width: 2 }) : ''}`;
}).join('');
const blocks = (y, n, d0, dstep, color) => Array.from({ length: n }, (_, i) => `<g class="grow" style="--d:${d0 + i * dstep}s"><rect x="${40 + i * 68}" y="${y}" width="58" height="40" rx="8" fill="${color}"/>${text(69 + i * 68, y + 25, `第 ${i + 1} 词`, { size: 12, fill: '#06060a' })}</g>`).join('');

export default {
  title: 'Transformer 解决了什么，两分钟看一遍',
  steps: [
    {
      title: 'RNN 读法',
      duration: 9000,
      caption: '2017 年之前，处理文字的模型主要是 RNN。它一个词一个词往下读，每读一个词就把记忆更新一次，读到最后再根据记忆预测下一个词。',
      svg: `${title('RNN：一个词一个词地读')}
        ${row(90, { d0: 0.3, dstep: 0.35 })}
        ${chain(150, 8, 0.5, 0.35)}
        ${note(232, '每读一个词，把记忆和这个词合在一起，更新成新的记忆', { d: 3.6, size: 14 })}
        ${note(260, '读到最后，再根据记忆预测下一个词', { d: 4.2, size: 14 })}`,
    },
    {
      title: '问题一：慢',
      duration: 9000,
      caption: '第一个问题是慢。RNN 只能串行，每一步都要等上一步算完。显卡擅长同时做大量计算，可 RNN 一步等一步，显卡的能力用不上。',
      svg: `${title('问题一：慢')}
        ${label(40, 100, '时间 →', { d: 0.2 })}
        ${Array.from({ length: 8 }, (_, i) => `<g class="grow" style="--d:${0.4 + i * 0.5}s"><rect x="${40 + i * 50}" y="112" width="42" height="60" rx="8" fill="${C.amber}" fill-opacity="${0.5 + i * 0.06}"/>${text(61 + i * 50, 148, String(i + 1), { size: 14, fill: '#06060a' })}</g>`).join('')}
        ${label(440, 100, '8 步', { d: 4.4, anchor: 'end', fill: C.amber })}
        ${note(228, '每一步都要等上一步算完，8 个词走 8 步', { d: 4.6 })}
        ${note(258, '显卡擅长同时算很多东西，这里用不上', { d: 5.2, size: 14 })}`,
    },
    {
      title: '问题二：记不住',
      duration: 9000,
      caption: '第二个问题是记不住。记忆是一组大小固定的数字，每读一个新词就更新一次，旧信息被一点点冲淡。读到后面，开头的信息就剩得很少了。',
      svg: `${title('问题二：记不住')}
        ${[['读到「法国」', 1], ['读到「长大」', 0.5], ['读到「北京」', 0.22], ['读到「说」', 0.1], ['读到空格', 0.04]].map(([name, p], i) =>
          `${label(24, 96 + i * 40, name, { d: 0.3 + i * 0.6, size: 13 })}${bar(150, 80 + i * 40, 300, [{ p, c: C.lime, t: p >= 0.2 ? `法国 ${Math.round(p * 100)}%` : '' }, { p: 1 - p, c: 'rgba(255,255,255,.08)' }], { d0: 0.4 + i * 0.6, h: 26 })}`).join('')}
        ${note(286, '新信息不断写进来，关于「法国」的信息越传越淡', { d: 3.8, size: 14 })}`,
    },
    {
      title: '长距离依赖',
      duration: 9000,
      caption: '要填出「法语」，模型得记住开头的「法国」。可是读到空格时，「法国」已经隔了二十多个词，信息早就模糊了。这叫长距离依赖问题。',
      svg: `${title('长距离依赖')}
        ${row(140, { d0: 0.2, dstep: 0.08 })}
        ${stroke('M449 136 Q311 40 174 136', C.amber, { delay: 1.4, width: 2, dash: '5 5' })}
        ${text(311, 78, '隔了二十多个词', { size: 14, fill: C.amber, weight: 600, cls: 'in', d: 2.2 })}
        ${note(222, '要填「法语」，得记住开头的「法国」', { d: 2.8 })}
        ${note(250, '读到空格时，「法国」的信息早就模糊了', { d: 3.4, size: 14 })}
        ${note(284, '这叫「长距离依赖」问题', { d: 4, fill: C.ink, size: 16 })}`,
    },
    {
      title: 'LSTM 加门',
      duration: 9000,
      caption: '1997 年的 LSTM 是 RNN 的升级版，加了遗忘门、输入门、输出门三道门，决定丢掉哪些旧信息、写进哪些新信息、这一步用哪些内容。',
      svg: `${title('LSTM：加了几道门（1997）')}
        <g class="in" style="--d:.3s">${box(160, 110, 160, 64)}${text(240, 148, '记忆', { size: 18 })}</g>
        ${pill(40, 128, '输入门', { color: C.lime, d: 1 })}${stroke('M118 142 H160', C.lime, { delay: 1.3 })}
        ${pill(202, 62, '遗忘门', { color: C.orange, d: 1.8 })}${stroke('M240 88 V110', C.orange, { delay: 2.1 })}
        ${stroke('M320 142 H362', C.violet, { delay: 2.6 })}${pill(362, 128, '输出门', { color: C.violet, d: 2.8 })}
        ${note(218, '输入门决定写进什么，遗忘门决定丢掉什么', { d: 3.4, size: 14 })}
        ${note(246, '输出门决定这一步用记忆里的哪些内容', { d: 4, size: 14 })}
        ${note(282, '重要的信息能保留得更久', { d: 4.6, fill: C.lime })}`,
    },
    {
      title: '治标不治本',
      duration: 8000,
      caption: '有了门，重要信息能保留得更久。可是记忆的容量没变，句子一长照样装不下，也照样只能串行。两个问题都还在，治标不治本。',
      svg: `${title('治标不治本')}
        ${mark(104, '重要信息留得久一点', 0.4)}
        ${mark(164, '记忆容量没变，句子一长照样装不下', 1.6, { ok: false })}
        ${mark(224, '还是一个词一个词读，还是串行', 2.8, { ok: false })}
        ${note(280, '两个问题都还在', { d: 4, fill: C.orange, size: 16 })}`,
    },
    {
      title: '全部存下来',
      duration: 9000,
      caption: '2014 年，研究者在做机器翻译时想出了办法：全部存下来，用的时候再挑。每个词读完都把信息留着，一个也不丢。',
      svg: `${title('全部存下来，用的时候再挑（2014）')}
        ${row(90, { d0: 0.2, dstep: 0.1 })}
        ${S.map((_, i) => `<g class="in" style="--d:${1 + i * 0.2}s">${box(44 + i * 55, 140, 40, 44)}<path d="M52 ${152} h24 M52 ${160} h24 M52 ${168} h16" transform="translate(${i * 55} 0)" stroke="${C.lime}" stroke-width="2" stroke-linecap="round"/></g>`).join('')}
        ${note(232, '每个词读完都把信息留着，一个也不丢', { d: 3 })}
        ${note(262, '读到空格时，再回头把所有词看一遍', { d: 3.6, size: 14 })}`,
    },
    {
      title: '回头打分',
      duration: 9000,
      caption: '读到空格时，回头给每个词打一个「和我现在有多相关」的分数。「法国」得分很高，「工作」「北京」得分低，模型就把注意力集中在「法国」上。这就是注意力机制。',
      svg: `${title('回头看，给每个词打分')}
        ${row(130)}
        ${stroke('M449 128 Q311 60 174 128', C.lime, { delay: 1 })}
        ${stroke('M449 128 Q400 80 339 128', C.violet, { delay: 1.3 })}
        ${stroke('M449 128 Q340 70 229 128', C.amber, { delay: 1.6 })}
        ${bar(40, 200, 408, [{ p: 0.62, c: C.lime, t: '法国 62%' }, { p: 0.12, c: C.amber, t: '长大' }, { p: 0.08, c: C.violet, t: '北京' }, { p: 0.18, c: C.faint }], { d0: 2.2 })}
        ${note(262, '「法国」得分最高，注意力集中到它身上', { d: 3.4 })}
        ${note(290, '这就是注意力机制（Attention）', { d: 4, fill: C.ink, size: 14 })}`,
    },
    {
      title: '慢还在',
      duration: 9000,
      caption: '记不住的问题解决了。可是主体还是 RNN，还是一步等一步，速度还是慢。注意力这时只是 RNN 的一个辅助零件。',
      svg: `${title('记不住解决了，慢还在')}
        ${mark(100, '记不住：回头看，解决了', 0.4)}
        ${mark(160, '慢：主体还是 RNN，还是一步等一步', 1.6, { ok: false })}
        ${chain(210, 8, 2.6, 0.3)}
        ${note(282, '注意力只是 RNN 的一个辅助零件', { d: 5.2, size: 14 })}`,
    },
    {
      title: '只要注意力',
      duration: 9000,
      caption: '2017 年，Google 的研究者发表《Attention Is All You Need》，提出 Transformer：把 RNN 整个拿掉，只留注意力。每个词直接和所有词算相关度，不用等别的词。',
      svg: `${title('Transformer：只要注意力（2017）')}
        ${label(24, 66, '《Attention Is All You Need》', { d: 0.3, size: 13 })}
        ${sentence(170, [{ t: '我' }, { t: '在' }, { t: '法国', c: C.lime }, { t: '长大' }, { t: '北京', c: C.violet }, { t: '空格', f: true }], { d0: 0.3, dstep: 0.1 })}
        ${[0, 1, 2, 3, 4, 5].flatMap(i => [1, 2, 3, 4, 5].filter(j => j > i).map(j => {
          const x1 = 69 + i * 68, x2 = 69 + j * 68, lift = 20 + (j - i) * 16;
          return stroke(`M${x1} 168 Q${(x1 + x2) / 2} ${168 - lift} ${x2} 168`, 'rgba(215,255,58,.45)', { delay: 1.4, width: 1.5 });
        })).join('')}
        ${note(248, '每个词直接和所有词算相关度，不等别的词', { d: 2.6 })}
        ${note(278, '第 1 个到第 100 个词的计算互不依赖，可以同时进行', { d: 3.2, size: 14 })}`,
    },
    {
      title: '6 步对 1 步',
      duration: 9000,
      caption: 'RNN 处理 6 个词要一步等一步走 6 步，Transformer 在第 1 步就把 6 个词同时算完，正好发挥显卡的长处。训练快了，模型才能做大，后来才有了 GPT。',
      svg: `${title('RNN 走 6 步，Transformer 走 1 步')}
        ${label(40, 84, 'RNN', { d: 0.2 })}${label(440, 84, '6 步', { d: 3.2, anchor: 'end', fill: C.amber })}
        ${blocks(94, 6, 0.4, 0.45, C.amber)}
        ${label(40, 184, 'Transformer', { d: 3.4 })}${label(440, 184, '1 步', { d: 4.2, anchor: 'end', fill: C.lime })}
        ${blocks(194, 6, 3.6, 0, C.lime)}
        ${note(272, '训练快了，模型才能做大，后来才有 GPT 这些大模型', { d: 4.8, size: 14 })}`,
    },
    {
      title: '容易混的地方',
      duration: 10000,
      caption: '这里说的并行，指的是模型读一段已有的文字时。生成回答时，还是要先生成上一个词，才知道下一个词接什么。ChatGPT 的回答一个字一个字冒出来，就是这个原因。',
      svg: `${title('一个容易混的地方')}
        ${note(90, '并行指的是读一段已有的文字：训练时，或者读你发过去的问题时', { d: 0.3, size: 13 })}
        ${label(40, 150, '生成回答时', { d: 1 })}
        ${['法', '语', '是', '我', '的', '母', '语'].map((ch, i) => word(40 + i * 52, 162, ch, { w: 44, d: 1.4 + i * 0.4, color: C.lime })).join('')}
        ${note(244, '还是要先生成上一个词，才知道下一个词接什么', { d: 4.6, size: 14 })}
        ${note(272, 'ChatGPT 的回答一个字一个字冒出来，就是这个原因', { d: 5.2, size: 14 })}`,
    },
    {
      title: '四个阶段',
      duration: 9000,
      caption: '四个阶段放在一起：RNN 记不住也不能并行；LSTM 记得久一点，还是不能并行；RNN 加注意力记得住，还是串行；Transformer 两个问题都解决了。',
      svg: `${title('四个阶段')}
        ${[['RNN', '2017 以前', false, false, C.faint], ['LSTM', '1997', 'half', false, C.amber], ['RNN+注意力', '2014', true, false, C.violet], ['Transformer', '2017', true, true, C.lime]].map(([name, year, remember, parallel, color], i) => {
          const x = 20 + i * 112;
          const flag = (ok, y) => ok === 'half' ? text(x + 52, y, '久一点', { size: 13, fill: C.amber, weight: 500 }) : text(x + 52, y, ok ? '✓' : '✕', { size: 16, fill: ok ? C.lime : C.orange });
          return `<g class="in" style="--d:${0.4 + i * 0.5}s"><rect x="${x}" y="70" width="104" height="180" rx="14" fill="rgba(255,255,255,.04)" stroke="${color}"/>
            ${text(x + 52, 104, name, { size: name.length > 8 ? 13 : 15, fill: color === C.faint ? C.ink : color })}${text(x + 52, 124, year, { size: 12, fill: C.dim, weight: 500, mono: true })}
            ${text(x + 52, 160, '记得住', { size: 13, fill: C.dim, weight: 500 })}${flag(remember, 184)}
            ${text(x + 52, 214, '能并行', { size: 13, fill: C.dim, weight: 500 })}${flag(parallel, 238)}</g>`;
        }).join('')}
        ${note(284, '下面的正文把每一步展开讲', { d: 2.6, size: 14 })}`,
    },
  ],
};
