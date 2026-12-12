const studio = document.querySelector('.studio');
const canvas = studio.querySelector('canvas');
const undo = studio.querySelector('.undo');
const inks = studio.querySelectorAll('[data-color]');
const skies = document.querySelectorAll('.cover .landscape img');
const orb = document.querySelector('.brand img');
const ctx = canvas.getContext('2d');
const base = document.createElement('canvas');
const bg = base.getContext('2d');
const portrait = matchMedia('(max-width:640px) and (orientation:portrait)').matches;
canvas.classList.toggle('portrait',portrait);
const w = base.width = canvas.width = portrait ? 1080 : 1920;
const h = base.height = canvas.height = portrait ? 1920 : 1080;
const radius = 170;
let ball = {x:w*(portrait ? .5 : .62), y:h*.42};
let ink = inks[0].dataset.color;
let sky = 0;
let active = null;
let frame = 0;
const history = [];

function landscape() {
  const image = skies[sky];
  const scale = Math.max(w/image.naturalWidth,h/image.naturalHeight);
  const width = scale*image.naturalWidth;
  bg.drawImage(image,(w-width)*.72,0,width,scale*image.naturalHeight);
}
function stroke({points,color}) {
  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.globalCompositeOperation = 'lighter';
  const p = points[0];
  const q = points.at(-1);
  ctx.beginPath();
  ctx.moveTo(p.x,p.y);
  for (let i=1;i<points.length-1;i++) {
    const a = points[i], b = points[i+1];
    ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);
  }
  ctx.lineTo(q.x,q.y);
  ctx.shadowColor = color;
  for (const [width,blur,shade] of [[20,48,color+'66'],[8,22,color],[3,6,'#fffaed']]) {
    ctx.shadowBlur = blur;
    ctx.strokeStyle = shade;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.fillStyle='#fffce4';
  ctx.shadowBlur=14;
  ctx.translate(q.x,q.y);
  ctx.beginPath();
  for(let i=0;i<8;i++){
    const a = Math.PI*i/4, r = i%2 ? 5 : 25;
    ctx.lineTo(r*Math.cos(a),r*Math.sin(a));
  }
  ctx.fill();
  ctx.restore();
}
function paint() {
  frame = 0;
  if (!studio.open) return;
  ctx.drawImage(base,0,0);
  const {x,y}=ball;
  const halo=ctx.createRadialGradient(x,y,radius*.8,x,y,radius*2.55);
  halo.addColorStop(0,'#fff5a0');
  halo.addColorStop(.17,'#ff8c0099');
  halo.addColorStop(1,'#ff560000');
  ctx.fillStyle=halo;
  ctx.fillRect(0,0,w,h);
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(-.18);
  ctx.drawImage(orb,-radius,-radius,2*radius,2*radius);
  ctx.restore();
  for (const item of history) if (item.points) stroke(item);
  if (active?.points) stroke(active);
  undo.disabled = history.length===0;
}
function redraw() {
  if (!frame) frame=requestAnimationFrame(paint);
}
function point(e) {
  const rect=canvas.getBoundingClientRect();
  return {x:(e.clientX-rect.left)*w/rect.width,y:(e.clientY-rect.top)*h/rect.height};
}
function drag(e) {
  if (!active || active.id!==e.pointerId) return;
  const p=point(e);
  if (active.ball) {
    ball.x=Math.max(radius,Math.min(w-radius,p.x+active.dx));
    ball.y=Math.max(radius,Math.min(h-radius,p.y+active.dy));
  } else {
    active.points.push(p);
  }
  redraw();
}
canvas.addEventListener('pointerdown', e=>{
  if (!e.isPrimary || e.button!==0) return;
  canvas.setPointerCapture(e.pointerId);
  const p=point(e);
  const dx=ball.x-p.x,dy=ball.y-p.y;
  active = Math.hypot(dx,dy)<=radius ? {id:e.pointerId,ball:{...ball},dx,dy}
    : {id:e.pointerId,points:[p],color:ink};
  redraw();
});
canvas.addEventListener('pointermove',drag);
canvas.addEventListener('pointerup',e=>{
  if (active?.id!==e.pointerId) return;
  drag(e);
  history.push(active);
  active=null;
});
function cancelStroke(){
  if (active?.ball) ball=active.ball;
  active=null;
  redraw();
}
canvas.addEventListener('pointercancel',cancelStroke);
studio.addEventListener('close',cancelStroke);
undo.addEventListener('click',()=>{
  if (!history.length || active) return;
  const last=history.pop();
  if (last.ball) ball=last.ball;
  redraw();
});
inks.forEach(btn=>btn.addEventListener('click',()=>{
  ink=btn.dataset.color;
  inks.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
}));
studio.querySelector('.sky').addEventListener('click',()=>{
  sky=1-sky;
  landscape();
  redraw();
});
studio.querySelector('.save').addEventListener('click',()=>{
  if (frame) {
    cancelAnimationFrame(frame);
    paint();
  }
  const link=document.createElement('a');
  link.download='kakarot-'+(sky?'night':'sunset')+'.png';
  link.href=canvas.toDataURL('image/png');
  link.click();
});
document.querySelector('.studio-open').addEventListener('click',async()=>{
  await Promise.all([orb,...skies].map(img=>img.decode()));
  if (!history.length) sky=Number(document.querySelector('.cover').dataset.scene==='night');
  landscape();
  redraw();
  studio.showModal();
});
studio.querySelector('.close-studio').addEventListener('click',()=>studio.close());
studio.addEventListener('click',e=>{if (e.target===studio) studio.close();});
