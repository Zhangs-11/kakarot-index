// 动画讲解脚本共用的画图函数：舞台 480 × 300，动画用 Explainer 里定义的 in / pop / grow / draw / turn / fly 几个类，--d 是延迟秒数
export const C = { orange: '#ff5b2e', amber: '#ffb547', lime: '#d7ff3a', violet: '#8d7bff', ink: '#f3f0e8', dim: 'rgba(243,240,232,.6)', faint: 'rgba(243,240,232,.3)', line: 'rgba(255,255,255,.16)' };

export const text = (x, y, s, { size = 16, fill = C.ink, weight = 700, anchor = 'middle', mono = false, cls = '', d = 0 } = {}) =>
  `<text class="${cls}" style="--d:${d}s" x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${mono ? ' font-family="var(--mono)"' : ''}>${s}</text>`;
export const title = s => text(24, 38, s, { size: 19, anchor: 'start', cls: 'in' });
export const note = (y, s, { d = 0, fill = C.dim, size = 15 } = {}) => text(240, y, s, { size, fill, weight: 500, cls: 'in', d });
export const label = (x, y, s, { d = 0, fill = C.dim, size = 14, anchor = 'start' } = {}) => text(x, y, s, { size, fill, weight: 500, anchor, cls: 'in', d });
export const box = (x, y, w, h, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="rgba(255,255,255,.05)" stroke="${C.line}" ${extra}/>`;
// 一个词：带框的字；focus 用橙色框强调
export const word = (x, y, s, { color = C.ink, w = 58, h = 36, size = 16, d = 0, focus = false, cls = 'in', vars = '' } = {}) =>
  `<g class="${cls}" style="--d:${d}s;${vars}">${box(x, y, w, h, focus ? `stroke="${C.orange}" fill="rgba(255,91,46,.14)"` : '')}${text(x + w / 2, y + h / 2 + size * 0.36, s, { fill: color, size })}</g>`;
// 一排词：第 i 个词的左边 x = x0 + i × step
export const sentence = (y, words, { x0 = 40, step = 68, w = 58, d0 = 0, dstep = 0.15 } = {}) =>
  words.map((item, i) => word(x0 + i * step, y, item.t, { color: item.c, d: d0 + i * dstep, focus: item.f, w })).join('');
// 小标签（药丸形）
export const pill = (x, y, s, { color = C.lime, w = 0, d = 0, size = 13 } = {}) => {
  const width = w || s.length * size * 0.95 + 20;
  return `<g class="pop" style="--d:${d}s"><rect x="${x}" y="${y}" width="${width}" height="${size + 12}" rx="${(size + 12) / 2}" fill="${color}"/>${text(x + width / 2, y + size * 0.85 + 5, s, { size, fill: '#06060a' })}</g>`;
};
// 注意力条：按比例切成几段，从左往右长出来
export const bar = (x, y, w, segs, { d0 = 0, h = 24, dstep = 0.25, size = 14 } = {}) => {
  let left = x;
  return segs.map((seg, i) => {
    const sw = w * seg.p;
    const out = `<g class="grow" style="--d:${d0 + i * dstep}s"><rect x="${left}" y="${y}" width="${sw}" height="${h}" fill="${seg.c}" rx="${i === 0 || i === segs.length - 1 ? 5 : 0}"/>${seg.t ? text(left + sw / 2, y + h / 2 + size * 0.36, seg.t, { size, fill: '#06060a' }) : ''}</g>`;
    left += sw;
    return out;
  }).join('');
};
export const shares = (a, b, c, rest = 0.1) => [{ p: (1 - rest) / 3, c: a.c, t: a.t }, { p: (1 - rest) / 3, c: b.c, t: b.t }, { p: (1 - rest) / 3, c: c.c, t: c.t }, { p: rest, c: C.faint }];
// 一串数字格：向量
export const cells = (x, y, values, { color = C.lime, w = 40, h = 28, gap = 6, d = 0, dstep = 0.08, size = 13 } = {}) =>
  values.map((v, i) => `<g class="pop" style="--d:${d + i * dstep}s"><rect x="${x + i * (w + gap)}" y="${y}" width="${w}" height="${h}" rx="7" fill="${color}" fill-opacity="${0.18 + Math.min(1, Math.abs(Number(v))) * 0.6}" stroke="${color}"/>${text(x + i * (w + gap) + w / 2, y + h / 2 + size * 0.36, String(v), { size, fill: C.ink, mono: true, weight: 500 })}</g>`).join('');
// 钟面：针从 from 度转到 to 度（0 度指向 12 点，顺时针）
export const clock = (cx, cy, r, color, { from = 0, to = 0, t = 1, d = 0 } = {}) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.25)" stroke-width="1.5"/>
   <path d="M${cx} ${cy - r} v6" stroke="rgba(255,255,255,.4)" stroke-width="2"/>
   <g class="turn" style="transform-origin:${cx}px ${cy}px;--from:${from}deg;--to:${to}deg;--t:${t}s;--d:${d}s"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r + 10}" stroke="${color}" stroke-width="4" stroke-linecap="round"/></g>`;
// 平面上的箭头：从正右方起，逆时针转 to 度
export const arrow = (cx, cy, len, color, { from = 0, to = 0, t = 1, d = 0 } = {}) =>
  `<g class="turn" style="transform-origin:${cx}px ${cy}px;--from:${-from}deg;--to:${-to}deg;--t:${t}s;--d:${d}s"><line x1="${cx}" y1="${cy}" x2="${cx + len - 10}" y2="${cy}" stroke="${color}" stroke-width="4" stroke-linecap="round"/><path d="M${cx + len} ${cy} L${cx + len - 13} ${cy - 7} V${cy + 7} Z" fill="${color}"/></g>`;
export const dial = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(255,255,255,.03)" stroke="${C.line}" stroke-dasharray="3 4"/><path d="M${cx - r - 8} ${cy} H${cx + r + 8} M${cx} ${cy - r - 8} V${cy + r + 8}" stroke="${C.line}"/>`;
export const arc = (cx, cy, r, a1, a2, { d = 0 } = {}) => {
  const p = a => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)].map(n => n.toFixed(1));
  const [x1, y1] = p(a1);
  const [x2, y2] = p(a2);
  return `<path class="draw" style="--d:${d}s" d="M${x1} ${y1} A${r} ${r} 0 0 0 ${x2} ${y2}" fill="none" stroke="${C.amber}" stroke-width="2.5"/>`;
};
// 一条描出来的线或曲线
export const stroke = (d, color, { delay = 0, width = 2, dash = '' } = {}) => `<path class="draw" style="--d:${delay}s" d="${d}" fill="none" stroke="${color}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
// 带 ✓ 或 ✕ 的一行
export const mark = (y, s, d, { ok = true, x = 48, size = 17 } = {}) =>
  `<g class="pop" style="--d:${d}s"><circle cx="${x}" cy="${y - 6}" r="12" fill="${ok ? C.lime : C.orange}"/>${text(x, y - 1, ok ? '✓' : '✕', { size: 14, fill: '#06060a' })}</g>${text(x + 24, y, s, { size, anchor: 'start', weight: 600, cls: 'in', d: d + 0.1 })}`;
// 一张卡片：标题 + 两行小字
export const card = (x, y, w, h, color, name, line1, line2, { d = 0 } = {}) =>
  `<g class="in" style="--d:${d}s"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="rgba(255,255,255,.04)" stroke="${color}"/>
   ${text(x + w / 2, y + 42, name, { size: 18, fill: color })}${text(x + w / 2, y + 80, line1, { size: 14, weight: 500 })}${line2 ? text(x + w / 2, y + 110, line2, { size: 13, fill: C.dim, weight: 500 }) : ''}</g>`;
