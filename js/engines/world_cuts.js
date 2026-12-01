// js/engines/world_cuts.js — Mundo 1: El Taller de Cortes (Concepto, impropias y mixtos)
window.DragonFrac = window.DragonFrac || {};
window.DragonFrac.Engines = window.DragonFrac.Engines || {};

(function (DF) {
  function fracHTML(n, d, size) {
    return '<span class="frac-display ' + (size || 'md') + '">' +
      '<span>' + n + '</span>' +
      '<span class="frac-bar-line"></span>' +
      '<span>' + d + '</span>' +
    '</span>';
  }

  function renderPieSvg(den, filledFlags, interactive, unitIdx) {
    var cx = 100, cy = 100, r = 86;
    var defs = '<defs>' +
      '<linearGradient id="sliceGradWarm" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#fb923c"/><stop offset="100%" stop-color="#e11d48"/>' +
      '</linearGradient>' +
      '<linearGradient id="sliceGradGold" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#f59e0b"/>' +
      '</linearGradient>' +
    '</defs>';

    var paths = '';
    if (den === 1) {
      var cls = 'pie-slice' + (filledFlags[0] ? ' filled' : '');
      paths = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="' + cls + '"' +
        (interactive ? ' data-unit="' + unitIdx + '" data-slice="0"' : '') + '/>';
    } else {
      for (var i = 0; i < den; i++) {
        var a0 = -Math.PI / 2 + (i * 2 * Math.PI) / den;
        var a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / den;
        var x0 = cx + r * Math.cos(a0);
        var y0 = cy + r * Math.sin(a0);
        var x1 = cx + r * Math.cos(a1);
        var y1 = cy + r * Math.sin(a1);
        var largeArc = (a1 - a0) > Math.PI ? 1 : 0;
        var dStr = 'M ' + cx + ' ' + cy + ' L ' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
          ' A ' + r + ' ' + r + ' 0 ' + largeArc + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' Z';
        var sCls = 'pie-slice' + (filledFlags[i] ? ' filled' : '');
        paths += '<path d="' + dStr + '" class="' + sCls + '"' +
          (interactive ? ' data-unit="' + unitIdx + '" data-slice="' + i + '"' : '') + '/>';
      }
    }

    return '<svg class="pie-svg" viewBox="0 0 200 200">' + defs +
      '<circle cx="100" cy="100" r="89" fill="none" stroke="#5e415a" stroke-width="3"/>' +
      paths +
    '</svg>';
  }

  function renderBarHtml(den, filledFlags, interactive, unitIdx, goldMode) {
    var segs = '';
    for (var i = 0; i < den; i++) {
      var cls = 'bar-slice' + (filledFlags[i] ? ' filled' : '') + (goldMode ? ' gold-mode' : '');
      segs += '<div class="' + cls + '"' +
        (interactive ? ' data-unit="' + unitIdx + '" data-slice="' + i + '"' : '') + '></div>';
    }
    var isFull = filledFlags.length === den && filledFlags.every(Boolean);
    return '<div class="unit-bar-wrap"><div class="unit-bar' + (isFull && goldMode ? ' is-whole-fused' : '') + '">' + segs + '</div></div>';
  }

  DF.Engines.cuts = {
    mount: function (stageEl, levelDef, puzzle, api) {
      var mode = levelDef.mode;

      /* ================= MODOS BUILD & IMPROPER ================= */
      if (mode === 'build' || mode === 'improper') {
        var den = puzzle.startDen || 2;
        var units = 1;
        var filled = [new Array(den).fill(false)];

        function countFilled() {
          var c = 0;
          filled.forEach(function (arr) { arr.forEach(function (v) { if (v) c++; }); });
          return c;
        }

        function setDen(newDen) {
          if (newDen < 1 || newDen > 10 || newDen === den) return;
          den = newDen;
          filled = [];
          for (var u = 0; u < units; u++) filled.push(new Array(den).fill(false));
          api.addMove();
          DF.Sound.playCut();
          render();
        }

        function addUnit(delta) {
          var next = units + delta;
          if (next < 1 || next > 4) return;
          units = next;
          while (filled.length < units) filled.push(new Array(den).fill(false));
          while (filled.length > units) filled.pop();
          api.addMove();
          DF.Sound.playPop(1.1);
          render();
        }

        function render() {
          var curNum = countFilled();
          var shapesHtml = '';
          for (var u = 0; u < units; u++) {
            if (puzzle.shape === 'pie') {
              shapesHtml += renderPieSvg(den, filled[u], true, u);
            } else {
              shapesHtml += renderBarHtml(den, filled[u], true, u, false);
            }
          }

          var unitCtrlHtml = mode === 'improper'
            ? '<div class="ctrl-group">' +
                '<span class="ctrl-label">Unidades</span>' +
                '<button class="tactile-btn" id="unitMinusBtn" ' + (units <= 1 ? 'disabled' : '') + '>−</button>' +
                '<span class="ctrl-value">' + units + '</span>' +
                '<button class="tactile-btn" id="unitPlusBtn" ' + (units >= 4 ? 'disabled' : '') + '>+</button>' +
              '</div>'
            : '';

          stageEl.innerHTML =
            '<div class="puzzle-board">' +
              '<div class="cuts-header-row">' +
                '<div class="target-crystal-box">' +
                  '<span class="target-label">Objetivo</span>' +
                  fracHTML(puzzle.targetNum, puzzle.targetDen, 'lg') +
                '</div>' +
                '<div class="live-readout-box">' +
                  '<span class="ctrl-label">Tienes</span>' +
                  fracHTML(curNum, den, 'md') +
                '</div>' +
              '</div>' +
              '<div class="shapes-arena" id="shapesArena">' + shapesHtml + '</div>' +
              '<div class="tactile-controls">' +
                '<div class="ctrl-group">' +
                  '<span class="ctrl-label">Cortes</span>' +
                  '<button class="tactile-btn" id="denMinusBtn" ' + (den <= 1 ? 'disabled' : '') + '>−</button>' +
                  '<span class="ctrl-value">' + den + '</span>' +
                  '<button class="tactile-btn" id="denPlusBtn" ' + (den >= 10 ? 'disabled' : '') + '>+</button>' +
                '</div>' +
                unitCtrlHtml +
                '<button class="tactile-btn primary" id="checkBuildBtn">✓ Comprobar</button>' +
              '</div>' +
            '</div>';

          stageEl.querySelector('#denMinusBtn').addEventListener('click', function () { setDen(den - 1); });
          stageEl.querySelector('#denPlusBtn').addEventListener('click', function () { setDen(den + 1); });

          if (mode === 'improper') {
            stageEl.querySelector('#unitMinusBtn').addEventListener('click', function () { addUnit(-1); });
            stageEl.querySelector('#unitPlusBtn').addEventListener('click', function () { addUnit(1); });
          }

          var arena = stageEl.querySelector('#shapesArena');
          arena.addEventListener('pointerdown', function (e) {
            var target = e.target.closest('[data-slice]');
            if (!target) return;
            var uIdx = parseInt(target.getAttribute('data-unit'), 10);
            var sIdx = parseInt(target.getAttribute('data-slice'), 10);
            filled[uIdx][sIdx] = !filled[uIdx][sIdx];
            api.addMove();
            DF.Sound.playPop(filled[uIdx][sIdx] ? 1.15 : 0.82);
            DF.FX.burst(e.clientX, e.clientY, ['#facc15', '#fb923c'], 8);
            render();
          });

          stageEl.querySelector('#checkBuildBtn').addEventListener('click', function (e) {
            var n = countFilled();
            if (n === puzzle.targetNum && den === puzzle.targetDen) {
              api.completePuzzle(e.currentTarget);
            } else {
              var board = stageEl.querySelector('.puzzle-board');
              if (board) { board.classList.remove('shake'); void board.offsetWidth; board.classList.add('shake'); }
              var msg = den !== puzzle.targetDen
                ? 'Ajusta los cortes a ' + puzzle.targetDen + ' partes por unidad.'
                : 'Tienes ' + n + '/' + den + ', necesitas ' + puzzle.targetNum + '/' + puzzle.targetDen + '.';
              api.addMistake(msg);
            }
          });
        }

        render();
        return null;
      }

      /* ================= MODO READ (Lectura visual -> simbólico) ================= */
      if (mode === 'read') {
        var numVal = null;
        var denVal = null;
        var activeSlot = 'num';
        var flags = [];
        for (var i = 0; i < puzzle.den; i++) flags.push(i < puzzle.num);

        function renderRead() {
          var shapeHtml = puzzle.shape === 'pie'
            ? renderPieSvg(puzzle.den, flags, false, 0)
            : renderBarHtml(puzzle.den, flags, false, 0, false);

          var chipsHtml = puzzle.choices.map(function (c) {
            return '<button class="num-chip" data-chip="' + c + '">' + c + '</button>';
          }).join('');

          stageEl.innerHTML =
            '<div class="puzzle-board">' +
              '<p class="puzzle-prompt">¿Qué fracción representa la parte iluminada?</p>' +
              '<div class="shapes-arena">' + shapeHtml + '</div>' +
              '<div class="frac-display md">' +
                '<button class="frac-slot ' + (activeSlot === 'num' ? 'active-slot' : '') + (numVal !== null ? ' filled-slot' : '') + '" id="slotNum">' + (numVal !== null ? numVal : '?') + '</button>' +
                '<span class="frac-bar-line" style="width:72px"></span>' +
                '<button class="frac-slot ' + (activeSlot === 'den' ? 'active-slot' : '') + (denVal !== null ? ' filled-slot' : '') + '" id="slotDen">' + (denVal !== null ? denVal : '?') + '</button>' +
              '</div>' +
              '<div class="number-chips-bank">' + chipsHtml + '</div>' +
            '</div>';

          stageEl.querySelector('#slotNum').addEventListener('click', function () { activeSlot = 'num'; renderRead(); });
          stageEl.querySelector('#slotDen').addEventListener('click', function () { activeSlot = 'den'; renderRead(); });

          stageEl.querySelectorAll('[data-chip]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var v = parseInt(btn.getAttribute('data-chip'), 10);
              api.addMove();
              DF.Sound.playPop(1.05);
              if (activeSlot === 'num') {
                numVal = v;
                activeSlot = 'den';
              } else {
                denVal = v;
              }

              if (numVal !== null && denVal !== null) {
                renderRead();
                if (numVal === puzzle.num && denVal === puzzle.den) {
                  api.completePuzzle(stageEl.querySelector('#slotNum'));
                } else {
                  var board = stageEl.querySelector('.puzzle-board');
                  if (board) { board.classList.remove('shake'); void board.offsetWidth; board.classList.add('shake'); }
                  api.addMistake('Revisa: arriba van las partes pintadas y abajo el total de partes.');
                  numVal = null;
                  denVal = null;
                  activeSlot = 'num';
                  window.setTimeout(renderRead, 420);
                }
              } else {
                renderRead();
              }
            });
          });
        }

        renderRead();
        return null;
      }

      /* ================= MODO MIXED (Alquimia Mixta) ================= */
      if (mode === 'mixed') {
        var wholeAns = Math.floor(puzzle.num / puzzle.den);
        var remAns = puzzle.num % puzzle.den;
        var fused = false;
        var slots = { whole: null, num: null, den: null };
        var active = 'whole';

        function renderMixed() {
          var visualHtml = '';
          var totalUnits = Math.ceil(puzzle.num / puzzle.den);
          var left = puzzle.num;
          for (var u = 0; u < totalUnits; u++) {
            var count = Math.min(puzzle.den, left);
            left -= count;
            var fl = [];
            for (var k = 0; k < puzzle.den; k++) fl.push(k < count);
            if (fused && count === puzzle.den) {
              visualHtml += '<div class="unit-bar-wrap" style="width:120px">' +
                '<div class="unit-bar is-whole-fused" style="justify-content:center;align-items:center;background:linear-gradient(135deg,#fde047,#f59e0b);color:#121013;font-size:1.8rem;font-weight:900;">1</div>' +
              '</div>';
            } else {
              visualHtml += renderBarHtml(puzzle.den, fl, false, u, fused);
            }
          }

          var chipsHtml = puzzle.choices.map(function (c) {
            return '<button class="num-chip" data-chip="' + c + '">' + c + '</button>';
          }).join('');

          stageEl.innerHTML =
            '<div class="puzzle-board">' +
              '<div class="cuts-header-row">' +
                '<div class="target-crystal-box">' +
                  '<span class="target-label">Impropia</span>' +
                  fracHTML(puzzle.num, puzzle.den, 'lg') +
                '</div>' +
                '<button class="tactile-btn gold" id="fuseBtn">' + (fused ? '✨ Unidades fusionadas' : '⚡ Fusionar unidades enteras') + '</button>' +
              '</div>' +
              '<div class="shapes-arena">' + visualHtml + '</div>' +
              '<div class="slot-builder">' +
                '<button class="frac-slot ' + (active === 'whole' ? 'active-slot' : '') + (slots.whole !== null ? ' filled-slot' : '') + '" id="mWhole" style="height:72px;width:68px;font-size:2rem">' + (slots.whole !== null ? slots.whole : '?') + '</button>' +
                '<div class="frac-display md">' +
                  '<button class="frac-slot ' + (active === 'num' ? 'active-slot' : '') + (slots.num !== null ? ' filled-slot' : '') + '" id="mNum">' + (slots.num !== null ? slots.num : '?') + '</button>' +
                  '<span class="frac-bar-line" style="width:68px"></span>' +
                  '<button class="frac-slot ' + (active === 'den' ? 'active-slot' : '') + (slots.den !== null ? ' filled-slot' : '') + '" id="mDen">' + (slots.den !== null ? slots.den : '?') + '</button>' +
                '</div>' +
              '</div>' +
              '<div class="number-chips-bank">' + chipsHtml + '</div>' +
            '</div>';

          stageEl.querySelector('#fuseBtn').addEventListener('click', function (e) {
            fused = !fused;
            DF.Sound.playAnnihilate();
            DF.FX.burstElement(e.currentTarget, ['#facc15', '#fb923c', '#ffffff'], 16);
            renderMixed();
          });

          stageEl.querySelector('#mWhole').addEventListener('click', function () { active = 'whole'; renderMixed(); });
          stageEl.querySelector('#mNum').addEventListener('click', function () { active = 'num'; renderMixed(); });
          stageEl.querySelector('#mDen').addEventListener('click', function () { active = 'den'; renderMixed(); });

          stageEl.querySelectorAll('[data-chip]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var v = parseInt(btn.getAttribute('data-chip'), 10);
              api.addMove();
              DF.Sound.playPop(1.1);
              slots[active] = v;
              if (active === 'whole') active = 'num';
              else if (active === 'num') active = 'den';

              if (slots.whole !== null && slots.num !== null && slots.den !== null) {
                renderMixed();
                if (slots.whole === wholeAns && slots.num === remAns && slots.den === puzzle.den) {
                  api.completePuzzle(stageEl.querySelector('#mWhole'));
                } else {
                  var board = stageEl.querySelector('.puzzle-board');
                  if (board) { board.classList.remove('shake'); void board.offsetWidth; board.classList.add('shake'); }
                  api.addMistake('Pulsa "Fusionar unidades enteras" para ver cuántos enteros completos hay.');
                  slots = { whole: null, num: null, den: null };
                  active = 'whole';
                  window.setTimeout(renderMixed, 450);
                }
              } else {
                renderMixed();
              }
            });
          });
        }

        renderMixed();
        return null;
      }

      return null;
    }
  };
})(window.DragonFrac);
