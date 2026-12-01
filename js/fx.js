// js/fx.js — Motor ligero de partículas, destellos y confeti geométrico
window.DragonFrac = window.DragonFrac || {};

(function (DF) {
  var canvas = null;
  var ctx = null;
  var particles = [];
  var rafId = null;

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.getElementById('fxCanvas');
      if (canvas) ctx = canvas.getContext('2d');
    }
    if (!canvas || !ctx) return false;
    var rect = canvas.parentElement.getBoundingClientRect();
    if (canvas.width !== Math.round(rect.width) || canvas.height !== Math.round(rect.height)) {
      canvas.width = Math.round(rect.width);
      canvas.height = Math.round(rect.height);
    }
    return true;
  }

  function toCanvasCoords(clientX, clientY) {
    if (!canvas) return { x: 0, y: 0 };
    var rect = canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function loop() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rot += p.vrot;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.75, 0);
        ctx.lineTo(0, p.size);
        ctx.lineTo(-p.size * 0.75, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (2.2 - p.life * 1.4), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
    }
  }

  function startLoop() {
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function burst(clientX, clientY, colors, count) {
    if (!ensureCanvas()) return;
    var pt = toCanvasCoords(clientX, clientY);
    var palette = Array.isArray(colors) ? colors : [colors || '#facc15', '#f97316', '#ffffff'];
    var n = count || 18;

    for (var i = 0; i < n; i++) {
      var angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
      var speed = 2.2 + Math.random() * 4.8;
      particles.push({
        x: pt.x,
        y: pt.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        gravity: 0.12,
        size: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 1,
        decay: 0.024 + Math.random() * 0.018,
        color: palette[i % palette.length],
        shape: i % 2 === 0 ? 'diamond' : 'circle'
      });
    }
    // Onda expansiva
    particles.push({
      x: pt.x, y: pt.y, vx: 0, vy: 0, gravity: 0,
      size: 28, rot: 0, vrot: 0, life: 0.9, decay: 0.045,
      color: palette[0], shape: 'ring'
    });
    startLoop();
  }

  function burstElement(el, colors, count) {
    if (!el) return;
    var r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, colors, count);
  }

  function confetti() {
    if (!ensureCanvas()) return;
    var colors = ['#facc15', '#f97316', '#e11d48', '#38bdf8', '#22c55e', '#a78bfa'];
    var w = canvas.width;
    for (var i = 0; i < 42; i++) {
      particles.push({
        x: w * 0.15 + Math.random() * w * 0.7,
        y: -10 - Math.random() * 60,
        vx: (Math.random() - 0.5) * 3.5,
        vy: 2.5 + Math.random() * 3.5,
        gravity: 0.08,
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.2,
        life: 1.2,
        decay: 0.011 + Math.random() * 0.006,
        color: colors[i % colors.length],
        shape: 'diamond'
      });
    }
    startLoop();
  }

  window.addEventListener('resize', function () {
    if (canvas) ensureCanvas();
  });

  DF.FX = {
    burst: burst,
    burstElement: burstElement,
    confetti: confetti
  };
})(window.DragonFrac);
