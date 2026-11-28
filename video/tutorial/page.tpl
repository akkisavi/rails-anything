<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1920, height=1080" />
<title>PortPilot Tutorial</title>
<script src="assets/gsap.min.js"></script>
<style>
@font-face{font-family:"Manrope";src:url("assets/fonts/Manrope.ttf") format("truetype");font-weight:200 800}
@font-face{font-family:"Instrument Serif";src:url("assets/fonts/InstrumentSerif-Italic.ttf") format("truetype");font-style:italic}
@font-face{font-family:"JetBrains Mono";src:url("assets/fonts/JetBrainsMono.ttf") format("truetype");font-weight:100 800}
/* Color-Coded Mechanism merge: warm flat ground, one flat colour per subsystem, accent only for the fault */
:root{--canvas:#F3F0EA;--neutral:#DDD8CF;--ink:#25282D;--muted:#7A7770;--line:#D6D0C5;
  --read:#E6B94F;--readD:#9C7A2A;--rew:#79B09F;--rewD:#4A7A6A;--prove:#8A97D4;--proveD:#55609C;--fail:#E8472A;--failD:#A8301B;
  --sys:#E6B94F;--sysD:#9C7A2A;--accent:var(--sysD)}
body{margin:0;background:var(--canvas);font-family:"Manrope",sans-serif;color:var(--ink)}
#root{position:relative;width:100%;height:100%;overflow:hidden;background:var(--canvas)}
#legend{right:72px;top:104px;display:flex;flex-direction:column;gap:12px;align-items:flex-end}
.lg{display:flex;align-items:center;gap:12px;font:600 22px/1 "Manrope",sans-serif;color:var(--muted);letter-spacing:-.01em}
.lg i{width:18px;height:18px;border-radius:50%;background:var(--neutral);box-shadow:0 0 0 2px #C9C2B6 inset;display:block}
.lg small{font:500 13px/1 "JetBrains Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:#A39E94}
#fig{left:72px;top:1030px;font:500 15px/1 "JetBrains Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:#8E897F;height:18px;width:600px}
#fig span{position:absolute;left:0;top:0;white-space:nowrap;opacity:0}
.lab{position:absolute;opacity:0;white-space:nowrap;font:650 30px/1 "Manrope",sans-serif;color:var(--ink);letter-spacing:-.01em}
.lab .dot{display:inline-block;width:16px;height:16px;border-radius:50%;margin-right:12px;vertical-align:2px}
.lab em{display:block;font:500 15px/1 "JetBrains Mono",monospace;font-style:normal;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin:10px 0 0 28px}
.lead{position:absolute;height:3px;opacity:0;transform-origin:0 50%}
.pin{position:absolute;opacity:0;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%}
.abs{position:absolute}
.hud{top:44px;font:500 20px/1 "JetBrains Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:#4A4C52}
.hud b{color:var(--accent);font-weight:500}
#hudL{left:72px} #hudR{right:72px}
#hudline{left:72px;right:72px;top:82px;height:1px;background:var(--line)}
#caps{left:72px;width:1440px;top:104px;height:90px}
.cap{position:absolute;left:0;right:0;top:0;text-align:left;font:700 54px/1.2 "Manrope",sans-serif;letter-spacing:-.02em;white-space:nowrap}
.w{display:inline-block;margin:0 .26em 0 0;opacity:0}
.k{font-weight:800;color:var(--sysD);letter-spacing:-.02em;box-shadow:inset 0 -14px 0 color-mix(in srgb,var(--sys) 38%,transparent)}
#card{left:72px;top:196px;width:1440px;height:816px;background:#fff;border:3px solid var(--sysD);border-radius:14px;box-shadow:0 26px 30px -22px rgba(37,40,45,.20);overflow:hidden;opacity:0}
.bar{height:36px;border-bottom:1px solid #EEEEEA;display:flex;align-items:center;gap:7px;padding:0 16px;background:#fff;position:relative}
.bar s{width:10px;height:10px;border-radius:50%;background:#DDDDD7;display:block}
.url{position:absolute;left:500px;top:7px;width:440px;height:22px;border-radius:7px;background:#F1F1EE}
.url span{position:absolute;left:0;right:0;top:0;text-align:center;font:500 13px/22px "JetBrains Mono",monospace;color:var(--muted);opacity:0}
#vp{position:absolute;left:0;top:36px;width:1440px;height:780px;overflow:hidden;background:#F6F6F4}
#cam{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0}
#cam img{position:absolute;left:0;top:0;width:1920px;height:1080px;opacity:0}
.hl{position:absolute;border:4px solid var(--sysD);border-radius:10px;background:color-mix(in srgb,var(--sys) 16%,transparent);opacity:0;box-shadow:0 0 0 7px color-mix(in srgb,var(--sys) 45%,transparent);
  background-image:repeating-linear-gradient(45deg,color-mix(in srgb,var(--sys) 22%,transparent) 0 2px,transparent 2px 14px)}
.hl.bad{border-color:var(--failD);background-color:rgba(232,71,42,.12);box-shadow:0 0 0 7px rgba(232,71,42,.40);
  background-image:repeating-linear-gradient(45deg,rgba(232,71,42,.22) 0 2px,transparent 2px 14px)}
#cursor{position:absolute;left:0;top:0;width:44px;height:44px;opacity:0}
#cring{position:absolute;left:0;top:0;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;border:4px solid var(--accent);opacity:0}
#subs{left:720px;width:1130px;top:1018px;height:44px}
.sub{position:absolute;left:0;right:0;text-align:right;font:500 26px/44px "Manrope",sans-serif;color:var(--ink);opacity:0;white-space:nowrap}
.sub b{color:var(--ink);font-weight:800}
/* ---- guide bot */
#bot{left:1560px;top:580px;transform:scale(.88);transform-origin:50% 100%;width:330px;height:440px}
#bubble{position:absolute;left:10px;top:0;width:310px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px 20px;box-sizing:border-box;box-shadow:0 14px 34px rgba(27,28,30,.10);opacity:0}
#bubble:after{content:"";position:absolute;left:150px;bottom:-11px;width:20px;height:20px;background:#fff;border-right:1px solid var(--line);border-bottom:1px solid var(--line);transform:rotate(45deg)}
#bubble .n{position:relative;height:18px;font:600 15px/18px "JetBrains Mono",monospace;letter-spacing:.08em;color:var(--accent);text-transform:uppercase}
#bubble .n span{position:absolute;left:0;top:0;white-space:nowrap;opacity:0}
#bubble .t{position:relative;height:30px;margin-top:8px}
#bubble .t span{position:absolute;left:0;top:0;font:700 25px/30px "Manrope",sans-serif;white-space:nowrap;opacity:0}
#botsvg{position:absolute;left:55px;top:150px;width:220px;height:280px;overflow:visible}
#endline{left:72px;width:1440px;top:530px;text-align:center}
.disp{font:800 92px/1.12 "Manrope",sans-serif;letter-spacing:-.04em}
#recap{left:72px;width:1440px;top:700px;display:flex;justify-content:center;gap:18px}
.chip{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px 22px;font:600 28px/1 "Manrope",sans-serif;box-shadow:0 8px 20px rgba(27,28,30,.06);opacity:0}
.chip em{font:500 18px/1 "JetBrains Mono",monospace;font-style:normal;color:var(--accent)}
#cmd{left:72px;width:1440px;top:820px;text-align:center;font:500 26px/1 "JetBrains Mono",monospace;color:var(--muted);opacity:0}
#cmd b{color:var(--ink);font-weight:500}
#counter{left:812px;top:600px;width:660px;background:#fff;border:1px solid var(--line);border-radius:18px;padding:28px 34px;box-sizing:border-box;box-shadow:0 30px 60px rgba(27,28,30,.16);opacity:0}
#counter .num{display:flex;align-items:baseline;gap:18px}
#counter .num span{font:800 132px/1 "Manrope",sans-serif;letter-spacing:-.04em;color:var(--accent)}
#counter .num small{font:700 40px/1 "Manrope",sans-serif}
#counter .row{margin-top:14px;font:500 28px/1.3 "Manrope",sans-serif;color:var(--muted)}
#counter .row b{color:var(--ink)} #counter .row em{font-style:normal;color:var(--accent);font-weight:700} #counter .row i{font-style:normal;font-family:"JetBrains Mono",monospace;font-size:24px}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-width="1920" data-height="1080" data-duration="__DUR__">
  <audio id="mix" src="assets/master.wav" data-start="0" data-duration="__DUR__" data-track-index="10" data-volume="1"></audio>

  <div class="abs hud" id="hudL" data-layout-ignore>PortPilot / <b>Port to Rails</b></div>
  <div class="abs hud" id="hudR" data-layout-ignore>Record · Rewrite · Prove</div>
  <div class="abs" id="hudline"></div>
  <div class="abs" id="caps"></div>
  <div class="abs" id="legend" data-layout-ignore>
    <div class="lg" id="lgread"><small>sys 1</small>Read &amp; record<i></i></div>
    <div class="lg" id="lgrew"><small>sys 2</small>Rewrite<i></i></div>
    <div class="lg" id="lgprove"><small>sys 3</small>Prove &amp; ship<i></i></div>
  </div>
  <div class="abs" id="fig" data-layout-ignore></div>

  <div class="abs" id="card">
    <div class="bar"><s></s><s></s><s></s><div class="url" id="url" data-layout-ignore></div></div>
    <div id="vp"><div id="cam">
      __IMGS__
      <div id="overlays"></div>
      <div id="cring"></div>
      <svg id="cursor" viewBox="0 0 24 24"><path d="M4 2.5l15.5 8.6-7 1.9-3.6 6.9z" fill="#25282D" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>
    </div></div>
  </div>


  <div class="abs" id="counter" data-layout-ignore><div class="num"><span id="cnum">0</span><small>stacks detected</small></div><div class="row"><b>1</b> runs today: <em>Python</em> · the rest are labelled <i>detected only</i></div></div>
  <div class="abs" id="endline"><div class="disp" id="end1"></div></div>
  <div class="abs" id="recap"></div>
  <div class="abs" id="cmd"><b>bin/rails 'portpilot:detect[path]'</b> · then open localhost:3000</div>

  <div class="abs" id="subs"></div>

  <!-- Guide bot (requested by the user). Mouth follows the narration's word timings. -->
  <div class="abs" id="bot" data-layout-ignore>
    <div id="bubble"><div class="n" id="bstep"></div><div class="t" id="btxt"></div></div>
    <svg id="botsvg" viewBox="0 0 220 280">
      <g id="botAll">
        <ellipse cx="110" cy="272" rx="62" ry="7" fill="#25282D" opacity=".08"/>
        <g id="antenna"><line x1="110" y1="38" x2="110" y2="14" stroke="#25282D" stroke-width="4" stroke-linecap="round"/><circle id="ant" cx="110" cy="11" r="8" style="fill:var(--sysD)"/></g>
        <g id="armL" style="transform-origin:42px 176px"><rect x="18" y="168" width="26" height="62" rx="13" fill="#fff" stroke="#25282D" stroke-width="4"/></g>
        <g id="armR" style="transform-origin:178px 176px"><rect x="176" y="168" width="26" height="62" rx="13" fill="#fff" stroke="#25282D" stroke-width="4"/></g>
        <rect x="46" y="158" width="128" height="96" rx="26" fill="#fff" stroke="#25282D" stroke-width="4"/>
        <rect x="88" y="190" width="44" height="30" rx="8" style="fill:color-mix(in srgb,var(--sys) 30%,#fff)"/>
        <path d="M100 205h20" style="stroke:var(--sysD)" stroke-width="4" stroke-linecap="round"/>
        <g id="head">
          <rect x="30" y="38" width="160" height="118" rx="34" fill="#fff" stroke="#25282D" stroke-width="4"/>
          <rect x="46" y="54" width="128" height="86" rx="22" fill="#25282D"/>
          <rect id="eyeL" x="72" y="76" width="20" height="26" rx="10" style="fill:var(--sys);transform-origin:82px 89px"/>
          <rect id="eyeR" x="128" y="76" width="20" height="26" rx="10" style="fill:var(--sys);transform-origin:138px 89px"/>
          <rect id="mouth" x="94" y="112" width="32" height="12" rx="6" style="fill:var(--sys);transform-origin:110px 118px"/>
        </g>
      </g>
    </svg>
  </div>
</div>
<script>
const D = __DATA__;
const B = D.B;
const tl = gsap.timeline({ paused: true });
const $ = s => document.querySelector(s);
const E = 'expo.out';
const W = (word, from = 0) => { const w = D.words.find(x => x.start >= from && x.text.toLowerCase().replace(/[^a-z0-9-]/g, '') === word); return w ? w.start : from; };
const S = id => D.starts[id];

// ---------- helpers (same contract as the Miaalo pipeline)
function words(el, text) {
  let inK = false;
  text.split(' ').forEach(p => {
    const s = document.createElement('span'); s.className = 'w';
    let txt = p;
    if (txt.startsWith('*')) { inK = true; txt = txt.slice(1); }
    const endK = /\*[.,:]?$/.test(txt);
    txt = txt.replace(/\*/g, '');
    if (inK) s.classList.add('k');
    s.textContent = txt;
    if (endK) inK = false;
    el.appendChild(s);
  });
  return [...el.querySelectorAll('.w')];
}
function reveal(ws, t, gap = 0.08) { ws.forEach((w, i) => tl.fromTo(w, { opacity: 0, y: 14, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.45, ease: E }, t + i * gap)); }
function hide(el, t, d = 0.3) { tl.to(el, { opacity: 0, y: -10, filter: 'blur(8px)', duration: d, ease: 'power2.in' }, t); }
function stack(container, items) {
  items.forEach(([t, html], i) => {
    const s = document.createElement('span'); s.innerHTML = html; container.appendChild(s);
    tl.fromTo(s, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: E }, t);
    if (i + 1 < items.length) tl.to(s, { opacity: 0, y: -8, duration: 0.25 }, items[i + 1][0] - 0.2);
  });
}
const VW = 1440, VH = 780, K = VW / 1920;
const cam = $('#cam');
tl.set(cam, { x: 0, y: 0, scale: K }, 0);
function focus(t, box, z = 1, d = 0.9) {
  const s = K * z; const cx = box ? box.x + box.w / 2 : 960, cy = box ? box.y + box.h / 2 : 540;
  let x = VW / 2 - cx * s, y = VH / 2 - cy * s;
  x = Math.min(0, Math.max(VW - 1920 * s, x)); y = Math.min(0, Math.max(VH - 1080 * s, y));
  tl.to(cam, { x, y, scale: s, duration: d, ease: 'power3.inOut' }, t);
}
let shown = null;
function shot(t, id, d = 0.45) {
  const el = $('#i' + id);
  tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: d, ease: 'power1.inOut', immediateRender: false }, t);
  if (shown) tl.to(shown, { opacity: 0, duration: 0.01 }, t + d);
  shown = el;
}
const cur = $('#cursor'), ring = $('#cring');
function place(t, x, y) { tl.set(cur, { x: x - 6, y: y - 4 }, t); }
function move(t, x, y, d = 0.8) { tl.to(cur, { x: x - 6, y: y - 4, duration: d, ease: 'power3.inOut' }, t); }
function click(t, x, y) {
  tl.to(cur, { scale: 0.85, duration: 0.08, transformOrigin: '6px 4px' }, t).to(cur, { scale: 1, duration: 0.15 }, t + 0.08);
  tl.fromTo(ring, { x, y, scale: 0.3, opacity: 0.9 }, { scale: 1.3, opacity: 0, duration: 0.7, ease: E, immediateRender: false }, t);
}
function cursorOn(t) { tl.fromTo(cur, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, t); }
function cursorOff(t) { tl.to(cur, { opacity: 0, duration: 0.3 }, t); }
const ov = $('#overlays');
function hl(t, box, d, pad = 8, bad = false) {
  const h = document.createElement('div'); h.className = 'hl' + (bad ? ' bad' : '');
  Object.assign(h.style, { left: box.x - pad + 'px', top: box.y - pad + 'px', width: box.w + pad * 2 + 'px', height: box.h + pad * 2 + 'px' }); ov.appendChild(h);
  tl.fromTo(h, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.4, ease: E, immediateRender: false }, t);
  tl.to(h, { opacity: 0, duration: 0.3 }, t + d);
}
const card = $('#card');
function cardIn(t) { tl.fromTo(card, { opacity: 0, y: 40, scale: 0.97, filter: 'blur(8px)' }, { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.8, ease: E }, t); }


// ---------- colour-coded systems (Color-Coded Mechanism merge)
const SYS = { read: ['#E6B94F', '#9C7A2A'], rew: ['#79B09F', '#4A7A6A'], prove: ['#8A97D4', '#55609C'] };
const root = $('#root');
function sys(t, k, d = 0.6) {
  tl.to(root, { '--sys': SYS[k][0], '--sysD': SYS[k][1], duration: d, ease: 'power1.inOut' }, t);
  Object.keys(SYS).forEach(o => {   // focus mode: only the active system keeps its colour
    const on = o === k;
    tl.to('#lg' + o + ' i', { backgroundColor: on ? SYS[o][0] : '#DDD8CF', boxShadow: '0 0 0 2px ' + (on ? SYS[o][1] : '#C9C2B6') + ' inset', scale: on ? 1.25 : 1, duration: 0.4 }, t);
    tl.to('#lg' + o, { color: on ? '#25282D' : '#A39E94', duration: 0.4 }, t);
  });
}
function lab(t, box, name, line, d, side = 'r', bad = false) {
  const col = bad ? ['#E8472A', '#A8301B'] : null;
  const ax = side === 'r' ? box.x + box.w + 8 : box.x - 8, ay = box.y + Math.min(40, box.h / 2);
  const len = 90, lx = side === 'r' ? ax : ax - len;
  const pin = document.createElement('div'); pin.className = 'pin'; Object.assign(pin.style, { left: ax + 'px', top: ay + 'px', background: col ? col[1] : 'var(--sysD)' });
  const ld = document.createElement('div'); ld.className = 'lead'; Object.assign(ld.style, { left: lx + 'px', top: ay - 1.5 + 'px', width: len + 'px', background: col ? col[1] : 'var(--sysD)', transformOrigin: side === 'r' ? '0 50%' : '100% 50%' });
  const lb = document.createElement('div'); lb.className = 'lab';
  lb.innerHTML = '<span class="dot" style="background:' + (col ? col[0] : 'var(--sys)') + ';box-shadow:0 0 0 2px ' + (col ? col[1] : 'var(--sysD)') + ' inset"></span>' + name + (line ? '<em>' + line + '</em>' : '');
  Object.assign(lb.style, { top: ay - 16 + 'px', background: 'rgba(243,240,234,.94)', padding: '12px 16px', borderRadius: '8px' });
  if (side === 'r') lb.style.left = ax + len + 6 + 'px'; else lb.style.right = (1920 - (ax - len - 6)) + 'px';
  if (side === 'u' || side === 'd') {   // vertical leader, label above / below the part
    const px = box.x + 40, py = side === 'u' ? box.y - 8 : box.y + box.h + 8, L = 46;
    Object.assign(pin.style, { left: px + 'px', top: py + 'px' });
    Object.assign(ld.style, { left: px - 1.5 + 'px', top: (side === 'u' ? py - L : py) + 'px', width: '3px', height: L + 'px', transformOrigin: side === 'u' ? '50% 100%' : '50% 0' });
    lb.style.left = px - 24 + 'px'; lb.style.right = ''; lb.style.top = (side === 'u' ? py - L - 78 : py + L) + 'px';
    ov.append(ld, pin, lb);
    tl.fromTo(pin, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: 'back.out(3)', immediateRender: false }, t);
    tl.fromTo(ld, { scaleY: 0, opacity: 1 }, { scaleY: 1, opacity: 1, duration: 0.35, ease: E, immediateRender: false }, t + 0.1);
    tl.fromTo(lb, { opacity: 0, y: side === 'u' ? 12 : -12 }, { opacity: 1, y: 0, duration: 0.4, ease: E, immediateRender: false }, t + 0.3);
    tl.to([pin, ld, lb], { opacity: 0, duration: 0.3 }, t + d);
    return;
  }
  ov.append(ld, pin, lb);
  tl.fromTo(pin, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: 'back.out(3)', immediateRender: false }, t);
  tl.fromTo(ld, { scaleX: 0, opacity: 1 }, { scaleX: 1, opacity: 1, duration: 0.35, ease: E, immediateRender: false }, t + 0.1);
  tl.fromTo(lb, { opacity: 0, x: side === 'r' ? -14 : 14 }, { opacity: 1, x: 0, duration: 0.4, ease: E, immediateRender: false }, t + 0.3);
  tl.to([pin, ld, lb], { opacity: 0, duration: 0.3 }, t + d);
}

// ---------- bot
const DUR = D.total;
tl.fromTo('#bot', { y: 30 }, { y: 0, duration: 0.7, ease: 'back.out(1.6)' }, 0.1);
tl.to('#botAll', { y: -7, duration: 1.3, ease: 'sine.inOut', yoyo: true, repeat: Math.floor(DUR / 1.3) }, 0.8);
tl.to('#ant', { opacity: 0.35, duration: 0.6, yoyo: true, repeat: Math.floor(DUR / 0.6), ease: 'sine.inOut' }, 0);
for (let t = 2.2; t < DUR - 1; t += 3.4 + (Math.floor(t) % 3) * 0.6) tl.to('#eyeL,#eyeR', { scaleY: 0.1, duration: 0.07, yoyo: true, repeat: 1 }, t);
tl.set('#mouth', { scaleY: 0.35 }, 0);
D.words.forEach(w => {   // mouth opens on each spoken word
  const len = Math.max(0.12, w.end - w.start);
  tl.to('#mouth', { scaleY: 1.6, scaleX: 0.85, duration: Math.min(0.08, len / 2), ease: 'power1.out' }, w.start);
  tl.to('#mouth', { scaleY: 0.35, scaleX: 1, duration: Math.min(0.1, len / 2), ease: 'power1.in' }, w.start + len * 0.6);
});
function wave(t) { tl.to('#armR', { rotation: -150, duration: 0.3, ease: 'power2.out' }, t).to('#armR', { rotation: -120, duration: 0.2, yoyo: true, repeat: 3 }, t + 0.3).to('#armR', { rotation: 0, duration: 0.35 }, t + 1.2); }
function point(t) { tl.to('#armL', { rotation: 70, duration: 0.35, ease: 'back.out(2)' }, t).to('#head', { rotation: -6, transformOrigin: '110px 150px', duration: 0.35 }, t).to('#armL', { rotation: 0, duration: 0.4 }, t + 1.6).to('#head', { rotation: 0, duration: 0.4 }, t + 1.6); }
function nod(t) { tl.to('#head', { y: 5, transformOrigin: '110px 150px', duration: 0.15, yoyo: true, repeat: 3 }, t); }
tl.fromTo('#bubble', { opacity: 0, scale: 0.9, transformOrigin: '160px 100%' }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, 1.0);
stack($('#bstep'), D.bubble.map(([t, n]) => [t, n]));
stack($('#btxt'), D.bubble.map(([t, , txt]) => [t, txt]));
wave(0.9);

// ---------- subtitles
const subsEl = $('#subs');
D.subs.forEach(s => {
  const el = document.createElement('div'); el.className = 'sub';
  el.innerHTML = s.text.replace(/PortPilot/g, '<b>PortPilot</b>'); subsEl.appendChild(el);
  tl.fromTo(el, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.2 }, s.t);
  tl.to(el, { opacity: 0, duration: 0.12 }, s.e - 0.12);
});

