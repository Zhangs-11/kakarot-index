import QRCode from 'qrcode';

// 结果图片：1080×1440 竖版，适合在微信里存图转发；右下角二维码指向这份结果
const W = 1080;
const H = 1440;
const PAD = 90;
const SANS = '"Noto Sans SC", sans-serif';
const DISPLAY = '"Space Grotesk", "Noto Sans SC", sans-serif';
const MONO = '"JetBrains Mono", monospace';
const AURA = ['#ff5b2e', '#ffb547', '#d7ff3a', '#8d7bff'];

function auraGradient(ctx, x0, x1) {
  const gradient = ctx.createLinearGradient(x0, 0, x1, 0);
  [0, 0.35, 0.62, 1].forEach((stop, i) => gradient.addColorStop(stop, AURA[i]));
  return gradient;
}

// 中文按字换行，最多 maxLines 行，超出部分用省略号结尾
function wrap(ctx, text, width, maxLines) {
  const lines = [];
  let line = '';
  for (const ch of text) {
    if (ctx.measureText(line + ch).width > width) {
      lines.push(line);
      line = ch;
    } else {
      line += ch;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…';
  }
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export async function drawResultCard({ code, type, axes, scores, perAxis, url }) {
  const meters = axes.map((axis, i) => {
    const [first, second] = Object.values(axis.poles);
    const percent = Math.round((scores[i] / perAxis) * 100);
    return { title: axis.title, first: first.name, second: second.name, percent };
  });
  const allText = ['我的编程风格扫码测测你的编程风格', type.name, type.tagline, ...meters.map(m => m.title + m.first + m.second)].join('');

  // 中文字体按 unicode-range 分片加载，先把图片里要用到的字下载好再画
  await Promise.all([
    document.fonts.load(`700 220px ${DISPLAY}`, code),
    document.fonts.load(`900 96px ${SANS}`, allText),
    document.fonts.load(`700 40px ${SANS}`, allText),
    document.fonts.load(`500 40px ${SANS}`, allText),
    document.fonts.load(`400 28px ${SANS}`, allText),
    document.fonts.load(`500 30px ${MONO}`, `KAKAROT CODER STYLE ${type.en} ${url} 0123456789%`),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#06060a';
  ctx.fillRect(0, 0, W, H);
  for (const [x, y, r, color] of [[80, 60, 620, 'rgba(141,123,255,0.30)'], [W - 40, H - 120, 720, 'rgba(255,91,46,0.24)']]) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'rgba(6,6,10,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#d7ff3a';
  ctx.beginPath();
  ctx.arc(PAD + 8, 112, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `500 26px ${MONO}`;
  ctx.fillStyle = 'rgba(243,240,232,0.62)';
  ctx.letterSpacing = '4px';
  ctx.fillText('KAKAROT · CODER STYLE', PAD + 34, 121);
  ctx.letterSpacing = '0px';

  ctx.font = `500 40px ${SANS}`;
  ctx.fillStyle = 'rgba(243,240,232,0.72)';
  ctx.fillText('我的编程风格', PAD, 236);

  ctx.font = `700 220px ${DISPLAY}`;
  const codeWidth = ctx.measureText(code).width;
  ctx.fillStyle = auraGradient(ctx, PAD, PAD + codeWidth);
  ctx.fillText(code, PAD - 8, 450);

  ctx.font = `900 96px ${SANS}`;
  ctx.fillStyle = '#f3f0e8';
  ctx.fillText(type.name, PAD, 590);
  ctx.font = `500 30px ${MONO}`;
  ctx.fillStyle = 'rgba(243,240,232,0.5)';
  ctx.fillText(type.en, PAD, 646);

  ctx.font = `500 40px ${SANS}`;
  ctx.fillStyle = 'rgba(243,240,232,0.86)';
  wrap(ctx, type.tagline, W - PAD * 2, 2).forEach((line, i) => ctx.fillText(line, PAD, 740 + i * 60));

  // 四个维度的倾向条
  const trackWidth = W - PAD * 2;
  meters.forEach((m, i) => {
    const y = 900 + i * 86;
    ctx.font = `400 26px ${SANS}`;
    ctx.fillStyle = 'rgba(243,240,232,0.45)';
    ctx.textAlign = 'center';
    ctx.fillText(m.title, W / 2, y);
    ctx.font = `700 30px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = m.percent >= 50 ? '#f3f0e8' : 'rgba(243,240,232,0.45)';
    ctx.fillText(`${m.first} ${m.percent}%`, PAD, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = m.percent < 50 ? '#f3f0e8' : 'rgba(243,240,232,0.45)';
    ctx.fillText(`${100 - m.percent}% ${m.second}`, W - PAD, y);
    ctx.textAlign = 'left';
    roundRect(ctx, PAD, y + 20, trackWidth, 10, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fill();
    if (m.percent > 0) {
      roundRect(ctx, PAD, y + 20, Math.max(trackWidth * m.percent / 100, 10), 10, 5);
      ctx.fillStyle = auraGradient(ctx, PAD, PAD + trackWidth);
      ctx.fill();
    }
  });

  // 底部：说明文字和二维码
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(PAD, 1230);
  ctx.lineTo(W - PAD, 1230);
  ctx.stroke();

  const qrSize = 150;
  const qrX = W - PAD - qrSize;
  const qrY = 1258;
  const qr = document.createElement('canvas');
  await QRCode.toCanvas(qr, url, { width: qrSize - 16, margin: 0, color: { dark: '#06060a', light: '#ffffff' } });
  roundRect(ctx, qrX, qrY, qrSize, qrSize, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.drawImage(qr, qrX + 8, qrY + 8, qrSize - 16, qrSize - 16);

  ctx.font = `700 40px ${SANS}`;
  ctx.fillStyle = '#f3f0e8';
  ctx.fillText('扫码测测你的编程风格', PAD, 1322);
  ctx.font = `400 28px ${SANS}`;
  ctx.fillStyle = 'rgba(243,240,232,0.55)';
  ctx.fillText('20 道题 · 16 种风格 · 约 3 分钟', PAD, 1376);

  return canvas;
}
