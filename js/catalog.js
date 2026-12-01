// js/catalog.js — Catálogo declarativo de Mundos, Niveles y Puzles (1º ESO)
window.DragonFrac = window.DragonFrac || {};

(function (DF) {
  DF.WORLDS = [
    {
      id: 'w1',
      title: '1. Taller de Cortes',
      subtitle: 'Concepto, impropias y mixtos',
      icon: '✂️',
      engine: 'cuts',
      evolutionStage: 1,
      levels: [
        {
          id: 'w1-1',
          title: 'Forja de Porciones',
          badge: 'Visual',
          description: 'Corta la pieza en partes iguales e ilumina la fracción objetivo.',
          mode: 'build',
          puzzles: [
            { shape: 'bar', targetNum: 1, targetDen: 2, startDen: 1, optimalMoves: 2, hint: 'Divide la barra en 2 partes e ilumina 1.' },
            { shape: 'pie', targetNum: 3, targetDen: 4, startDen: 2, optimalMoves: 5, hint: 'Ajusta a 4 cortes y toca 3 porciones.' },
            { shape: 'bar', targetNum: 2, targetDen: 5, startDen: 2, optimalMoves: 5, hint: 'Sube los cortes a 5 e ilumina 2 segmentos.' },
            { shape: 'pie', targetNum: 5, targetDen: 6, startDen: 3, optimalMoves: 8, hint: 'Corta el círculo en 6 y pinta 5 porciones.' }
          ]
        },
        {
          id: 'w1-2',
          title: 'Lectura del Cristal',
          badge: 'a / b',
          description: 'Observa la figura iluminada y construye su fracción.',
          mode: 'read',
          puzzles: [
            { shape: 'bar', num: 2, den: 3, choices: [1, 2, 3, 4, 5], optimalMoves: 2, hint: 'Arriba: partes pintadas. Abajo: partes totales.' },
            { shape: 'pie', num: 3, den: 5, choices: [2, 3, 4, 5, 6], optimalMoves: 2, hint: 'Cuenta las porciones naranjas y el total de cortes.' },
            { shape: 'bar', num: 5, den: 8, choices: [3, 4, 5, 6, 8], optimalMoves: 2, hint: 'Hay 5 iluminadas de un total de 8 partes.' },
            { shape: 'pie', num: 4, den: 7, choices: [3, 4, 5, 7, 8], optimalMoves: 2, hint: 'Numerador = 4, Denominador = 7.' }
          ]
        },
        {
          id: 'w1-3',
          title: 'Más allá de la Unidad',
          badge: 'Impropias',
          description: 'Añade unidades completas para representar fracciones mayores que 1.',
          mode: 'improper',
          puzzles: [
            { shape: 'bar', targetNum: 3, targetDen: 2, startDen: 2, optimalMoves: 4, hint: 'Añade +1 unidad para tener 4 mitades e ilumina 3.' },
            { shape: 'pie', targetNum: 5, targetDen: 4, startDen: 4, optimalMoves: 6, hint: 'Con 2 círculos en cuartos puedes pintar 5 porciones.' },
            { shape: 'bar', targetNum: 7, targetDen: 3, startDen: 3, optimalMoves: 9, hint: 'Necesitas 3 barras (2 enteras + 1/3).' },
            { shape: 'pie', targetNum: 8, targetDen: 5, startDen: 5, optimalMoves: 9, hint: 'Dos círculos en quintos: 1 entero (5/5) y 3/5 más.' }
          ]
        },
        {
          id: 'w1-4',
          title: 'Alquimia Mixta',
          badge: 'E + r/b',
          description: 'Transforma fracciones impropias en número mixto fusionando enteros.',
          mode: 'mixed',
          puzzles: [
            { num: 5, den: 2, choices: [1, 2, 3, 4, 5], optimalMoves: 3, hint: '5/2 son 2 barras enteras y sobra 1/2.' },
            { num: 7, den: 3, choices: [1, 2, 3, 4, 7], optimalMoves: 3, hint: 'Con 7 tercios llenas 2 unidades (6/3) y queda 1/3.' },
            { num: 11, den: 4, choices: [1, 2, 3, 4, 5], optimalMoves: 3, hint: '11 entre 4 cabe a 2 enteros y resto 3 → 2 y 3/4.' },
            { num: 13, den: 5, choices: [1, 2, 3, 4, 5], optimalMoves: 3, hint: '10/5 son 2 enteros y sobran 3/5.' }
          ]
        }
      ]
    },
    {
      id: 'w2',
      title: '2. Espejos Equivalentes',
      subtitle: 'Amplificación y equivalencia',
      icon: '🪞',
      engine: 'equiv',
      evolutionStage: 2,
      levels: [
        {
          id: 'w2-1',
          title: 'El Espejo de Cortes',
          badge: '×2 · ×3',
          description: 'Aplica cortes multiplicadores para reflejar la fracción en el denominador pedido.',
          mode: 'mirrorCut',
          puzzles: [
            { baseNum: 1, baseDen: 2, targetDen: 4, tools: [2, 3], optimalMoves: 1, hint: 'Pulsa ×2 para convertir medios en cuartos.' },
            { baseNum: 2, baseDen: 3, targetDen: 6, tools: [2, 3, 4], optimalMoves: 1, hint: '3 × 2 = 6: aplica el corte ×2.' },
            { baseNum: 1, baseDen: 3, targetDen: 9, tools: [2, 3, 4], optimalMoves: 1, hint: 'Necesitas triplicar los cortes (×3).' },
            { baseNum: 3, baseDen: 4, targetDen: 12, tools: [2, 3, 4, 5], optimalMoves: 1, hint: '4 × 3 = 12: multiplica arriba y abajo por 3.' },
            { baseNum: 1, baseDen: 2, targetDen: 12, tools: [2, 3], optimalMoves: 2, hint: 'Puedes encadenar cortes: ×2 y luego ×3 (o al revés).' }
          ]
        },
        {
          id: 'w2-2',
          title: 'Empareja el Reflejo',
          badge: 'Parejas',
          description: 'Arrastra o toca dos cristales con el mismo valor para fusionarlos.',
          mode: 'pairs',
          puzzles: [
            {
              pairs: [
                [{ n: 1, d: 2, visual: true }, { n: 2, d: 4, visual: false }],
                [{ n: 1, d: 3, visual: true }, { n: 2, d: 6, visual: false }]
              ],
              optimalMoves: 2,
              hint: 'Compara qué fracción representa la misma porción de barra.'
            },
            {
              pairs: [
                [{ n: 2, d: 3, visual: true }, { n: 4, d: 6, visual: false }],
                [{ n: 3, d: 4, visual: true }, { n: 6, d: 8, visual: false }],
                [{ n: 1, d: 5, visual: true }, { n: 2, d: 10, visual: false }]
              ],
              optimalMoves: 3,
              hint: 'Multiplica numerador y denominador por 2 para hallar su pareja.'
            },
            {
              pairs: [
                [{ n: 2, d: 5, visual: false }, { n: 6, d: 15, visual: false }],
                [{ n: 3, d: 5, visual: false }, { n: 9, d: 15, visual: false }],
                [{ n: 1, d: 4, visual: false }, { n: 3, d: 12, visual: false }]
              ],
              optimalMoves: 3,
              hint: 'Busca qué pareja se obtiene multiplicando por 3.'
            }
          ]
        },
        {
          id: 'w2-3',
          title: 'El Espejo Roto',
          badge: 'a/b = ?/d',
          description: 'Elige el multiplicador exacto para completar el término que falta.',
          mode: 'brokenMirror',
          puzzles: [
            { n1: 1, d1: 2, n2: null, d2: 8, tools: [2, 3, 4, 5], optimalMoves: 1, hint: 'De 2 a 8 se multiplica por 4 → 1 × 4 = 4.' },
            { n1: 2, d1: 3, n2: null, d2: 15, tools: [2, 3, 4, 5], optimalMoves: 1, hint: '3 × 5 = 15, así que amplifica por ×5.' },
            { n1: 3, d1: 5, n2: 12, d2: null, tools: [2, 3, 4, 5], optimalMoves: 1, hint: 'De 3 a 12 es ×4 → 5 × 4 = 20.' },
            { n1: 4, d1: 7, n2: null, d2: 21, tools: [2, 3, 4, 5], optimalMoves: 1, hint: '7 × 3 = 21 → aplica ×3.' }
          ]
        },
        {
          id: 'w2-4',
          title: 'Maestro del Reflejo',
          badge: 'Simbólico',
          description: 'Completa la fracción equivalente eligiendo el número exacto.',
          mode: 'symbolic',
          puzzles: [
            { n1: 3, d1: 4, n2: null, d2: 16, answer: 12, choices: [8, 9, 12, 15], optimalMoves: 1, hint: '4 × 4 = 16, luego 3 × 4 = 12.' },
            { n1: 5, d1: 6, n2: 15, d2: null, answer: 18, choices: [12, 16, 18, 24], optimalMoves: 1, hint: '5 × 3 = 15, luego 6 × 3 = 18.' },
            { n1: 12, d1: 18, n2: 2, d2: null, answer: 3, choices: [2, 3, 4, 6], optimalMoves: 1, hint: 'Al revés: 12 ÷ 6 = 2, así que 18 ÷ 6 = 3.' },
            { n1: 15, d1: 25, n2: null, d2: 5, answer: 3, choices: [2, 3, 4, 5], optimalMoves: 1, hint: '25 ÷ 5 = 5, así que 15 ÷ 5 = 3.' }
          ]
        }
      ]
    },
    {
      id: 'w3',
      title: '3. El Aniquilador',
      subtitle: 'Simplificación e irreducible',
      icon: '⚡',
      engine: 'annihilator',
      evolutionStage: 3,
      levels: [
        {
          id: 'w3-1',
          title: 'Caza de Gemelos',
          badge: 'a·b / a·c',
          description: 'Arrastra una gema de arriba sobre su gemela de abajo para aniquilarlas.',
          mode: 'factorsReady',
          puzzles: [
            { numFactors: [2, 3], denFactors: [2, 5], optimalMoves: 1, hint: 'Arrastra el 2 de arriba sobre el 2 de abajo.' },
            { numFactors: [3, 5], denFactors: [3, 7], optimalMoves: 1, hint: 'Los gemelos son 3 arriba y 3 abajo.' },
            { numFactors: [2, 3, 5], denFactors: [2, 5, 7], optimalMoves: 2, hint: 'Aniquila la pareja de 2 y luego la pareja de 5.' },
            { numFactors: [2, 2, 3], denFactors: [2, 3, 5], optimalMoves: 2, hint: 'Cancela un 2 con un 2, y el 3 con el 3.' }
          ]
        },
        {
          id: 'w3-2',
          title: 'Rompe el Número',
          badge: 'Desdoblar',
          description: 'Toca un número compuesto para partirlo en gemas y aniquila los gemelos.',
          mode: 'splitAndKill',
          puzzles: [
            { num: 6, den: 8, optimalMoves: 3, hint: 'Parte 6 en 2·3, parte 8 en 2·4 y aniquila el 2.' },
            { num: 9, den: 15, optimalMoves: 3, hint: 'Desdobla ambos con el divisor 3 y cancela el 3.' },
            { num: 10, den: 14, optimalMoves: 3, hint: 'Ambos son pares: pártelos entre 2 y aniquila el 2.' },
            { num: 15, den: 25, optimalMoves: 3, hint: 'Ambos acaban en 5: usa el divisor 5 en los dos.' }
          ]
        },
        {
          id: 'w3-3',
          title: 'Aniquilación en Cadena',
          badge: 'Cadena',
          description: 'Simplifica fracciones mayores rompiendo y cancelando varios factores.',
          mode: 'splitAndKill',
          puzzles: [
            { num: 12, den: 18, optimalMoves: 6, hint: 'Puedes dividir por 2 y luego por 3 (quedarán 2/3).' },
            { num: 20, den: 30, optimalMoves: 6, hint: 'Saca factor 2 y factor 5 arriba y abajo.' },
            { num: 18, den: 24, optimalMoves: 6, hint: 'Comparten un 2 y un 3 → irreducible 3/4.' },
            { num: 24, den: 36, optimalMoves: 8, hint: 'Aniquila dos doses y un tres hasta llegar a 2/3.' }
          ]
        },
        {
          id: 'w3-4',
          title: 'Prueba del Dragón',
          badge: 'Irreducible',
          description: 'Simplifica si comparten factores, o pulsa Irreducible si ya no se puede.',
          mode: 'dragonTest',
          puzzles: [
            { num: 7, den: 12, optimalMoves: 0, hint: '7 es primo y no divide a 12: ¡ya es irreducible!' },
            { num: 14, den: 21, optimalMoves: 3, hint: 'Ambos están en la tabla del 7.' },
            { num: 9, den: 14, optimalMoves: 0, hint: '9 = 3·3 y 14 = 2·7. No hay gemelos comunes.' },
            { num: 28, den: 42, optimalMoves: 6, hint: 'Comparten los factores 2 y 7 → queda 2/3.' },
            { num: 11, den: 15, optimalMoves: 0, hint: '11 es primo y no divide a 15.' }
          ]
        }
      ]
    },
    { id: 'w4', title: '4. La Balanza del Orden', subtitle: 'Comparación y m.c.m.', icon: '⚖️', comingSoon: true, levels: [] },
    { id: 'w5', title: '5. Fusión de Piezas', subtitle: 'Suma y resta de fracciones', icon: '🔥', comingSoon: true, levels: [] },
    { id: 'w6', title: '6. Escala y Giro', subtitle: 'Multiplicación y división', icon: '🌀', comingSoon: true, levels: [] },
    { id: 'w7', title: '7. Operaciones Combinadas', subtitle: 'Jerarquía y reto rápido', icon: '👑', comingSoon: true, levels: [] }
  ];

  // Índice plano de utilidades
  var byLevelId = {};
  var worldByLevelId = {};
  var orderedLevels = [];

  DF.WORLDS.forEach(function (w) {
    (w.levels || []).forEach(function (lvl, idx) {
      lvl._worldId = w.id;
      lvl._engine = w.engine;
      lvl._indexInWorld = idx;
      lvl._globalIndex = orderedLevels.length;
      byLevelId[lvl.id] = lvl;
      worldByLevelId[lvl.id] = w;
      orderedLevels.push(lvl);
    });
  });

  DF.Catalog = {
    getWorld: function (id) {
      return DF.WORLDS.find(function (w) { return w.id === id; }) || null;
    },
    getLevel: function (id) { return byLevelId[id] || null; },
    getWorldForLevel: function (id) { return worldByLevelId[id] || null; },
    getNextLevel: function (id) {
      var lvl = byLevelId[id];
      if (!lvl) return null;
      return orderedLevels[lvl._globalIndex + 1] || null;
    },
    getFirstLevelId: function () {
      return orderedLevels[0] ? orderedLevels[0].id : null;
    },
    getAllLevels: function () { return orderedLevels.slice(); },
    getMaxStars: function () { return orderedLevels.length * 3; }
  };
})(window.DragonFrac);
