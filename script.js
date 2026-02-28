// ===== Particle Canvas =====
(function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    const count = Math.floor((w * h) / 18000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.3,
        dx: (Math.random() - 0.5) * 0.3,
        dy: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.5 + 0.1,
        pulse: Math.random() * Math.PI * 2
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const time = Date.now() * 0.001;
    particles.forEach(p => {
      p.x += p.dx;
      p.y += p.dy;
      p.pulse += 0.02;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;
      const alpha = p.opacity * (0.6 + 0.4 * Math.sin(p.pulse));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(34, 211, 238, ${alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();
  window.addEventListener('resize', () => { resize(); createParticles(); });
})();

// ===== Nav Scroll Effect =====
(function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });
})();

// ===== Smooth Scroll for Nav Links =====
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ===== Counter Animation =====
(function initCounters() {
  const counters = document.querySelectorAll('[data-target]');
  if (!counters.length) return;

  function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    const duration = 2000;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = current.toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

// ===== Scroll Reveal =====
(function initReveal() {
  const sections = document.querySelectorAll('.section');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Stagger children
        const cards = entry.target.querySelectorAll('.about-card, .token-feat, .tutorial-card, .timeline-item');
        cards.forEach((card, i) => {
          card.style.transitionDelay = `${i * 0.1}s`;
          card.classList.add('visible');
        });
      }
    });
  }, { threshold: 0.15 });

  sections.forEach(s => {
    s.classList.add('reveal');
    const cards = s.querySelectorAll('.about-card, .token-feat, .tutorial-card, .timeline-item');
    cards.forEach(c => c.classList.add('reveal'));
    observer.observe(s);
  });
})();

// ===== CES Price Prediction Chart (Animated) =====
(function initPredictionChart() {
  const canvas = document.getElementById('predictionChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let started = false;

  const hist = [0.10, 0.15, 0.12, 0.20, 0.35, 0.28, 0.45, 0.52, 0.60, 0.712];
  const pred = [0.712, 1.5, 3.0, 5.0, 8.0, 15.0, 22.0, 35.0, 50.0];
  const all = hist.concat(pred.slice(1));
  const maxP = 55, totalPts = all.length;
  const DURATION = 2000; // ms total animation

  let W, H, pad, cW, cH, dpr;

  function setup() {
    dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    W = rect.width; H = rect.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pad = { t: 30, r: 60, b: 40, l: 60 };
    cW = W - pad.l - pad.r; cH = H - pad.t - pad.b;
  }

  function xPos(i) { return pad.l + (i / (totalPts - 1)) * cW; }
  function yPos(v) { return pad.t + cH - (v / maxP) * cH; }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(56,189,248,0.06)';
    ctx.lineWidth = 1;
    [0, 10, 20, 30, 40, 50].forEach(v => {
      const yy = yPos(v);
      ctx.beginPath(); ctx.moveTo(pad.l, yy); ctx.lineTo(W - pad.r, yy); ctx.stroke();
      ctx.fillStyle = 'rgba(139,163,199,0.5)';
      ctx.font = '11px Outfit'; ctx.textAlign = 'right';
      ctx.fillText('$' + v, pad.l - 8, yy + 4);
    });
  }

  // Draw partial polyline up to fractional index progress
  function drawLine(pts, progress, color, dashed) {
    const count = pts.length;
    const endIdx = progress * (count - 1);
    const full = Math.floor(endIdx);
    const frac = endIdx - full;

    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.setLineDash(dashed ? [6, 4] : []);

    for (let i = 0; i <= full && i < count; i++) {
      const px = xPos(pts[i].idx), py = yPos(pts[i].v);
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    if (full < count - 1 && frac > 0) {
      const a = pts[full], b = pts[full + 1];
      ctx.lineTo(lerp(xPos(a.idx), xPos(b.idx), frac), lerp(yPos(a.v), yPos(b.v), frac));
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Gradient fill under predicted (partial)
  function drawPredFill(progress) {
    const count = pred.length;
    const endIdx = progress * (count - 1);
    const full = Math.floor(endIdx);
    const frac = endIdx - full;

    const grd = ctx.createLinearGradient(0, yPos(50), 0, yPos(0));
    grd.addColorStop(0, 'rgba(167,139,250,' + (0.15 * progress) + ')');
    grd.addColorStop(1, 'rgba(167,139,250,0)');

    ctx.beginPath();
    for (let i = 0; i <= full && i < count; i++) {
      const idx = hist.length - 1 + i;
      const px = xPos(idx), py = yPos(pred[i]);
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    let lastX;
    if (full < count - 1 && frac > 0) {
      const aIdx = hist.length - 1 + full, bIdx = aIdx + 1;
      lastX = lerp(xPos(aIdx), xPos(bIdx), frac);
      ctx.lineTo(lastX, lerp(yPos(pred[full]), yPos(pred[full + 1]), frac));
    } else {
      lastX = xPos(hist.length - 1 + full);
    }
    ctx.lineTo(lastX, yPos(0));
    ctx.lineTo(xPos(hist.length - 1), yPos(0));
    ctx.closePath();
    ctx.fillStyle = grd;
    ctx.fill();
  }

  function drawDot(cx, cy, r, color, glowAlpha) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r * 2, 0, Math.PI * 2);
    ctx.strokeStyle = color.replace(')', ',' + glowAlpha + ')').replace('rgb', 'rgba');
    ctx.lineWidth = 2; ctx.stroke();
  }

  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  function animate(startTime) {
    const elapsed = Date.now() - startTime;
    const rawT = Math.min(elapsed / DURATION, 1);
    const t = easeOutCubic(rawT);

    ctx.clearRect(0, 0, W, H);
    drawGrid();

    // Phase 1: historical line (first 40% of time)
    const histT = Math.min(t / 0.4, 1);
    const histPts = hist.map((v, i) => ({ idx: i, v }));
    drawLine(histPts, histT, '#22d3ee', false);

    // Phase 2: predicted line (40%-90%)
    const predT = t < 0.4 ? 0 : Math.min((t - 0.4) / 0.5, 1);
    if (predT > 0) {
      const predPts = pred.map((v, i) => ({ idx: hist.length - 1 + i, v }));
      drawLine(predPts, predT, '#a78bfa', true);
      drawPredFill(predT);
    }

    // Phase 3: dots & labels (last 10%)
    const dotT = t < 0.9 ? 0 : (t - 0.9) / 0.1;
    if (dotT > 0) {
      const scale = easeOutCubic(dotT);
      // Current price dot
      const cx0 = xPos(hist.length - 1), cy0 = yPos(0.712);
      drawDot(cx0, cy0, 5 * scale, '#22d3ee', 0.3 * scale);
      ctx.globalAlpha = dotT;
      ctx.font = 'bold 12px Outfit'; ctx.textAlign = 'center';
      ctx.fillStyle = '#22d3ee';
      ctx.fillText('$0.712', cx0, cy0 - 16);

      // Target dot
      const cx1 = xPos(totalPts - 1), cy1 = yPos(50);
      drawDot(cx1, cy1, 6 * scale, '#a78bfa', 0.3 * scale);
      ctx.fillStyle = '#a78bfa';
      ctx.fillText('$50.00', cx1, cy1 - 18);
      ctx.globalAlpha = 1;
    }

    if (rawT < 1) requestAnimationFrame(() => animate(startTime));
  }

  function start() {
    if (started) return;
    started = true;
    setup();
    animate(Date.now());
  }

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) { start(); obs.disconnect(); }
  }, { threshold: 0.3 });
  obs.observe(canvas);
})();

