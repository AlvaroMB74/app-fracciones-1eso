// js/sound.js — Audio táctil sintetizado con Web Audio API (100% offline)
window.DragonFrac = window.DragonFrac || {};

(function (DF) {
  var AudioCtxClass = window.AudioContext || window.webkitAudioContext;
  var ctx = null;
  var isMuted = false;

  try {
    var saved = localStorage.getItem('dragonfrac_muted');
    if (saved !== null) isMuted = (saved === 'true');
  } catch (e) {}

  function getCtx() {
    if (!ctx && AudioCtxClass) ctx = new AudioCtxClass();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(function () {});
    return ctx;
  }

  function tone(freq, start, dur, gainPeak, type, endFreq) {
    var ac = getCtx();
    if (!ac) return;
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur);

    g.gain.setValueAtTime(0.001, start);
    g.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);

    osc.connect(g);
    g.connect(ac.destination);
    osc.start(start);
    osc.stop(start + dur + 0.01);
  }

  function playPop(pitchMul) {
    if (isMuted) return;
    var ac = getCtx();
    if (!ac) return;
    var base = 420 * (pitchMul || 1);
    tone(base, ac.currentTime, 0.08, 0.16, 'sine', base * 1.35);
  }

  function playCut() {
    if (isMuted) return;
    var ac = getCtx();
    if (!ac) return;
    var now = ac.currentTime;
    tone(680, now, 0.07, 0.14, 'triangle', 320);
    tone(960, now + 0.03, 0.06, 0.10, 'sine', 1200);
  }

  function playSplit() {
    if (isMuted) return;
    var ac = getCtx();
    if (!ac) return;
    var now = ac.currentTime;
    tone(360, now, 0.08, 0.16, 'triangle', 540);
    tone(540, now + 0.06, 0.10, 0.16, 'sine', 720);
  }

  function playAnnihilate() {
    if (isMuted) return;
    var ac = getCtx();
    if (!ac) return;
    var now = ac.currentTime;
    tone(587.33, now, 0.11, 0.22, 'triangle', 880);
    tone(880.00, now + 0.06, 0.18, 0.24, 'sine', 1174.66);
    tone(1174.66, now + 0.12, 0.22, 0.16, 'sine', 1567.98);
  }

  function playCorrect() {
    if (isMuted) return;
    var ac = getCtx();
    if (!ac) return;
    var now = ac.currentTime;
    tone(523.25, now, 0.14, 0.20, 'sine');
    tone(659.25, now + 0.08, 0.16, 0.22, 'sine');
    tone(783.99, now + 0.16, 0.26, 0.24, 'sine');
  }

  function playIncorrect() {
    if (isMuted) return;
    var ac = getCtx();
    if (!ac) return;
    tone(195, ac.currentTime, 0.18, 0.18, 'triangle', 125);
  }

  function playLevelComplete() {
    if (isMuted) return;
    var ac = getCtx();
    if (!ac) return;
    var now = ac.currentTime;
    tone(523.25, now, 0.14, 0.22, 'sine');
    tone(659.25, now + 0.10, 0.14, 0.22, 'sine');
    tone(783.99, now + 0.20, 0.18, 0.24, 'sine');
    tone(1046.50, now + 0.30, 0.42, 0.28, 'sine');
  }

  function playEvolution() {
    if (isMuted) return;
    var ac = getCtx();
    if (!ac) return;
    var now = ac.currentTime;
    var notes = [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach(function (n, i) {
      tone(n, now + i * 0.09, 0.32, 0.22, i % 2 === 0 ? 'triangle' : 'sine');
    });
  }

  function toggleMute() {
    isMuted = !isMuted;
    try { localStorage.setItem('dragonfrac_muted', String(isMuted)); } catch (e) {}
    return isMuted;
  }

  function unlock() {
    getCtx();
    document.removeEventListener('pointerdown', unlock);
    document.removeEventListener('keydown', unlock);
  }
  document.addEventListener('pointerdown', unlock, { passive: true });
  document.addEventListener('keydown', unlock, { passive: true });

  DF.Sound = {
    playPop: playPop,
    playCut: playCut,
    playSplit: playSplit,
    playAnnihilate: playAnnihilate,
    playCorrect: playCorrect,
    playIncorrect: playIncorrect,
    playLevelComplete: playLevelComplete,
    playEvolution: playEvolution,
    toggleMute: toggleMute,
    isMuted: function () { return isMuted; }
  };
})(window.DragonFrac);