// ---------- captions (on-screen text from the shot list)
const capsEl = $('#caps');
D.caps.forEach(([t, txt, out]) => { const el = document.createElement('div'); el.className = 'cap'; capsEl.appendChild(el); reveal(words(el, txt), t); hide(el, out); });

// ---------- url bar
stack($('#url'), D.urls);

// ================= s0 hook: the original function (0.8 - 8.2)
shot(0, '04', 0.01); tl.set(card, { opacity: 1 }, 0); tl.set('#bot', { opacity: 1 }, 0);
focus(0.6, B.source, 1.35, 3.2);                              // slow push onto the Python source
place(1.4, B.source.x + 900, B.source.y + 120); cursorOn(1.5);
move(1.6, B.source.x + 330, B.source.y + 470, 2.4);           // cursor slides down the raise lines
cursorOff(4.6);
focus(S('s0') + 4.1, B.strip, 0.9, 1.1);                      // pull out to the workflow strip
hl(S('s0') + 4.6, B.strip, 2.4, 6);

// ================= s1 detect (8.6 - 17.6)
shot(S('s1'), '02'); focus(S('s1'), B.detect, 1.25, 1.0); point(S('s1') + 0.3);
hl(S('s1') + 1.4, { x: B.detect.x + 10, y: B.detect.y + 50, w: 440, h: 120 }, 3.0, 6);
focus(W('suggests', S('s1')) - 0.3, { x: B.detect.x + 940, y: B.detect.y, w: 470, h: B.detect.h }, 1.45, 1.0);   // pan to the Ruby mapping column
hl(W('suggests', S('s1')) + 0.6, { x: B.detect.x + 950, y: B.detect.y + 50, w: 450, h: 120 }, 2.6, 6);

