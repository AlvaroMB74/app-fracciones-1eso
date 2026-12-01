// js/dragon.js — Criatura geométrica evolutiva en SVG (inspiración DragonBox)
window.DragonFrac = window.DragonFrac || {};

(function (DF) {
  var STAGES = [
    {
      stage: 0,
      label: 'Fase 0 · Inicio',
      name: 'Huevo Cristalino',
      desc: 'Un huevo geométrico lleno de energía fraccionaria. ¡Completa el Mundo 1 para hacerlo eclosionar!'
    },
    {
      stage: 1,
      label: 'Fase 1 · Mundo 1',
      name: 'Cría de Chispas',
      desc: '¡Ha nacido tu dragón! Domina los cortes, las porciones y los números mixtos.'
    },
    {
      stage: 2,
      label: 'Fase 2 · Mundo 2',
      name: 'Dragón de Espejos',
      desc: 'Sus alas reflejan fracciones equivalentes con precisión cristalina.'
    },
    {
      stage: 3,
      label: 'Fase 3 · Mundo 3',
      name: 'Dragón Aniquilador',
      desc: 'Maestro de la simplificación: destruye factores gemelos y deja toda fracción irreducible.'
    }
  ];

  function getSvg(stageIndex) {
    var s = Math.max(0, Math.min(3, stageIndex || 0));

    if (s === 0) {
      // Huevo Cristalino poligonal
      return '<svg class="dragon-svg-anim" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="eggG" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#fde047"/>' +
            '<stop offset="55%" stop-color="#f97316"/>' +
            '<stop offset="100%" stop-color="#e11d48"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<ellipse cx="60" cy="104" rx="28" ry="7" fill="rgba(0,0,0,0.45)"/>' +
        '<polygon points="60,16 86,44 90,78 72,98 48,98 30,78 34,44" fill="url(#eggG)" stroke="#fff5f5" stroke-width="2.5"/>' +
        '<polygon points="60,16 74,48 60,64 46,48" fill="rgba(255,255,255,0.28)"/>' +
        '<polyline points="42,64 55,58 62,70 76,62" fill="none" stroke="#121013" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="50" cy="40" r="3" fill="#fff"/>' +
      '</svg>';
    }

    if (s === 1) {
      // Cría de Chispas (pequeño dragón naranja/oro)
      return '<svg class="dragon-svg-anim" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="d1Body" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#fb923c"/>' +
            '<stop offset="100%" stop-color="#e11d48"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<ellipse cx="60" cy="105" rx="30" ry="7" fill="rgba(0,0,0,0.45)"/>' +
        // Alitas
        '<polygon points="34,62 12,44 22,74" fill="#facc15" stroke="#121013" stroke-width="2"/>' +
        '<polygon points="86,62 108,44 98,74" fill="#facc15" stroke="#121013" stroke-width="2"/>' +
        // Cuerpo
        '<polygon points="60,44 84,66 76,96 44,96 36,66" fill="url(#d1Body)" stroke="#fff5f5" stroke-width="2"/>' +
        '<polygon points="60,56 71,72 60,90 49,72" fill="#fde047" opacity="0.85"/>' +
        // Cabeza + cuernos
        '<polygon points="42,32 34,14 50,24" fill="#facc15"/>' +
        '<polygon points="78,32 86,14 70,24" fill="#facc15"/>' +
        '<polygon points="60,22 84,36 78,56 42,56 36,36" fill="url(#d1Body)" stroke="#fff5f5" stroke-width="2"/>' +
        // Ojos
        '<circle cx="50" cy="40" r="4.5" fill="#121013"/><circle cx="48.8" cy="38.5" r="1.6" fill="#fff"/>' +
        '<circle cx="70" cy="40" r="4.5" fill="#121013"/><circle cx="68.8" cy="38.5" r="1.6" fill="#fff"/>' +
      '</svg>';
    }

    if (s === 2) {
      // Dragón de Espejos (alas cristalinas cian + oro)
      return '<svg class="dragon-svg-anim" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="d2Wing" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#38bdf8"/>' +
            '<stop offset="100%" stop-color="#a78bfa"/>' +
          '</linearGradient>' +
          '<linearGradient id="d2Body" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#f97316"/>' +
            '<stop offset="100%" stop-color="#be123c"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<ellipse cx="60" cy="107" rx="34" ry="7" fill="rgba(0,0,0,0.45)"/>' +
        // Alas grandes prismáticas
        '<polygon points="40,60 6,28 10,64 26,78" fill="url(#d2Wing)" stroke="#e0f2fe" stroke-width="2"/>' +
        '<polygon points="80,60 114,28 110,64 94,78" fill="url(#d2Wing)" stroke="#e0f2fe" stroke-width="2"/>' +
        // Cuerpo y pecho cristalino
        '<polygon points="60,42 84,64 78,98 42,98 36,64" fill="url(#d2Body)" stroke="#fff5f5" stroke-width="2"/>' +
        '<polygon points="60,52 72,72 60,92 48,72" fill="#38bdf8" stroke="#fff" stroke-width="1.5"/>' +
        // Corona de cuernos
        '<polygon points="42,28 28,8 50,20" fill="#facc15"/>' +
        '<polygon points="78,28 92,8 70,20" fill="#facc15"/>' +
        '<polygon points="60,16 84,32 78,52 42,52 36,32" fill="url(#d2Body)" stroke="#facc15" stroke-width="2"/>' +
        // Ojos brillantes
        '<polygon points="44,37 54,35 52,43 45,42" fill="#facc15"/>' +
        '<polygon points="76,37 66,35 68,43 75,42" fill="#facc15"/>' +
      '</svg>';
    }

    // Fase 3: Dragón Aniquilador (majestuoso dorado + aura estelar)
    return '<svg class="dragon-svg-anim" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
        '<linearGradient id="d3Aura" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#facc15"/>' +
          '<stop offset="50%" stop-color="#f97316"/>' +
          '<stop offset="100%" stop-color="#e11d48"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<circle cx="60" cy="60" r="50" fill="none" stroke="rgba(250,204,21,0.3)" stroke-width="2" stroke-dasharray="6 4"/>' +
      // Alas majestuosas
      '<polygon points="42,58 4,18 8,58 24,84" fill="url(#d3Aura)" stroke="#fef08a" stroke-width="2"/>' +
      '<polygon points="78,58 116,18 112,58 96,84" fill="url(#d3Aura)" stroke="#fef08a" stroke-width="2"/>' +
      // Cuerpo imperial
      '<polygon points="60,38 86,62 78,100 42,100 34,62" fill="#1b161c" stroke="#facc15" stroke-width="2.5"/>' +
      '<polygon points="60,48 73,70 60,94 47,70" fill="url(#d3Aura)"/>' +
      // Cabeza coronada
      '<polygon points="60,6 66,20 54,20" fill="#38bdf8"/>' +
      '<polygon points="40,28 24,6 50,18" fill="#facc15"/>' +
      '<polygon points="80,28 96,6 70,18" fill="#facc15"/>' +
      '<polygon points="60,16 84,32 76,52 44,52 36,32" fill="#251d27" stroke="#facc15" stroke-width="2.5"/>' +
      '<polygon points="44,36 55,34 52,43 45,42" fill="#38bdf8"/>' +
      '<polygon points="76,36 65,34 68,43 75,42" fill="#38bdf8"/>' +
    '</svg>';
  }

  function getStageMeta(stageIndex) {
    return STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIndex || 0))];
  }

  DF.Dragon = {
    STAGES: STAGES,
    getSvg: getSvg,
    getStageMeta: getStageMeta
  };
})(window.DragonFrac);
