// js/engines/world_equiv.js — Mundo 2: Espejos Equivalentes (Amplificación y equivalencia)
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

  function mirrorBarHtml(n, d, colorCls) {
    var segs = '';
    for (var i = 0; i < d; i++) {
      segs += '<div class="mirror-bar-seg' + (i < n ? ' ' + colorCls : '') + '"></div>';
    }
    return '<div class="mirror-bar">' + segs + '</div>';
  }

  function miniBarHtml(n, d) {
    var segs = '';
    for (var i = 0; i < d; i++) {
      segs += '<div class="mini-bar-seg' + (i < n ? ' lit' : '') + '"></div>';
    }
    return '<div class="mini-bar-visual">' + segs + '</div>';
  }

  DF.Engines.equiv = {
    mount: function (stageEl, levelDef, puzzle, api) {
      var mode = levelDef.mode;

      /* ================= 2.1 EL ESPEJO DE CORTES ================= */
      if (mode === 'mirrorCut') {
        var curN = puzzle.baseNum;
        var curD = puzzle.baseDen;

        function renderMirror() {
          var toolsHtml = puzzle.tools.map(function (k) {
            return '<button class="tactile-btn gold" data-mul="' + k + '">✂️ ×' + k + '</button>';
          }).join('');

          stageEl.innerHTML =
            '<div class="puzzle-board">' +
              '<p class="puzzle-prompt">Amplifica la barra inferior hasta reflejar denominador <strong>' + puzzle.targetDen + '</strong></p>' +
              '<div class="mirror-stack">' +
                '<div class="mirror-row target-row">' +
                  fracHTML(puzzle.baseNum, puzzle.baseDen, 'md') +
                  mirrorBarHtml(puzzle.baseNum, puzzle.baseDen, 'lit-gold') +
                '</div>' +
                '<div class="mirror-row" id="workMirrorRow">' +
                  fracHTML(curN, curD, 'md') +
                  mirrorBarHtml(curN, curD, 'lit-cyan') +
                '</div>' +
              '</div>' +
              '<div class="tactile-controls">' + toolsHtml + '</div>' +
            '</div>';

          stageEl.querySelectorAll('[data-mul]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var k = parseInt(btn.getAttribute('data-mul'), 10);
              var nextD = curD * k;
              api.addMove();

              if (nextD > puzzle.targetDen) {
                var row = stageEl.querySelector('#workMirrorRow');
                if (row) { row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); }
                api.addMistake(curD + ' × ' + k + ' = ' + nextD + ', se pasa de ' + puzzle.targetDen + '.');
                return;
              }

              curN *= k;
              curD = nextD;
              DF.Sound.playCut();
              renderMirror();
              var workRow = stageEl.querySelector('#workMirrorRow');
              DF.FX.burstElement(workRow, ['#38bdf8', '#facc15', '#ffffff'], 16);

              if (curD === puzzle.targetDen) {
                api.completePuzzle(workRow);
              } else {
                api.setFeedback('¡Bien! Ahora tienes ' + curN + '/' + curD + '. Aplica otro corte para llegar a ' + puzzle.targetDen + '.', 'ok');
              }
            });
          });
        }

        renderMirror();
        return null;
      }

      /* ================= 2.2 EMPAREJA EL REFLEJO (DRAG + TAP) ================= */
      if (mode === 'pairs') {
        var tiles = [];
        var idSeq = 0;
        puzzle.pairs.forEach(function (pair) {
          pair.forEach(function (item) {
            tiles.push({ id: 't' + (idSeq++), n: item.n, d: item.d, visual: item.visual, matched: false });
          });
        });
        // Barajar determinísticamente para buena presentación
        tiles.sort(function (a, b) {
          return ((a.n * 7 + a.d * 13) % 11) - ((b.n * 7 + b.d * 13) % 11);
        });

        var selectedId = null;
        var dragGhost = null;
        var draggingTileId = null;

        function cleanupDrag() {
          if (dragGhost && dragGhost.parentNode) dragGhost.parentNode.removeChild(dragGhost);
          dragGhost = null;
          draggingTileId = null;
        }

        function tryMatch(idA, idB, anchorEl) {
          if (!idA || !idB || idA === idB) return;
          var a = tiles.find(function (t) { return t.id === idA; });
          var b = tiles.find(function (t) { return t.id === idB; });
          if (!a || !b || a.matched || b.matched) return;

          api.addMove();
          if (a.n * b.d === b.n * a.d) {
            a.matched = true;
            b.matched = true;
            selectedId = null;
            DF.Sound.playAnnihilate();
            DF.FX.burstElement(anchorEl, ['#facc15', '#38bdf8', '#ffffff'], 20);
            api.setFeedback('¡Pareja equivalente! ' + a.n + '/' + a.d + ' = ' + b.n + '/' + b.d, 'ok');
            renderPairs();

            if (tiles.every(function (t) { return t.matched; })) {
              api.completePuzzle(stageEl.querySelector('.puzzle-board'));
            }
          } else {
            selectedId = null;
            var board = stageEl.querySelector('.puzzle-board');
            if (board) { board.classList.remove('shake'); void board.offsetWidth; board.classList.add('shake'); }
            api.addMistake(a.n + '/' + a.d + ' y ' + b.n + '/' + b.d + ' no tienen el mismo valor.');
            renderPairs();
          }
        }

        function renderPairs() {
          var tilesHtml = tiles.map(function (t) {
            var cls = 'crystal-tile' + (t.matched ? ' matched' : '') + (selectedId === t.id ? ' selected' : '');
            return '<div class="' + cls + '" data-tile="' + t.id + '">' +
              (t.visual ? miniBarHtml(t.n, t.d) : '') +
              fracHTML(t.n, t.d, 'md') +
            '</div>';
          }).join('');

          stageEl.innerHTML =
            '<div class="puzzle-board">' +
              '<p class="puzzle-prompt">Arrastra o toca dos cristales que representen la <strong>misma fracción</strong></p>' +
              '<div class="pair-grid">' + tilesHtml + '</div>' +
            '</div>';

          stageEl.querySelectorAll('.crystal-tile:not(.matched)').forEach(function (el) {
            el.addEventListener('pointerdown', function (e) {
              e.preventDefault();
              var tid = el.getAttribute('data-tile');
              var startX = e.clientX, startY = e.clientY;
              var moved = false;

              function onMove(ev) {
                if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 10) {
                  moved = true;
                  draggingTileId = tid;
                  dragGhost = el.cloneNode(true);
                  dragGhost.className = 'crystal-tile drag-ghost';
                  dragGhost.style.width = el.offsetWidth + 'px';
                  document.body.appendChild(dragGhost);
                }
                if (dragGhost) {
                  dragGhost.style.left = ev.clientX + 'px';
                  dragGhost.style.top = ev.clientY + 'px';
                }
              }

              function onUp(ev) {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                if (moved && draggingTileId) {
                  var under = document.elementFromPoint(ev.clientX, ev.clientY);
                  var targetEl = under ? under.closest('.crystal-tile:not(.matched)') : null;
                  var targetId = targetEl ? targetEl.getAttribute('data-tile') : null;
                  var srcId = draggingTileId;
                  cleanupDrag();
                  if (targetId && targetId !== srcId) {
                    tryMatch(srcId, targetId, targetEl);
                  }
                } else {
                  cleanupDrag();
                  if (!selectedId) {
                    selectedId = tid;
                    DF.Sound.playPop(1.0);
                    renderPairs();
                  } else if (selectedId === tid) {
                    selectedId = null;
                    renderPairs();
                  } else {
                    tryMatch(selectedId, tid, el);
                  }
                }
              }

              window.addEventListener('pointermove', onMove);
              window.addEventListener('pointerup', onUp);
            });
          });
        }

        renderPairs();
        return cleanupDrag;
      }

      /* ================= 2.3 ESPEJO ROTO (Multiplicador) ================= */
      if (mode === 'brokenMirror') {
        var factor = puzzle.n2 !== null ? (puzzle.n2 / puzzle.n1) : (puzzle.d2 / puzzle.d1);
        var solved = false;
        var resN = puzzle.n1 * factor;
        var resD = puzzle.d1 * factor;

        function renderBroken() {
          var toolsHtml = puzzle.tools.map(function (k) {
            return '<button class="tactile-btn gold" data-mul="' + k + '">×' + k + '</button>';
          }).join('');

          var rightN = solved ? resN : (puzzle.n2 !== null ? puzzle.n2 : '<span class="equiv-unknown">?</span>');
          var rightD = solved ? resD : (puzzle.d2 !== null ? puzzle.d2 : '<span class="equiv-unknown">?</span>');

          stageEl.innerHTML =
            '<div class="puzzle-board">' +
              '<p class="puzzle-prompt">¿Por cuánto debes multiplicar arriba y abajo para completar el espejo?</p>' +
              '<div class="equiv-eq-row">' +
                fracHTML(puzzle.n1, puzzle.d1, 'lg') +
                '<span class="equiv-op-badge">=</span>' +
                fracHTML(rightN, rightD, 'lg') +
              '</div>' +
              '<div class="mirror-stack" style="max-width:480px">' +
                mirrorBarHtml(puzzle.n1, puzzle.d1, 'lit-gold') +
                (solved ? mirrorBarHtml(resN, resD, 'lit-cyan') : '') +
              '</div>' +
              '<div class="tactile-controls">' + toolsHtml + '</div>' +
            '</div>';

          stageEl.querySelectorAll('[data-mul]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              if (solved) return;
              var k = parseInt(btn.getAttribute('data-mul'), 10);
              api.addMove();
              if (k === factor) {
                solved = true;
                renderBroken();
                api.completePuzzle(stageEl.querySelector('.equiv-eq-row'));
              } else {
                var eq = stageEl.querySelector('.equiv-eq-row');
                if (eq) { eq.classList.remove('shake'); void eq.offsetWidth; eq.classList.add('shake'); }
                api.addMistake('Con ×' + k + ' no encaja el término conocido. Prueba otro factor.');
              }
            });
          });
        }

        renderBroken();
        return null;
      }

      /* ================= 2.4 MAESTRO DEL REFLEJO (Simbólico) ================= */
      if (mode === 'symbolic') {
        var done = false;

        function renderSym() {
          var rN = done ? (puzzle.n2 !== null ? puzzle.n2 : puzzle.answer) : (puzzle.n2 !== null ? puzzle.n2 : '<span class="equiv-unknown">?</span>');
          var rD = done ? (puzzle.d2 !== null ? puzzle.d2 : puzzle.answer) : (puzzle.d2 !== null ? puzzle.d2 : '<span class="equiv-unknown">?</span>');

          var chipsHtml = puzzle.choices.map(function (c) {
            return '<button class="num-chip" data-ans="' + c + '">' + c + '</button>';
          }).join('');

          stageEl.innerHTML =
            '<div class="puzzle-board">' +
              '<p class="puzzle-prompt">Encuentra el número que completa la fracción equivalente</p>' +
              '<div class="equiv-eq-row">' +
                fracHTML(puzzle.n1, puzzle.d1, 'lg') +
                '<span class="equiv-op-badge">=</span>' +
                fracHTML(rN, rD, 'lg') +
              '</div>' +
              '<div class="number-chips-bank">' + chipsHtml + '</div>' +
            '</div>';

          stageEl.querySelectorAll('[data-ans]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              if (done) return;
              var val = parseInt(btn.getAttribute('data-ans'), 10);
              api.addMove();
              if (val === puzzle.answer) {
                done = true;
                renderSym();
                api.completePuzzle(stageEl.querySelector('.equiv-eq-row'));
              } else {
                var eq = stageEl.querySelector('.equiv-eq-row');
                if (eq) { eq.classList.remove('shake'); void eq.offsetWidth; eq.classList.add('shake'); }
                api.addMistake('Ese número no mantiene la equivalencia. Fíjate en la relación entre los términos conocidos.');
              }
            });
          });
        }

        renderSym();
        return null;
      }

      return null;
    }
  };
})(window.DragonFrac);