// ================= s2 honest support: counter card over the detect screen
focus(S('s2'), { x: B.detect.x, y: B.detect.y, w: 600, h: B.detect.h }, 1.5, 0.9);
hl(S('s2') + 0.4, { x: B.detect.x + 10, y: B.detect.y + 50, w: 560, h: 60 }, 6.5, 6);
tl.fromTo('#counter', { opacity: 0, y: 30, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: E }, W('11', S('s2')) - 0.5);
const cnt = { v: 0 };
tl.to(cnt, { v: 11, duration: 0.9, ease: 'power2.out', onUpdate: () => { $('#cnum').textContent = Math.round(cnt.v); } }, W('11', S('s2')) - 0.3);
tl.to('#counter .row', { color: '#25282D', duration: 0.3 }, W('everything', S('s2')));
tl.fromTo('#counter .row i', { backgroundColor: 'rgba(14,107,92,0)' }, { backgroundColor: 'rgba(14,107,92,0.18)', duration: 0.4, yoyo: true, repeat: 3 }, W('everything', S('s2')) + 0.2);
focus(W('everything', S('s2')) - 0.2, { x: B.detect.x + 400, y: B.detect.y, w: 900, h: B.detect.h }, 1.3, 1.2);
tl.to('#counter', { opacity: 0, y: -20, duration: 0.4 }, S('s3') - 0.4);

