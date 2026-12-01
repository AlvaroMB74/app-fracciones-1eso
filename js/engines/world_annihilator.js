// js/engines/world_annihilator.js — Mundo 3: El Aniquilador (Simplificación estilo DragonBox)
window.DragonFrac = window.DragonFrac || {};
window.DragonFrac.Engines = window.DragonFrac.Engines || {};

(function (DF) {
  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = b; b = a % b; a = t; }
    return a || 1;
  }

  function isPrime(n) {
    if (n < 2) return false;
    for (var i = 2; i * i <= n; i++) {
      if (n % i === 0) return false;
    }
    return true;
  }

  function primeDivisors(n) {
    var out = [];
    var candidates = [2, 3, 5, 7, 11, 13];
    candidates.forEach(function (p) {
      if (n > p && n % p === 0) out.push(p);
    });
    return out;
  }

  function gemColorClass(val) {
    if (val === 1) return 'unit-one';
    if (!isPrime(val)) return 'composite';
    if (val === 2) return 'prime-2';
    if (val === 3) return 'prime-3';
    if (val === 5) return 'prime-5';
    if (val === 7) return 'prime-7';
    if (val === 11) return 'prime-11';
    return 'prime-other';
  }

  function gemBurstPalette(val) {
    if (val === 2) return ['#38bdf8', '#7dd3fc', '#ffffff'];
    if (val === 3) return ['#fbbf24', '#fde68a', '#ffffff'];
    if (val === 5) return ['#facc15', '#fef08a', '#ffffff'];
    if (val === 7) return ['#fb7185', '#fda4af', '#ffffff'];
    if (val === 11) return ['#a78bfa', '#ddd6fe', '#ffffff'];
    return ['#34d399', '#facc15', '#ffffff'];
  }

  DF.Engines.annihilator = {
    mount: function (stageEl, levelDef, puzzle, api) {
      var mode = levelDef.mode;
      var idSeq = 1;
      var numGems = [];
      var denGems = [];

      if (mode === 'factorsReady') {
        numGems = puzzle.numFactors.map(function (v) { return { id: 'g' + (idSeq++), val: v }; });
        denGems = puzzle.denFactors.map(function (v) { return { id: 'g' + (idSeq++), val: v }; });
      } else {
        numGems = [{ id: 'g' + (idSeq++), val: puzzle.num }];
        denGems = [{ id: 'g' + (idSeq++), val: puzzle.den }];
      }

      var selected = null; // { side: 'num'|'den', id: string }
      var splitTarget = null; // { side: 'num'|'den', id: string, val: number }
      var dragGhost = null;
      var solved = false;

      function productOf(list) {
        return list.reduce(function (acc, g) { return acc * g.val; }, 1);
      }

      function isIrreducibleNow() {
        return gcd(productOf(numGems), productOf(denGems)) === 1;
      }

      function cleanupDrag() {
        if (dragGhost && dragGhost.parentNode) dragGhost.parentNode.removeChild(dragGhost);
        dragGhost = null;
        stageEl.querySelectorAll('.drop-target').forEach(function (el) { el.classList.remove('drop-target'); });
      }

      function findGem(side, id) {
        var list = side === 'num' ? numGems : denGems;
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === id) return { list: list, index: i, gem: list[i] };
        }
        return null;
      }

      function splitGem(side, id, divisor) {
        var info = findGem(side, id);
        if (!info || info.gem.val % divisor !== 0 || info.gem.val === divisor) return;
        var rest = info.gem.val / divisor;
        info.list.splice(info.index, 1,
          { id: 'g' + (idSeq++), val: divisor },
          { id: 'g' + (idSeq++), val: rest }
        );
        splitTarget = null;
        selected = null;
        api.addMove();
        DF.Sound.playSplit();
        render();
        var zone = stageEl.querySelector(side === 'num' ? '#numZone' : '#denZone');
        DF.FX.burstElement(zone, gemBurstPalette(divisor), 14);
        api.setFeedback('¡Desdoblado! Ahora arrastra las gemas gemelas de arriba y abajo.', 'ok');
      }

      function tryAnnihilate(sideA, idA, sideB, idB, anchorEl) {
        if (sideA === sideB) return;
        var a = findGem(sideA, idA);
        var b = findGem(sideB, idB);
        if (!a || !b) return;
        if (a.gem.val === 1 || b.gem.val === 1) return;

        api.addMove();
        if (a.gem.val === b.gem.val) {
          var val = a.gem.val;
          a.list.splice(a.index, 1);
          b.list.splice(b.index, 1);
          if (numGems.length === 0) numGems.push({ id: 'g' + (idSeq++), val: 1 });
          if (denGems.length === 0) denGems.push({ id: 'g' + (idSeq++), val: 1 });

          selected = null;
          splitTarget = null;
          DF.Sound.playAnnihilate();
          DF.FX.burstElement(anchorEl, gemBurstPalette(val), 26);
          render();

          if (mode === 'factorsReady' && isIrreducibleNow()) {
            solved = true;
            var resN = productOf(numGems);
            var resD = productOf(denGems);
            api.setFeedback('⚡ ¡Aniquilación perfecta! Queda ' + resN + '/' + resD, 'ok');
            api.completePuzzle(stageEl.querySelector('.annihilator-divider'));
          } else {
            api.setFeedback('⚡ ¡Factor ' + val + ' aniquilado! (' + val + '/' + val + ' = 1)', 'ok');
          }
        } else {
          selected = null;
          var arena = stageEl.querySelector('.annihilator-arena');
          if (arena) { arena.classList.remove('shake'); void arena.offsetWidth; arena.classList.add('shake'); }
          api.addMistake('Solo se aniquilan gemas idénticas (' + a.gem.val + ' ≠ ' + b.gem.val + ').');
          render();
        }
      }

      function renderZoneGems(list, side) {
        return list.map(function (g, idx) {
          var isSel = selected && selected.side === side && selected.id === g.id;
          var canSplit = (mode !== 'factorsReady') && g.val > 1 && !isPrime(g.val);
          var cls = 'factor-gem ' + gemColorClass(g.val) + (isSel ? ' selected-gem' : '');
          var dot = idx > 0 ? '<span class="factor-dot">·</span>' : '';
          var badge = canSplit ? '<span class="gem-split-hint">✂</span>' : '';
          return dot + '<div class="' + cls + '" data-side="' + side + '" data-gem="' + g.id + '">' +
            g.val + badge +
          '</div>';
        }).join('');
      }

      function renderSplitTray() {
        if (!splitTarget) return '';
        var divs = primeDivisors(splitTarget.val);
        if (!divs.length) return '';
        var btns = divs.map(function (p) {
          var q = splitTarget.val / p;
          return '<button class="split-divisor-btn factor-gem ' + gemColorClass(p) + '" style="min-width:auto;height:44px;font-size:0.95rem;padding:0 0.8rem" data-split-p="' + p + '">' +
            p + ' · ' + q +
          '</button>';
        }).join('');
        return '<div class="split-tray">' +
          '<span class="split-tray-label">Partir ' + splitTarget.val + ' en:</span>' +
          btns +
          '<button class="tactile-btn" style="height:40px;min-width:40px;font-size:0.85rem" id="closeSplitBtn">✕</button>' +
        '</div>';
      }

      function render() {
        var promptText = mode === 'factorsReady'
          ? 'Arrastra una gema de arriba sobre su <strong>gemela de abajo</strong> para aniquilarlas'
          : (mode === 'dragonTest'
            ? 'Desdobla y aniquila factores comunes, o pulsa <strong>¡Es irreducible!</strong> si no hay ninguno'
            : 'Toca un número con ✂ para partirlo en gemas y <strong>aniquila las parejas gemelas</strong>');

        var actionBtnHtml = mode !== 'factorsReady'
          ? '<div class="tactile-controls">' +
              '<button class="tactile-btn success" id="confirmIrredBtn">✓ ¡Es irreducible!</button>' +
            '</div>'
          : '';

        stageEl.innerHTML =
          '<div class="puzzle-board">' +
            '<p class="puzzle-prompt">' + promptText + '</p>' +
            '<div class="annihilator-arena">' +
              '<div class="factor-zone" id="numZone">' + renderZoneGems(numGems, 'num') + '</div>' +
              '<div class="annihilator-divider"></div>' +
              '<div class="factor-zone" id="denZone">' + renderZoneGems(denGems, 'den') + '</div>' +
            '</div>' +
            renderSplitTray() +
            actionBtnHtml +
          '</div>';

        // Eventos del panel de desdoblamiento
        if (splitTarget) {
          stageEl.querySelectorAll('[data-split-p]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var p = parseInt(btn.getAttribute('data-split-p'), 10);
              splitGem(splitTarget.side, splitTarget.id, p);
            });
          });
          var closeBtn = stageEl.querySelector('#closeSplitBtn');
          if (closeBtn) closeBtn.addEventListener('click', function () { splitTarget = null; render(); });
        }

        // Botón Irreducible
        var irredBtn = stageEl.querySelector('#confirmIrredBtn');
        if (irredBtn) {
          irredBtn.addEventListener('click', function (e) {
            if (solved) return;
            if (isIrreducibleNow()) {
              solved = true;
              var finalN = productOf(numGems);
              var finalD = productOf(denGems);
              // Compactar gemas al resultado final limpio
              numGems = [{ id: 'g-final-n', val: finalN }];
              denGems = [{ id: 'g-final-d', val: finalD }];
              splitTarget = null;
              selected = null;
              render();
              api.setFeedback('✨ ¡Fracción irreducible confirmada: ' + finalN + '/' + finalD + '!', 'ok');
              api.completePuzzle(stageEl.querySelector('.annihilator-divider'));
            } else {
              var g = gcd(productOf(numGems), productOf(denGems));
              var arena = stageEl.querySelector('.annihilator-arena');
              if (arena) { arena.classList.remove('shake'); void arena.offsetWidth; arena.classList.add('shake'); }
              api.addMistake('¡Aún se puede simplificar! Numerador y denominador comparten al menos un factor común.');
            }
          });
        }

        // Eventos táctiles Drag & Tap en cada gema
        stageEl.querySelectorAll('.factor-gem[data-gem]').forEach(function (el) {
          el.addEventListener('pointerdown', function (e) {
            if (solved) return;
            var side = el.getAttribute('data-side');
            var gid = el.getAttribute('data-gem');
            var info = findGem(side, gid);
            if (!info || info.gem.val === 1) return;

            e.preventDefault();
            var startX = e.clientX, startY = e.clientY;
            var moved = false;
            var lastTargetEl = null;

            function onMove(ev) {
              if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 10) {
                moved = true;
                splitTarget = null;
                dragGhost = el.cloneNode(true);
                dragGhost.className = el.className + ' drag-ghost';
                document.body.appendChild(dragGhost);
              }
              if (dragGhost) {
                dragGhost.style.left = ev.clientX + 'px';
                dragGhost.style.top = ev.clientY + 'px';

                var under = document.elementFromPoint(ev.clientX, ev.clientY);
                var tEl = under ? under.closest('.factor-gem[data-gem]') : null;
                if (lastTargetEl && lastTargetEl !== tEl) lastTargetEl.classList.remove('drop-target');
                if (tEl && tEl.getAttribute('data-side') !== side) {
                  tEl.classList.add('drop-target');
                  lastTargetEl = tEl;
                } else {
                  lastTargetEl = null;
                }
              }
            }

            function onUp(ev) {
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerup', onUp);

              if (moved) {
                var under = document.elementFromPoint(ev.clientX, ev.clientY);
                var tEl = under ? under.closest('.factor-gem[data-gem]') : null;
                cleanupDrag();
                if (tEl && tEl.getAttribute('data-side') !== side) {
                  tryAnnihilate(side, gid, tEl.getAttribute('data-side'), tEl.getAttribute('data-gem'), tEl);
                }
                return;
              }

              // Fue un toque (tap)
              cleanupDrag();
              // Si había otra gema seleccionada en el lado opuesto, intentar aniquilar
              if (selected && selected.side !== side) {
                tryAnnihilate(selected.side, selected.id, side, gid, el);
                return;
              }

              // Si es compuesto y estamos en modo desdoblar, abrir bandeja de divisores
              if (mode !== 'factorsReady' && !isPrime(info.gem.val)) {
                splitTarget = { side: side, id: gid, val: info.gem.val };
                selected = { side: side, id: gid };
                DF.Sound.playPop(0.95);
                render();
                return;
              }

              // Seleccionar/deseleccionar para emparejar por toque
              if (selected && selected.id === gid) {
                selected = null;
              } else {
                selected = { side: side, id: gid };
                splitTarget = null;
                DF.Sound.playPop(1.08);
              }
              render();
            }

            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
          });
        });
      }

      render();
      return cleanupDrag;
    }
  };
})(window.DragonFrac);
