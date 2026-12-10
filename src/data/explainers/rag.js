// Agent 原理第 3 篇「RAG」的动画讲解
import { C, text, title, note, box, stroke, mark, pill, card } from './draw.js';

export default {
  title: 'RAG 从文档入库到精排回答，两分钟看一遍',
  steps: [
    {
      title: '先判范围',
      duration: 8500,
      caption: 'RAG 就像给模型一场开卷考试。但动手查库前先过第一关：这个问题到底属不属于知识库范围？不相关的闲聊或实时数据别硬查，防止硬凑错答案。',
      svg: `${title('第一关：先判断要不要查知识库')}
        <g class="in" style="--d:.3s">${box(34, 86, 132, 68)}${text(100, 114, '用户提问', { size: 14 })}${text(100, 138, '先做意图/范围判断', { size: 11, fill: C.dim, weight: 500 })}</g>
        ${stroke('M170 106 L228 84', C.lime, { delay: 1.0, width: 2 })}
        ${stroke('M170 134 L228 158', C.orange, { delay: 1.2, width: 2 })}
        <g class="pop" style="--d:1.4s">${box(232, 62, 214, 48, `stroke="${C.lime}" fill="rgba(215,255,58,.08)"`)}${text(339, 91, '在库内 → 进 RAG 检索流程', { size: 13, fill: C.lime })}</g>
        <g class="pop" style="--d:1.8s">${box(232, 136, 214, 48, `stroke="${C.orange}"`)}${text(339, 165, '不在库内 → 走工具或直接拒答', { size: 13, fill: C.orange })}</g>
        ${note(234, '盲目检索会把不相关段落硬塞进提示词，诱发幻觉', { d: 2.7, size: 14 })}
        ${note(264, '路由 + 相似度阈值，是拒答的两道保险', { d: 3.4, fill: C.dim, size: 13 })}`,
    },
    {
      title: '解析与切块',
      duration: 9500,
      caption: 'PDF、Excel 等多格式资料先保留标题和表格结构解析出来，再按语义加长度组合切成块，块与块之间留一段 overlap 重叠，避免关键句子被拦腰截断。',
      svg: `${title('入库：解析 + 语义切块 + overlap 重叠')}
        <g class="in" style="--d:.3s">${box(30, 74, 420, 40)}${text(240, 99, 'PDF / Word / Excel 解析（保留标题层级与表格结构）', { size: 13 })}</g>
        ${stroke('M240 116 V140', C.amber, { delay: 0.9, width: 2 })}
        <g class="grow" style="--d:1.2s"><rect x="30" y="144" width="160" height="44" rx="8" fill="rgba(215,255,58,.15)" stroke="${C.lime}"/>${text(100, 171, 'Chunk 1', { size: 14, fill: C.lime })}</g>
        <g class="grow" style="--d:1.8s"><rect x="155" y="150" width="170" height="44" rx="8" fill="rgba(141,123,255,.18)" stroke="${C.violet}"/>${text(240, 177, 'Chunk 2', { size: 14, fill: C.violet })}</g>
        <g class="grow" style="--d:2.4s"><rect x="290" y="144" width="160" height="44" rx="8" fill="rgba(255,181,71,.16)" stroke="${C.amber}"/>${text(380, 171, 'Chunk 3', { size: 14, fill: C.amber })}</g>
        ${pill(144, 206, 'overlap 重叠区', { color: C.orange, d: 2.9, w: 112, size: 12 })}
        ${pill(282, 206, 'overlap 重叠区', { color: C.orange, d: 3.1, w: 112, size: 12 })}
        ${note(268, '语义边界为主、最大长度兜底、overlap 防止断句丢主语', { d: 3.6, size: 13 })}`,
    },
    {
      title: '双塔粗排',
      duration: 9500,
      caption: '检索第一步常用双塔模型：文档块离线编码成向量存进向量库，用户提问在线编码一次，拿两个向量算余弦相似度。因为各自独立编码，百万文档也能毫秒级召回。',
      svg: `${title('双塔模型（Bi-Encoder）：快在离线预计算')}
        ${card(32, 74, 152, 108, C.lime, '左塔：Query', '用户提问在线编码', '→ 向量 q', { d: 0.3 })}
        ${card(296, 74, 152, 108, C.violet, '右塔：Chunk', '文档块离线算好', '→ 向量库 d₁…dₙ', { d: 0.9 })}
        ${stroke('M186 128 H292', C.amber, { delay: 1.7, width: 2.5 })}
        ${pill(196, 112, '向量相似度', { color: C.amber, d: 2.0, w: 88, size: 12 })}
        ${note(224, 'Query 和文档互不见面，毫秒级从海量库里召回 Top-K', { d: 2.8, fill: C.ink, size: 14 })}
        ${note(256, 'Embedding 模型与生成模型向量空间不同，通常分开选用', { d: 3.5, fill: C.dim, size: 13 })}`,
    },
    {
      title: 'ReRank 精排',
      duration: 9500,
      caption: '双塔虽然快，但编码时 Query 和文档没互相看过细节。所以把粗排召回的 Top-20 交给 ReRank 交叉编码器，逐对精读打分，再按阈值卡掉低分噪声，只留最准的几段。',
      svg: `${title('粗排召回 + ReRank 精排 + 阈值过滤')}
        <g class="in" style="--d:.3s">${box(26, 86, 110, 84)}${text(81, 118, '双塔粗排', { size: 14, fill: C.violet })}${text(81, 144, '召回 Top-20', { size: 12, fill: C.dim, weight: 500 })}</g>
        ${stroke('M140 128 H174', C.amber, { delay: 0.9, width: 2 })}
        <g class="pop" style="--d:1.2s">${box(178, 86, 134, 84, `stroke="${C.amber}" fill="rgba(255,181,71,.08)"`)}${text(245, 116, 'ReRank 精排', { size: 14, fill: C.amber })}${text(245, 140, 'Query+Chunk 合读', { size: 11, fill: C.ink, weight: 500 })}${text(245, 158, '细粒度重打分', { size: 11, fill: C.dim, weight: 500 })}</g>
        ${stroke('M316 128 H348', C.lime, { delay: 2.0, width: 2 })}
        <g class="pop" style="--d:2.3s">${box(352, 86, 102, 84, `stroke="${C.lime}" fill="rgba(215,255,58,.08)"`)}${text(403, 118, '阈值截断', { size: 14, fill: C.lime })}${text(403, 144, '留 Top-3~5', { size: 12, fill: C.ink, weight: 500 })}</g>
        ${note(222, '漏斗结构：粗排保速度与召回率，精排保准确率', { d: 3.0, fill: C.ink, size: 14 })}
        ${note(254, 'Chunk 大小、overlap、Top-K、阈值都要靠评测定出具体值', { d: 3.7, fill: C.lime, size: 13 })}`,
    },
    {
      title: '拼给模型答',
      duration: 8500,
      caption: '最后把精排留下的几段参考资料，连同用户问题一起拼进提示词发给大模型，要求模型严格基于参考资料作答，找不到就坦白说不知道。',
      svg: `${title('把最准的几段资料摆到模型面前')}
        <g class="in" style="--d:.3s">${box(36, 72, 408, 64, `stroke="${C.lime}"`)}${text(240, 98, 'Prompt = 规则约束 + 精排 Top-3 片段 + 用户问题', { size: 13, fill: C.lime })}${text(240, 120, '「只根据下面资料回答，资料里没有就直接说明」', { size: 12, fill: C.dim, weight: 500 })}</g>
        ${stroke('M240 140 V168', C.amber, { delay: 1.2, width: 2 })}
        <g class="pop" style="--d:1.5s">${box(76, 172, 328, 52, `stroke="${C.violet}" fill="rgba(141,123,255,.1)"`)}${text(240, 203, '有理有据的回答 + 引用出处', { size: 15, fill: C.ink })}</g>
        ${note(266, '模型不用背下全部私密文档，更新文档也不用重新训练', { d: 2.5, size: 14 })}`,
    },
    {
      title: '排障路线',
      duration: 9500,
      caption: '面试常问：RAG 回答不准怎么排查？按数据流从前到后切开看：先查文档有没有解析坏，再查切块是否截断，再查粗排召回有没有进来，最后看精排和模型有没有胡编。',
      svg: `${title('RAG 答不准？按链路逐层定位')}
        ${mark(94, '1. 解析层：表格/PDF 抽出来是不是乱码或丢列', 0.3)}
        ${mark(138, '2. 切块层：答案是不是被切成两半、缺上下文', 1.1)}
        ${mark(182, '3. 召回层：正确片段进 Top-20 了吗（改写/混合检索）', 1.9)}
        ${mark(226, '4. 精排与生成层：阈值太严？还是模型没按资料答', 2.7)}
        ${note(276, '先分清是「没找到」还是「找到了没答对」', { d: 3.6, fill: C.amber, size: 14 })}`,
    },
  ],
};