// ================= s3 units + waves (26.5 - 34.3)
shot(S('s3'), '03'); focus(S('s3'), null, 1, 0.01);
hl(S('s3') + 0.6, B.units, 2.6, 4);
focus(W('waves', S('s3')) - 0.2, B.wave2, 1.5, 1.0); point(W('waves', S('s3')));
hl(W('waves', S('s3')) + 0.6, B.wave2, 3.4, 4);

// ================= s4 record (34.9 - 43.7)
shot(S('s4'), '05'); focus(S('s4'), { x: B.recording.x, y: B.recording.y, w: 700, h: 200 }, 1.5, 0.01);
place(S('s4') + 0.3, B.recording.x + 700, B.recording.y + 300); cursorOn(S('s4') + 0.4);
move(S('s4') + 0.6, B.recording.x + 470, B.recording.y + 120, 1.0); click(S('s4') + 1.8, B.recording.x + 470, B.recording.y + 120);
cursorOff(S('s4') + 2.6);
focus(W('twice', S('s4')) - 0.4, { x: B.recording.x, y: B.recording.y + 380, w: B.recording.w, h: 460 }, 1.25, 1.2);   // pan down the recorded rows
nod(W('twice', S('s4')));
hl(W('generated', S('s4')) - 0.2, { x: B.recording.x + 10, y: B.recording.y + 520, w: B.recording.w - 20, h: 300 }, 2.6, 4);

