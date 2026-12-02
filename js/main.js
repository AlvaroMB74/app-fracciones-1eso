// js/main.js — Orquestador de interfaz, mundos, estrellas, dragón y aula
window.DragonFrac = window.DragonFrac || {};

(function (DF) {
  var $ = function (id) { return document.getElementById(id); };
  var Storage = DF.Storage;

  var expandedWorlds = { w1: true, w2: false, w3: false };
  var state = {
    levelId: null,
    puzzleIndex: 0,
    puzzleMoves: 0,
    totalMoves: 0,
    totalOptimal: 0,
    mistakes: 0,
    hintsUsed: 0,
    cleanupFn: null,
    transitionTimer: null,
    levelFinished: false
  };

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function setFeedback(msg, cls) {
    var fb = $('feedback');
    if (!fb) return;
    fb.textContent = msg || '';
    fb.className = 'feedback' + (cls ? ' ' + cls : '');
  }

  /* ========================================================================
     DRAGÓN EVOLUTIVO Y SIDEBAR
     ======================================================================== */
  function renderDragonCard() {
    var stage = Storage.getDragonStage();
    var meta = DF.Dragon.getStageMeta(stage);
    var stars = Storage.getTotalStars();
    var maxStars = DF.Catalog.getMaxStars();
    var pct = maxStars > 0 ? Math.min(100, Math.round((stars / maxStars) * 100)) : 0;

    $('sidebarDragonSvg').innerHTML = DF.Dragon.getSvg(stage);
    $('dragonStageLabel').textContent = meta.label;
    $('dragonStageName').textContent = meta.name;
    $('dragonXpFill').style.width = pct + '%';
    $('dragonXpText').textContent = stars + ' / ' + maxStars + ' ★';
    $('hudStars').textContent = stars + ' ★';
  }

  function showEvolutionOverlay(stageIdx) {
    var meta = DF.Dragon.getStageMeta(stageIdx);
    $('evoDragonSvg').innerHTML = DF.Dragon.getSvg(stageIdx);
    $('evoTitle').textContent = meta.name;
    $('evoDesc').textContent = meta.desc;
    $('evolutionOverlay').classList.remove('hidden');
    DF.Sound.playEvolution();
    DF.FX.confetti();
  }

  function renderSidebarCatalog() {
    var container = $('catalogNav');
    if (!container) return;

    var teacherMode = Storage.isTeacherMode();
    $('teacherBadge').classList.toggle('hidden', !teacherMode);

    var html = DF.WORLDS.map(function (w) {
      if (w.comingSoon) {
        return '<div class="world-accordion coming-soon">' +
          '<button class="world-header" disabled>' +
            '<span class="world-header-left">' +
              '<span class="world-icon">' + w.icon + '</span>' +
              '<span class="world-title-wrap">' +
                '<span class="world-title">' + escapeHTML(w.title) + '</span>' +
                '<span class="world-sub">' + escapeHTML(w.subtitle) + '</span>' +
              '</span>' +
            '</span>' +
            '<span class="soon-pill">Próximamente</span>' +
          '</button>' +
        '</div>';
      }

      var isOpen = !!expandedWorlds[w.id];
      var completed = 0;
      w.levels.forEach(function (l) {
        if (Storage.getLevelProgress(l.id).completed) completed++;
      });

      var levelsHtml = w.levels.map(function (lvl) {
        var prog = Storage.getLevelProgress(lvl.id);
        var accessible = Storage.isLevelAccessible(lvl.id);
        var isActive = (state.levelId === lvl.id);
        var statusIcon = !accessible ? '🔒' : (prog.completed ? '★'.repeat(Math.max(1, prog.stars)) : '▶');
        var statusCls = !accessible ? 'locked' : (prog.completed ? 'completed' : 'unlocked');
        var metaText = prog.completed
          ? (prog.stars + '/3 estrellas · ' + lvl.puzzles.length + ' retos')
          : (lvl.puzzles.length + ' retos interactivos');

        return '<button class="nav-btn ' + statusCls + (isActive ? ' active' : '') + '"' +
          ' data-level="' + lvl.id + '"' +
          (!accessible ? ' title="Completa el nivel anterior para desbloquear"' : '') + '>' +
          '<div class="nav-btn-main">' +
            '<span class="nav-status">' + statusIcon + '</span>' +
            '<div class="nav-labels">' +
              '<span class="nav-title">' + escapeHTML(lvl.title) + '</span>' +
              '<span class="nav-meta">' + metaText + '</span>' +
            '</div>' +
          '</div>' +
          '<span class="level-badge">' + escapeHTML(lvl.badge) + '</span>' +
        '</button>';
      }).join('');

      return '<div class="world-accordion' + (isOpen ? ' open' : '') + '" data-world="' + w.id + '">' +
        '<button class="world-header" data-toggle-world="' + w.id + '" aria-expanded="' + isOpen + '">' +
          '<span class="world-header-left">' +
            '<span class="world-icon">' + w.icon + '</span>' +
            '<span class="world-title-wrap">' +
              '<span class="world-title">' + escapeHTML(w.title) + '</span>' +
              '<span class="world-sub">' + escapeHTML(w.subtitle) + '</span>' +
            '</span>' +
          '</span>' +
          '<span class="world-header-right">' +
            '<span class="world-progress">' + completed + '/' + w.levels.length + '</span>' +
            '<span class="world-chevron">▾</span>' +
          '</span>' +
        '</button>' +
        '<div class="world-body">' + levelsHtml + '</div>' +
      '</div>';
    }).join('');

    container.innerHTML = html;
    renderDragonCard();
  }

  /* ========================================================================
     HUD Y MOTOR DE NIVELES / PUZLES
     ======================================================================== */
  function clearActivePuzzle() {
    if (state.transitionTimer) {
      window.clearTimeout(state.transitionTimer);
      state.transitionTimer = null;
    }
    if (typeof state.cleanupFn === 'function') {
      state.cleanupFn();
      state.cleanupFn = null;
    }
  }

  function updateHud() {
    var levelDef = DF.Catalog.getLevel(state.levelId);
    if (!levelDef) return;
    var puzzle = levelDef.puzzles[state.puzzleIndex];

    $('lvlName').textContent = levelDef.title;
    $('lvlDesc').textContent = levelDef.description;
    $('hudPuzzle').textContent = (Math.min(state.puzzleIndex + 1, levelDef.puzzles.length)) + '/' + levelDef.puzzles.length;
    $('hudMoves').textContent = String(state.puzzleMoves);

    if (puzzle) {
      $('optimalPill').textContent = 'Óptimo: ' + puzzle.optimalMoves + (puzzle.optimalMoves === 1 ? ' paso' : ' pasos');
    }

    var dotsHtml = levelDef.puzzles.map(function (_, idx) {
      var cls = 'puzzle-dot';
      if (state.levelFinished || idx < state.puzzleIndex) cls += ' done';
      else if (idx === state.puzzleIndex) cls += ' current';
      return '<span class="' + cls + '"></span>';
    }).join('');
    $('puzzleDots').innerHTML = dotsHtml;
  }

  function computeStars(totalMoves, totalOptimal, mistakes, hintsUsed) {
    // 3 estrellas: sin errores, sin pistas y muy cerca del óptimo (tolerancia pequeña para exploración)
    if (mistakes === 0 && hintsUsed === 0 && totalMoves <= totalOptimal + 2) return 3;
    if (mistakes <= 2 && hintsUsed <= 1) return 2;
    return 1;
  }

  function renderLevelSummary() {
    var levelDef = DF.Catalog.getLevel(state.levelId);
    var stars = computeStars(state.totalMoves, state.totalOptimal, state.mistakes, state.hintsUsed);
    var saveInfo = Storage.recordLevelComplete(state.levelId, stars, state.totalMoves);
    var nextLvl = DF.Catalog.getNextLevel(state.levelId);

    renderSidebarCatalog();
    updateHud();

    var starsHtml = '';
    for (var i = 1; i <= 3; i++) {
      starsHtml += i <= stars ? '★' : '<span class="star-off">★</span>';
    }

    var nextBtnHtml = nextLvl
      ? '<button class="tactile-btn primary" id="summaryNextBtn">Siguiente: ' + escapeHTML(nextLvl.title) + ' →</button>'
      : '<button class="tactile-btn gold" id="summaryDoneBtn">🏆 ¡Mundos v1.0 completados!</button>';

    $('stage').innerHTML =
      '<div class="summary-card">' +
        '<div class="summary-stars">' + starsHtml + '</div>' +
        '<h2 class="summary-title">¡' + escapeHTML(levelDef.title) + ' superado!</h2>' +
        '<div class="summary-stats">' +
          '<div class="stat-box"><span class="stat-label">Pasos</span><span class="stat-val">' + state.totalMoves + '</span></div>' +
          '<div class="stat-box"><span class="stat-label">Óptimo</span><span class="stat-val">' + state.totalOptimal + '</span></div>' +
          '<div class="stat-box"><span class="stat-label">Errores</span><span class="stat-val">' + state.mistakes + '</span></div>' +
        '</div>' +
        '<div class="summary-actions">' +
          '<button class="tactile-btn" id="summaryRetryBtn">↺ Repetir</button>' +
          nextBtnHtml +
        '</div>' +
      '</div>';

    DF.Sound.playLevelComplete();
    DF.FX.confetti();
    setFeedback(stars === 3 ? '★★★ ¡Jugada maestra! Eficiencia perfecta.' : 'Nivel completado. ¡Puedes repetirlo para conseguir las 3 estrellas!', 'ok');

    $('summaryRetryBtn').addEventListener('click', function () { startLevel(state.levelId); });
    var nextBtn = $('summaryNextBtn');
    if (nextBtn && nextLvl) {
      nextBtn.addEventListener('click', function () { startLevel(nextLvl.id); });
    }
    var doneBtn = $('summaryDoneBtn');
    if (doneBtn) {
      doneBtn.addEventListener('click', function () {
        showEvolutionOverlay(Storage.getDragonStage());
      });
    }

    if (saveInfo.evolvedTo !== null) {
      window.setTimeout(function () {
        showEvolutionOverlay(saveInfo.evolvedTo);
      }, 650);
    }
  }

  function mountCurrentPuzzle() {
    clearActivePuzzle();
    var levelDef = DF.Catalog.getLevel(state.levelId);
    if (!levelDef) return;
    var puzzle = levelDef.puzzles[state.puzzleIndex];
    if (!puzzle) {
      state.levelFinished = true;
      renderLevelSummary();
      return;
    }

    state.puzzleMoves = 0;
    updateHud();
    setFeedback('', '');

    var engine = DF.Engines[levelDef._engine];
    if (!engine) return;

    var api = {
      addMove: function () {
        state.puzzleMoves++;
        state.totalMoves++;
        $('hudMoves').textContent = String(state.puzzleMoves);
      },
      addMistake: function (msg) {
        state.mistakes++;
        DF.Sound.playIncorrect();
        setFeedback(msg || 'Inténtalo de otra forma.', 'no');
      },
      setFeedback: setFeedback,
      completePuzzle: function (anchorEl) {
        DF.Sound.playCorrect();
        if (anchorEl) DF.FX.burstElement(anchorEl, ['#22c55e', '#facc15', '#ffffff'], 24);
        var board = $('stage').querySelector('.puzzle-board');
        if (board) board.classList.add('pulse-good');
        if (!$('feedback').textContent) {
          setFeedback('¡Genial! Reto superado.', 'ok');
        }
        state.transitionTimer = window.setTimeout(function () {
          state.puzzleIndex++;
          mountCurrentPuzzle();
        }, 780);
      }
    };

    state.cleanupFn = engine.mount($('stage'), levelDef, puzzle, api);
  }

  function startLevel(levelId) {
    if (!Storage.isLevelAccessible(levelId)) {
      DF.Sound.playIncorrect();
      setFeedback('Completa el nivel anterior para desbloquear este reto.', 'no');
      return;
    }
    var levelDef = DF.Catalog.getLevel(levelId);
    if (!levelDef) return;

    clearActivePuzzle();
    expandedWorlds[levelDef._worldId] = true;
    Storage.setLastActiveLevel(levelId);

    state.levelId = levelId;
    state.puzzleIndex = 0;
    state.puzzleMoves = 0;
    state.totalMoves = 0;
    state.totalOptimal = levelDef.puzzles.reduce(function (s, p) { return s + (p.optimalMoves || 1); }, 0);
    state.mistakes = 0;
    state.hintsUsed = 0;
    state.levelFinished = false;

    renderSidebarCatalog();
    mountCurrentPuzzle();
    closeMobileSidebar();
  }

  /* ========================================================================
     PERFILES, OPCIONES Y COPIA JSON (EDIXGAL)
     ======================================================================== */
  function renderProfileSelect() {
    var sel = $('profileSelect');
    var active = Storage.getActiveProfile();
    sel.innerHTML = Storage.getProfilesList().map(function (p) {
      return '<option value="' + escapeHTML(p.id) + '"' + (p.id === active.id ? ' selected' : '') + '>' + escapeHTML(p.name) + '</option>';
    }).join('');
  }

  function renderOptionsModalBody() {
    var active = Storage.getActiveProfile();
    var list = Storage.getProfilesList();
    $('profilesManageList').innerHTML = list.map(function (p) {
      var isCur = p.id === active.id;
      var del = list.length > 1 ? '<button class="btn-mini-danger" data-del-profile="' + escapeHTML(p.id) + '" title="Eliminar">🗑</button>' : '';
      return '<div class="profile-row' + (isCur ? ' current' : '') + '">' +
        '<button class="profile-row-btn" data-pick-profile="' + escapeHTML(p.id) + '">' +
          '<span>👤 ' + escapeHTML(p.name) + '</span>' +
          (isCur ? '<span class="pill-current">Activo</span>' : '') +
        '</button>' + del +
      '</div>';
    }).join('');

    var tBtn = $('toggleTeacherBtn');
    var isT = Storage.isTeacherMode();
    tBtn.textContent = isT ? 'Desactivar Modo Docente (Activo ✓)' : 'Activar Modo Docente (Acceso Libre)';
    tBtn.className = isT ? 'btn-primary-action' : 'btn-secondary-action';
  }

  function downloadBackup() {
    var blob = new Blob([Storage.exportJSON()], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = Storage.getBackupFileName();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFeedback('💾 Partida guardada: ' + a.download, 'ok');
  }

  function handleImportFile(file, onOk) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      if (Storage.importJSON(ev.target.result)) {
        renderProfileSelect();
        renderOptionsModalBody();
        var resume = Storage.getLastActiveLevelId() || DF.Catalog.getFirstLevelId();
        startLevel(resume);
        if (onOk) onOk();
        setFeedback('📂 Partida restaurada para ' + Storage.getActiveProfile().name, 'ok');
      } else {
        alert('El archivo no es una copia válida de App Fracciones.');
      }
    };
    reader.readAsText(file);
  }

  function closeMobileSidebar() {
    $('sidebar').classList.remove('open');
    $('sidebarBackdrop').classList.remove('active');
  }

  function updateSoundIcon() {
    $('soundIcon').textContent = DF.Sound.isMuted() ? '🔇' : '🔊';
  }

  /* ========================================================================
     EVENTOS GLOBALES
     ======================================================================== */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;

    if (btn.dataset.toggleWorld !== undefined) {
      var wid = btn.dataset.toggleWorld;
      expandedWorlds[wid] = !expandedWorlds[wid];
      renderSidebarCatalog();
      return;
    }
    if (btn.dataset.level !== undefined) {
      startLevel(btn.dataset.level);
      return;
    }
    if (btn.dataset.pickProfile !== undefined) {
      Storage.switchProfile(btn.dataset.pickProfile);
      renderProfileSelect();
      renderOptionsModalBody();
      startLevel(Storage.getLastActiveLevelId() || DF.Catalog.getFirstLevelId());
      return;
    }
    if (btn.dataset.delProfile !== undefined) {
      Storage.deleteProfile(btn.dataset.delProfile);
      renderProfileSelect();
      renderOptionsModalBody();
      renderSidebarCatalog();
      return;
    }
  });

  $('toggleSidebarBtn').addEventListener('click', function () {
    $('sidebar').classList.toggle('open');
    $('sidebarBackdrop').classList.toggle('active');
  });
  $('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

  $('dragonCard').addEventListener('click', function () {
    showEvolutionOverlay(Storage.getDragonStage());
  });
  $('closeEvoBtn').addEventListener('click', function () {
    $('evolutionOverlay').classList.add('hidden');
  });

  $('hintBtn').addEventListener('click', function () {
    var levelDef = DF.Catalog.getLevel(state.levelId);
    var puzzle = levelDef && levelDef.puzzles[state.puzzleIndex];
    if (!puzzle || state.levelFinished) return;
    state.hintsUsed++;
    DF.Sound.playPop(1.25);
    setFeedback('💡 Pista: ' + puzzle.hint, 'hint');
  });

  $('resetPuzzleBtn').addEventListener('click', function () {
    if (state.levelFinished) {
      startLevel(state.levelId);
    } else {
      DF.Sound.playPop(0.8);
      mountCurrentPuzzle();
    }
  });

  $('soundToggleBtn').addEventListener('click', function () {
    DF.Sound.toggleMute();
    updateSoundIcon();
  });

  $('profileSelect').addEventListener('change', function () {
    Storage.switchProfile($('profileSelect').value);
    startLevel(Storage.getLastActiveLevelId() || DF.Catalog.getFirstLevelId());
  });

  $('openOptionsBtn').addEventListener('click', function () {
    renderOptionsModalBody();
    $('optionsModal').classList.remove('hidden');
  });
  $('closeOptionsBtn').addEventListener('click', function () {
    $('optionsModal').classList.add('hidden');
  });
  $('optionsModal').addEventListener('click', function (e) {
    if (e.target === $('optionsModal')) $('optionsModal').classList.add('hidden');
  });

  $('createProfileBtn').addEventListener('click', function () {
    var inp = $('newProfileInput');
    if (Storage.createProfile(inp.value)) {
      inp.value = '';
      renderProfileSelect();
      renderOptionsModalBody();
      startLevel(DF.Catalog.getFirstLevelId());
    }
  });

  $('toggleTeacherBtn').addEventListener('click', function () {
    Storage.toggleTeacherMode();
    renderOptionsModalBody();
    renderSidebarCatalog();
  });

  $('exportProgressBtn').addEventListener('click', downloadBackup);
  $('quickSaveBtn').addEventListener('click', downloadBackup);

  $('importProgressInput').addEventListener('change', function (e) {
    handleImportFile(e.target.files[0], function () { $('optionsModal').classList.add('hidden'); });
    e.target.value = '';
  });
  $('quickLoadInput').addEventListener('change', function (e) {
    handleImportFile(e.target.files[0]);
    e.target.value = '';
  });
  $('welcomeImportInput').addEventListener('change', function (e) {
    handleImportFile(e.target.files[0], function () { $('welcomeModal').classList.add('hidden'); });
    e.target.value = '';
  });

  function submitWelcome() {
    var val = $('welcomeNameInput').value.trim();
    if (val) {
      Storage.updateProfileName(Storage.getActiveProfile().id, val);
      renderProfileSelect();
    }
    $('welcomeModal').classList.add('hidden');
  }
  $('welcomeStartBtn').addEventListener('click', submitWelcome);
  $('welcomeNameInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') submitWelcome(); });

  $('resetProfileBtn').addEventListener('click', function () {
    if (window.confirm('¿Reiniciar todas las estrellas y evolución de "' + Storage.getActiveProfile().name + '"?')) {
      Storage.resetActiveProfile();
      renderOptionsModalBody();
      startLevel(DF.Catalog.getFirstLevelId());
    }
  });

  document.addEventListener('keydown', function (e) {
    var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.key === 'm' || e.key === 'M') {
      DF.Sound.toggleMute();
      updateSoundIcon();
    } else if (e.key === 'Escape') {
      $('optionsModal').classList.add('hidden');
      $('evolutionOverlay').classList.add('hidden');
    }
  });

  /* ========================================================================
     ARRANQUE INICIAL
     ======================================================================== */
  renderProfileSelect();
  updateSoundIcon();

  if (Storage.isFirstRun()) {
    $('welcomeDragonSvg').innerHTML = DF.Dragon.getSvg(0);
    $('welcomeModal').classList.remove('hidden');
  }

  var resumeId = Storage.getLastActiveLevelId() || DF.Catalog.getFirstLevelId();
  startLevel(resumeId);
})(window.DragonFrac);
