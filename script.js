'use strict';

/* ── GOLD CONFETTI ── */
(function () {
  const cv = document.getElementById('particles'), ctx = cv.getContext('2d');
  let W, H, P = [];
  function rsz() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
  addEventListener('resize', rsz); rsz();

  const SHAPES = ['diamond','rect','circle','star'];
  const COLORS = ['#c9a84c','#e2c97e','#f0dfa0','#d4b56a','#b8942e','#ede0b0','#f5eecc','#c8a85c'];

  class Confetti {
    constructor(init) {
      this.col   = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      this.x     = Math.random() * W;
      this.y     = init ? Math.random() * H : -20;
      this.sz    = Math.random() * 7 + 3;
      this.sp    = Math.random() * .6 + .25;
      this.vx    = (Math.random() - .5) * .9;
      this.op    = Math.random() * .55 + .2;
      this.rot   = Math.random() * Math.PI * 2;
      this.rs    = (Math.random() - .5) * .06;
      this.swing = Math.random() * Math.PI * 2;
      this.swSp  = Math.random() * .025 + .008;
    }
    update() {
      this.y += this.sp; this.swing += this.swSp;
      this.x += Math.sin(this.swing) * 1.1 + this.vx;
      this.rot += this.rs;
      if (this.y > H + 20) { this.y = -20; this.x = Math.random() * W; }
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.op;
      ctx.fillStyle = this.col;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      const s = this.sz;
      if (this.shape === 'circle') {
        ctx.beginPath(); ctx.arc(0, 0, s/2, 0, Math.PI*2); ctx.fill();
      } else if (this.shape === 'rect') {
        ctx.fillRect(-s/2, -s/4, s, s/2);
      } else if (this.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -s/2); ctx.lineTo(s/3, 0);
        ctx.lineTo(0, s/2);  ctx.lineTo(-s/3, 0);
        ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI / 2) - Math.PI/4;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * s/2, Math.sin(a) * s/2);
        }
        ctx.strokeStyle = this.col;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  for (let i = 0; i < 70; i++) P.push(new Confetti(true));
  (function loop() {
    ctx.clearRect(0, 0, W, H);
    P.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  })();
})();

/* ── SPARKLE BURST (after all blown) ── */
function launchSparkles() {
  const cv = document.getElementById('sparkle-burst');
  const ctx = cv.getContext('2d');
  cv.width = innerWidth; cv.height = innerHeight;

  const colors = ['#f0d070','#c9a84c','#fff8dc','#e2c97e','#ffe08a','#ffd060','#ffffff'];
  const sparks = [];

  for (let i = 0; i < 120; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 7 + 2;
    sparks.push({
      x: innerWidth / 2, y: innerHeight * 0.45,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - Math.random() * 4,
      col: colors[Math.floor(Math.random() * colors.length)],
      sz: Math.random() * 5 + 2,
      op: 1,
      shape: Math.random() > .5 ? 'diamond' : 'circle'
    });
  }

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    sparks.forEach(s => {
      s.x += s.vx; s.y += s.vy;
      s.vy += .18;
      s.op -= .016;
      if (s.op <= 0) return;
      ctx.save();
      ctx.globalAlpha = s.op;
      ctx.fillStyle = s.col;
      ctx.translate(s.x, s.y);
      ctx.rotate(frame * .08);
      if (s.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -s.sz); ctx.lineTo(s.sz*.5, 0);
        ctx.lineTo(0, s.sz);  ctx.lineTo(-s.sz*.5, 0);
        ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(0, 0, s.sz/2, 0, Math.PI*2); ctx.fill();
      }
      ctx.restore();
    });
    frame++;
    if (frame < 110) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, cv.width, cv.height);
  }
  draw();
}

/* ── BIRTHDAY MUSIC ── */
function playBirthdayMusic() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const master = ac.createGain(); master.gain.value = .32; master.connect(ac.destination);
    const dly = ac.createDelay(.4), dlg = ac.createGain();
    dly.delayTime.value = .24; dlg.gain.value = .12;
    dly.connect(dlg); dlg.connect(dly); dlg.connect(master);
    const BPM = 80, B = 60 / BPM;
    const mel = [
      [392,.5],[392,.5],[440,1],[392,1],[523,1],[494,2.5],[0,.4],
      [392,.5],[392,.5],[440,1],[392,1],[587,1],[523,2.5],[0,.4],
      [392,.5],[392,.5],[784,1],[659,1],[523,1],[494,1],[440,2.5],[0,.3],
      [698,.5],[698,.5],[659,1],[523,1],[587,1],[523,3.8],
    ];
    function note(f, t, d) {
      if (!f) return;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(.26, t + .014);
      g.gain.exponentialRampToValueAtTime(.001, t + d * .82);
      o.connect(g); g.connect(master); g.connect(dly);
      o.start(t); o.stop(t + d + .1);
    }
    let t = ac.currentTime + .2;
    mel.forEach(([f, b]) => { note(f, t, b * B); t += b * B; });
    master.gain.setValueAtTime(.32, t - 1.8);
    master.gain.linearRampToValueAtTime(0, t + .6);
  } catch(e) { console.warn('Audio:', e); }
}