// ================= s5 agent task (44.2 - 52.2)
shot(S('s5'), '06'); focus(S('s5'), B.task_md, 1.2, 0.9); point(S('s5') + 0.2);
focus(W('cases', S('s5')) - 0.2, { x: 1100, y: 150, w: 700, h: 800 }, 1.2, 1.0);     // pan to the JSON half

// ================= s6 paste + replay (52.7 - 59.9)
shot(S('s6'), '07'); focus(S('s6'), B.code, 1.3, 0.9);
place(S('s6') + 0.6, B.code.x + 600, B.code.y + 420); cursorOn(S('s6') + 0.7);
move(S('s6') + 0.9, B.code.x + 300, B.code.y + 160, 0.9); click(S('s6') + 1.9, B.code.x + 300, B.code.y + 160);
cursorOff(S('s6') + 3.0);
focus(S('s6') + 3.4, null, 1, 1.0);

// ================= s7 failing diff (60.4 - 67.9)
shot(S('s7'), '08'); focus(S('s7'), null, 1, 0.01);
focus(W('minus', S('s7')) - 0.3, B.diff, 1.45, 0.28);                       // fast push: the reveal
hl(W('minus', S('s7')), B.diff, 3.2, 6, true);
focus(W('fix', S('s7')) - 0.2, null, 1, 1.0);                               // pull out: fix the port, not the recording
nod(W('never', S('s7')));

