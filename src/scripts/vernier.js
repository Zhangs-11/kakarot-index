// 精密游标滑块（Vernier Precision Slider）与机械滚轮计数器（Odometer）
// 不改变 .lab-slider 内部 <span> / <input> / <output> 的兄弟关系，确保现有所有实验台脚本零改造兼容。

const GEARS = [
  { label: '1×', scale: 1, minDy: 0 },
  { label: '0.5×', scale: 0.5, minDy: 28 },
  { label: '0.25×', scale: 0.25, minDy: 62 },
  { label: '0.1×', scale: 0.1, minDy: 102 },
];

function quantize(val, min, max, step) {
  const clamped = Math.min(max, Math.max(min, val));
  if (!step || step <= 0) return clamped;
  const decimals = (String(step).split('.')[1] || '').length;
  const snapped = Math.round((clamped - min) / step) * step + min;
  return Number(Math.min(max, Math.max(min, snapped)).toFixed(decimals));
}

export function initVernierSliders() {
  const inputs = document.querySelectorAll('.lab-slider input[type="range"]');
  if (!inputs.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  inputs.forEach(input => {
    const label = input.closest('.lab-slider');
    if (!label || label.classList.contains('has-vernier')) return;
    label.classList.add('has-vernier');

    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const step = Number(input.step || 1);
    const span = max - min || 1;

    const syncPct = () => {
      const pct = ((Number(input.value) - min) / span) * 100;
      input.style.setProperty('--v-pct', `${Math.max(0, Math.min(100, pct)).toFixed(2)}%`);
    };

    // 追加在 <output> 之后，不破坏 input.nextElementSibling === output
    const hud = document.createElement('div');
    hud.className = 'vernier-hud';
    hud.setAttribute('aria-hidden', 'true');
    hud.innerHTML = `<span class="vernier-tip">↓ 向下拉开精调</span><span class="vernier-gears">${GEARS.map((g, i) => `<b class="${i === 0 ? 'active' : ''}" data-gear="${i}">${g.label}</b>`).join('')}</span>`;
    label.appendChild(hud);
    const gearEls = [...hud.querySelectorAll('[data-gear]')];

    let active = false;
    let pointerId = null;
    let anchorY = 0;
    let lastX = 0;
    let preciseVal = Number(input.value);
    let tiltTimer = 0;

    const setGearUI = idx => {
      gearEls.forEach((el, i) => el.classList.toggle('active', i === idx));
    };

    const emitValue = next => {
      const q = quantize(next, min, max, step);
      if (String(q) !== input.value) {
        input.value = String(q);
        syncPct();
        input.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        syncPct();
      }
    };

    input.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      const rect = input.getBoundingClientRect();
      if (!rect.width) return;
      e.preventDefault();
      active = true;
      pointerId = e.pointerId;
      input.setPointerCapture?.(pointerId);
      label.classList.add('is-dragging');
      anchorY = e.clientY;
      lastX = e.clientX;
      setGearUI(0);

      // 点击轨道直接落位
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      preciseVal = min + ratio * span;
      emitValue(preciseVal);
      input.focus({ preventScroll: true });
    });

    input.addEventListener('pointermove', e => {
      if (!active || e.pointerId !== pointerId) return;
      const rect = input.getBoundingClientRect();
      if (!rect.width) return;

      const dx = e.clientX - lastX;
      lastX = e.clientX;
      const dy = Math.abs(e.clientY - anchorY);

      let gearIdx = 0;
      for (let i = GEARS.length - 1; i >= 0; i--) {
        if (dy >= GEARS[i].minDy) { gearIdx = i; break; }
      }
      setGearUI(gearIdx);

      const deltaVal = (dx / rect.width) * span * GEARS[gearIdx].scale;
      preciseVal = Math.min(max, Math.max(min, preciseVal + deltaVal));
      emitValue(preciseVal);

      if (!reduced) {
        const tilt = Math.max(-9, Math.min(9, dx * 0.45));
        label.style.setProperty('--v-tilt', `${tilt.toFixed(1)}deg`);
        clearTimeout(tiltTimer);
        tiltTimer = window.setTimeout(() => label.style.setProperty('--v-tilt', '0deg'), 90);
      }
    });

    const endDrag = e => {
      if (!active || (pointerId !== null && e.pointerId !== pointerId)) return;
      active = false;
      pointerId = null;
      label.classList.remove('is-dragging');
      label.style.setProperty('--v-tilt', '0deg');
      setGearUI(0);
      input.dispatchEvent(new Event('change', { bubbles: true }));
    };

    input.addEventListener('pointerup', endDrag);
    input.addEventListener('pointercancel', endDrag);
    input.addEventListener('input', syncPct);
    syncPct();
  });
}

// 机械滚轮数字（Odometer）：把纯整数拆成独立滚筒列，按错落延迟滚动到位
export function rollOdometer(el, target, reduced = false) {
  if (!el) return;
  const str = String(Math.max(0, Math.round(Number(target) || 0)));
  if (reduced) {
    el.textContent = str;
    return;
  }
  el.innerHTML = '';
  el.classList.add('odo');
  el.setAttribute('aria-label', str);

  const strips = [];
  [...str].forEach((ch, idx) => {
    const d = Number(ch);
    const wrap = document.createElement('span');
    wrap.className = 'odo-digit';
    wrap.setAttribute('aria-hidden', 'true');
    const strip = document.createElement('span');
    strip.className = 'odo-strip';
    strip.style.transitionDelay = `${idx * 75}ms`;
    for (let n = 0; n <= 9; n++) {
      const i = document.createElement('i');
      i.textContent = String(n);
      strip.appendChild(i);
    }
    wrap.appendChild(strip);
    el.appendChild(wrap);
    strips.push({ strip, d });
  });

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      strips.forEach(({ strip, d }) => {
        strip.style.transform = `translateY(${-d * 1.08}em)`;
      });
    });
  });
}