/* ── BLOW SOUND ── */
function playBlowSound() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const buf = ac.createBuffer(1, ac.sampleRate * .35, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const g = ac.createGain(); g.gain.value = .09;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 800;
    src.connect(f); f.connect(g); g.connect(ac.destination);
    src.start();
  } catch(e) {}
}

/* ── ENVELOPE CLICK ── */
(function () {
  const env    = document.getElementById('envelope');
  const hint   = document.getElementById('clickHint');
  const scene  = document.getElementById('scene');
  const card   = document.getElementById('card');
  const header = document.getElementById('cardHeader');
  const paras  = document.querySelectorAll('#parchment p');
  const sig    = document.getElementById('sig');
  const botOrn = document.getElementById('bottomOrn');
  const cakeSec = document.getElementById('cakeSection');
  let opened = false;

  env.addEventListener('click', () => {
    if (opened) return;
    opened = true;

    playBirthdayMusic();
    env.classList.remove('close');
    env.classList.add('open');
    hint.classList.add('hide');

    setTimeout(() => {
      scene.classList.add('hide');
      card.classList.add('show');
      header.classList.add('reveal');

      const BASE = 800, GAP = 800;
      paras.forEach((p, i) => setTimeout(() => p.classList.add('visible'), BASE + i * GAP));

      // Show cake section after paragraphs
      setTimeout(() => {
        cakeSec.classList.add('visible');
      }, BASE + paras.length * GAP + 400);

      setTimeout(() => {
        sig.classList.add('visible');
        botOrn.classList.add('visible');
      }, BASE + paras.length * GAP + 1400);

      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver(es => {
          es.forEach(e => {
            if (e.isIntersecting) {
              e.target.classList.add('visible');
              obs.unobserve(e.target);
            }
          });
        }, { threshold: .12 });
        paras.forEach(p => obs.observe(p));
        obs.observe(sig);
        obs.observe(botOrn);
        obs.observe(cakeSec);
      }

      setTimeout(() => scene.remove(), 1800);
    }, 2700);
  });

  /* Parchment mouse glow */
  const parch = document.getElementById('parchment');
  document.addEventListener('mousemove', e => {
    if (!card.classList.contains('show')) return;
    const r = parch.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 100;
    const py = ((e.clientY - r.top) / r.height) * 100;
    parch.style.backgroundImage = `
      radial-gradient(ellipse at ${px}% ${py}%, rgba(201,168,76,.05) 0%, transparent 50%),
      linear-gradient(155deg, #fffef9 0%, #fdf9ee 40%, #faf4e4 100%)`;
  });
})();

/* ── BLOW CANDLES LOGIC ── */
(function () {
  const candles    = Array.from(document.querySelectorAll('#cakeCandles .ic-candle'));
  const blowBtn    = document.getElementById('blowBtn');
  const blowStatus = document.getElementById('blowStatus');
  const blownMsg   = document.getElementById('blownMessage');
  const wishWrap   = document.getElementById('wishWrap');
  const wishInput  = document.getElementById('wishInput');
  const wishSubmit = document.getElementById('wishSubmit');
  const wishShown  = document.getElementById('wishShown');
  const wishText   = document.getElementById('wishText');

  let remaining = candles.length;
  const statuses = [
    'Tiup lagi yuk, masih ada lilin yang menyala ✨',
    'Bagus! Terus tiup... hampir semua padam 🕯️',
    'Sedikit lagi! Kamu bisa! 💨',
    'Hampir selesai, satu lagi...! 🌟',
  ];

  blowBtn.addEventListener('click', () => {
    if (remaining <= 0) return;

    playBlowSound();

    // Blow 1-2 candles per click (sequential)
    const toBlow = Math.min(remaining <= 2 ? 1 : (Math.random() > .4 ? 2 : 1), remaining);

    for (let i = 0; i < toBlow; i++) {
      const stillLit = candles.filter(c => !c.classList.contains('blown'));
      if (stillLit.length === 0) break;
      // pick a random still-lit candle
      const pick = stillLit[Math.floor(Math.random() * stillLit.length)];
      pick.classList.add('blown');
      remaining--;
    }

    if (remaining <= 0) {
      // All blown!
      blowBtn.disabled = true;
      blowStatus.style.opacity = '0';
      setTimeout(() => {
        blownMsg.classList.add('show');
        wishWrap.classList.add('show');
        launchSparkles();
      }, 600);
    } else {
      const idx = Math.min(candles.length - remaining - 1, statuses.length - 1);
      blowStatus.textContent = statuses[idx] || statuses[statuses.length - 1];
    }
  });

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzdG9wIwwfJt-sn9QEIvFQ4I2JUSsGOl2xZC1WWmg0tVHOazq85LrNDOvseOxje39asmg/exec';

wishSubmit.addEventListener('click', () => {
  const val = wishInput.value.trim();
  if (!val) return;


  wishText.textContent = val;
  wishWrap.style.display = 'none';
  wishShown.classList.add('show');

 
  fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors', // wajib untuk Apps Script
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ wish: val })
  }).catch(() => {
    console.warn('Gagal menyimpan wish ke server.');
  });
});

wishInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') wishSubmit.click();
});
})();