// ================= s8 pass + gate (68.5 - 76.2)
shot(S('s8'), '09'); focus(S('s8'), B.grid, 1.25, 0.01); focus(S('s8') + 0.3, B.grid, 1.05, 1.4);
hl(S('s8') + 0.5, B.grid, 2.4, 4);
shot(W('gate', S('s8')) - 0.1, '10'); focus(W('gate', S('s8')) - 0.1, B.gate, 1.1, 0.01);
focus(W('gate', S('s8')) + 0.3, { x: B.gate.x, y: B.gate.y + 80, w: B.gate.w, h: 520 }, 1.35, 1.0);
hl(W('raise', S('s8')), { x: B.gate.x + 10, y: B.gate.y + 140, w: B.gate.w - 20, h: 190 }, 2.6, 4);
wave(W('green', S('s8')));

// ================= s9 approve + route + rollback + audit (76.7 - 83.0)
shot(S('s9'), '11'); focus(S('s9'), B.rollout2, 1.6, 0.01);
hl(S('s9') + 0.5, { x: B.rollout2.x + 10, y: B.rollout2.y + 60, w: B.rollout2.w - 20, h: 60 }, 2.4, 4);
focus(W('roll', S('s9')) - 0.3, { x: B.rollout2.x, y: B.rollout2.y + 180, w: B.rollout2.w, h: 200 }, 1.6, 0.8);
hl(W('roll', S('s9')), { x: B.rollout2.x + 10, y: B.rollout2.y + 250, w: B.rollout2.w - 20, h: 110 }, 1.6, 4, true);
shot(W('audit', S('s9')) - 0.4, '12'); focus(W('audit', S('s9')) - 0.4, { x: 398, y: 216, w: 900, h: 400 }, 1.4, 0.01);