// ===== AI Chat Assistant =====
const AI_KEY = 'sk-f94d5f6998be4f44b7632dfea5859efe';
const AI_URL = 'https://api.deepseek.com/chat/completions';
const AI_SYS = `你是 Meta Whale 官方 AI 助手。Meta Whale 是基于 Polygon 区块链的去中心化 Web3 生态系统，融合元宇宙(MetaW)、NFT、DeFi、GameFi。原生代币为 Whalebit CES，当前价格约 $0.712，已上线 CoinMarketCap、CoinGecko、CoinRanking。生态即将上线 guru.fun 代币发射平台。官网: https://meta-whale.com/r/BGfOjOYK8H。请用中文简洁回答用户关于 Meta Whale 的问题，不了解的如实说明。`;
let chatHistory = [{ role: 'system', content: AI_SYS }];

function toggleChat() {
  document.getElementById('ai-chat').classList.toggle('open');
}

function addMsg(text, cls) {
  const box = document.getElementById('ai-chat-messages');
  const div = document.createElement('div');
  div.className = 'ai-msg ' + cls;
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

function showLoading() {
  const box = document.getElementById('ai-chat-messages');
  const div = document.createElement('div');
  div.className = 'ai-msg ai-msg-bot ai-msg-loading';
  div.id = 'ai-loading';
  div.innerHTML = '<span></span><span></span><span></span>';
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function removeLoading() {
  const el = document.getElementById('ai-loading');
  if (el) el.remove();
}

async function sendAiMsg() {
  const input = document.getElementById('ai-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  addMsg(text, 'ai-msg-user');
  chatHistory.push({ role: 'user', content: text });
  showLoading();

  try {
    const res = await fetch(AI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + AI_KEY },
      body: JSON.stringify({ model: 'deepseek-chat', messages: chatHistory, max_tokens: 512 })
    });
    const data = await res.json();
    console.log('DeepSeek response:', data);
    removeLoading();
    if (data.error) {
      addMsg('API 错误: ' + data.error.message, 'ai-msg-bot');
      return;
    }
    const reply = data.choices?.[0]?.message?.content || '抱歉，暂时无法回答。';
    chatHistory.push({ role: 'assistant', content: reply });
    addMsg(reply, 'ai-msg-bot');
  } catch (e) {
    console.error('Chat error:', e);
    removeLoading();
    addMsg('网络错误，请稍后重试。', 'ai-msg-bot');
  }
}