// ================= s10 close: pull out from the audit log (83.5 - end)
focus(S('s10') - 0.2, null, 1, 1.4);
tl.to(card, { y: -110, scale: 0.46, transformOrigin: '50% 0%', duration: 1.1, ease: 'power3.inOut' }, S('s10') + 0.2);
reveal(words($('#end1'), 'Prove *every* change.'), S('s10') + 1.6, 0.25);
const rec = $('#recap');
[['01', 'Record', 'read'], ['02', 'Rewrite', 'rew'], ['03', 'Prove', 'prove'], ['04', 'Ship', 'prove']].forEach(([n, l, k], i) => {
  const c = document.createElement('div'); c.className = 'chip'; c.style.border = '3px solid ' + SYS[k][1]; c.innerHTML = '<span style="width:18px;height:18px;border-radius:50%;background:' + SYS[k][0] + ';box-shadow:0 0 0 2px ' + SYS[k][1] + ' inset"></span><em data-layout-ignore style="color:' + SYS[k][1] + '">' + n + '</em>' + l; rec.appendChild(c);
  tl.fromTo(c, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: E }, W(l.toLowerCase(), S('s10')));
});
tl.fromTo('#cmd', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: E }, S('s10') + 2.6);
wave(S('s10') + 3.2);




// ---------- colour logic per scene + leader labels
sys(0, 'read', 0.01);
sys(S('s5') - 0.3, 'rew'); sys(S('s8') - 0.3, 'prove');
tl.to(root, { '--sys': '#E8472A', '--sysD': '#A8301B', duration: 0.25 }, W('minus', S('s7')) - 0.3);   // the fault takes the accent
tl.to(root, { '--sys': SYS.rew[0], '--sysD': SYS.rew[1], duration: 0.5 }, W('fix', S('s7')));
stack($('#fig'), D.figs);
lab(S('s1') + 1.6, { x: B.detect.x + 10, y: B.detect.y + 50, w: 440, h: 120 }, 'Detected stack', 'languages · frameworks', 2.6, 'd');
lab(W('waves', S('s3')) + 0.7, B.wave2, 'Wave 2', 'calls wave 1 helpers', 3.0, 'u');
lab(W('generated', S('s4')), { x: B.recording.x + 10, y: B.recording.y + 520, w: B.recording.w - 20, h: 300 }, 'Edge cases', 'generated · run twice', 2.4, 'u');
lab(W('minus', S('s7')) + 0.2, B.diff, 'Behaviour changed', 'expected raise · got -1', 2.8, 'd', true);
lab(W('raise', S('s8')) + 0.2, { x: B.gate.x + 10, y: B.gate.y + 140, w: B.gate.w - 20, h: 190 }, 'Gate checks', 'raise · warnings · size', 2.2, 'd');

// ---------- in-shot accents (deliver gate: real motion inside shots, ~1 per scene)
focus(S('s1') + 2.6, { x: B.detect.x, y: B.detect.y + 40, w: 520, h: 120 }, 1.9, 0.3);
focus(S('s1') + 4.4, B.detect, 1.25, 0.35);
focus(S('s3') + 1.8, { x: B.units.x, y: B.units.y, w: 900, h: 300 }, 1.7, 0.3);
focus(S('s3') + 3.0, null, 1, 0.6);
focus(S('s4') + 6.6, { x: B.recording.x, y: B.recording.y + 380, w: 700, h: 200 }, 1.8, 0.3);
focus(S('s5') + 1.8, { x: B.task_md.x, y: B.task_md.y, w: 500, h: 260 }, 1.8, 0.3);
focus(S('s5') + 3.0, B.task_md, 1.2, 0.3);
focus(S('s6') + 5.2, { x: B.code.x, y: B.code.y, w: 520, h: 200 }, 1.9, 0.3);
focus(S('s8') + 1.8, { x: B.grid.x, y: B.grid.y + 60, w: 600, h: 120 }, 1.9, 0.3);
focus(S('s8') + 3.0, B.grid, 1.05, 0.3);
focus(S('s9') + 2.0, { x: B.rollout2.x, y: B.rollout2.y + 40, w: B.rollout2.w, h: 120 }, 2.1, 0.6);

tl.to(card, { scale: 1.035, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1 }, S('s1') + 2.6);
tl.to(card, { scale: 1.035, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1 }, S('s3') + 1.8);
tl.to(card, { scale: 1.035, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1 }, S('s4') + 6.6);
tl.to(card, { scale: 1.035, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1 }, S('s5') + 3.0);
tl.to(card, { scale: 1.035, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1 }, S('s8') + 1.8);
tl.to(card, { scale: 1.035, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1 }, S('s9') + 2.0);

window.__timelines['main'] = tl;
</script>
</body>
</html>
