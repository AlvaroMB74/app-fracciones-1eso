// js/storage.js — Persistencia local EDIXGAL-friendly (perfiles, estrellas, dragón, docente, JSON)
window.DragonFrac = window.DragonFrac || {};

(function (DF) {
  var STORAGE_KEY = 'dragonfrac_cpi_v1';
  var memoryFallback = null;

  function createEmptyProfile(id, name) {
    return {
      id: id,
      name: name,
      createdAt: new Date().toISOString(),
      lastActiveLevelId: null,
      dragonStageSeen: 0,
      levels: {}
    };
  }

  function createDefaultStore() {
    return {
      version: 1,
      activeProfileId: 'alumno-1',
      teacherMode: false,
      profiles: {
        'alumno-1': createEmptyProfile('alumno-1', 'Alumno 1')
      }
    };
  }

  function readRaw() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return memoryFallback;
  }

  function writeRaw(data) {
    memoryFallback = data;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function normalizeStore(data) {
    if (!data || typeof data !== 'object' || !data.profiles) {
      data = createDefaultStore();
    }
    var pIds = Object.keys(data.profiles);
    if (pIds.length === 0) {
      data.profiles['alumno-1'] = createEmptyProfile('alumno-1', 'Alumno 1');
      data.activeProfileId = 'alumno-1';
    }
    if (!data.profiles[data.activeProfileId]) {
      data.activeProfileId = Object.keys(data.profiles)[0];
    }

    var allLevels = DF.Catalog.getAllLevels();

    Object.keys(data.profiles).forEach(function (pid) {
      var prof = data.profiles[pid];
      if (!prof.levels) prof.levels = {};
      if (typeof prof.dragonStageSeen !== 'number') prof.dragonStageSeen = 0;

      // Primer nivel de cada mundo activo desbloqueado para que puedan explorar o seguir en orden
      DF.WORLDS.forEach(function (w) {
        if (w.comingSoon) return;
        w.levels.forEach(function (lvl, idx) {
          if (!prof.levels[lvl.id]) {
            prof.levels[lvl.id] = {
              unlocked: idx === 0,
              completed: false,
              stars: 0,
              bestMoves: null
            };
          } else if (idx === 0) {
            prof.levels[lvl.id].unlocked = true;
          }
          if (idx > 0) {
            var prev = w.levels[idx - 1];
            if (prof.levels[prev.id] && prof.levels[prev.id].completed) {
              prof.levels[lvl.id].unlocked = true;
            }
          }
        });
      });

      // También desbloquear siguiente global si el anterior está completado
      for (var i = 1; i < allLevels.length; i++) {
        var prevL = allLevels[i - 1];
        var curL = allLevels[i];
        if (prof.levels[prevL.id] && prof.levels[prevL.id].completed) {
          prof.levels[curL.id].unlocked = true;
        }
      }
    });

    return data;
  }

  var store = normalizeStore(readRaw());
  writeRaw(store);

  function save() {
    store = normalizeStore(store);
    writeRaw(store);
  }

  function getActiveProfile() {
    return store.profiles[store.activeProfileId];
  }

  function getProfilesList() {
    return Object.keys(store.profiles).map(function (id) { return store.profiles[id]; });
  }

  function getTotalStars() {
    var prof = getActiveProfile();
    var sum = 0;
    Object.keys(prof.levels || {}).forEach(function (k) {
      sum += (prof.levels[k].stars || 0);
    });
    return sum;
  }

  function getDragonStage() {
    var prof = getActiveProfile();
    var stage = 0;
    DF.WORLDS.forEach(function (w) {
      if (w.comingSoon || !w.levels.length) return;
      var allDone = w.levels.every(function (l) {
        return prof.levels[l.id] && prof.levels[l.id].completed;
      });
      if (allDone && w.evolutionStage > stage) {
        stage = w.evolutionStage;
      }
    });
    return stage;
  }

  function recordLevelComplete(levelId, stars, totalMoves) {
    var prof = getActiveProfile();
    var prevStage = getDragonStage();
    var prog = prof.levels[levelId] || { unlocked: true, completed: false, stars: 0, bestMoves: null };

    prog.unlocked = true;
    prog.completed = true;
    prog.stars = Math.max(prog.stars || 0, stars);
    if (prog.bestMoves === null || totalMoves < prog.bestMoves) {
      prog.bestMoves = totalMoves;
    }
    prof.levels[levelId] = prog;

    var next = DF.Catalog.getNextLevel(levelId);
    var newlyUnlockedId = null;
    if (next) {
      if (!prof.levels[next.id] || !prof.levels[next.id].unlocked) {
        newlyUnlockedId = next.id;
      }
      prof.levels[next.id] = prof.levels[next.id] || { unlocked: true, completed: false, stars: 0, bestMoves: null };
      prof.levels[next.id].unlocked = true;
      prof.lastActiveLevelId = next.id;
    } else {
      prof.lastActiveLevelId = levelId;
    }

    var newStage = getDragonStage();
    var evolvedTo = null;
    if (newStage > prevStage && newStage > (prof.dragonStageSeen || 0)) {
      prof.dragonStageSeen = newStage;
      evolvedTo = newStage;
    }

    save();
    return {
      newlyUnlockedId: newlyUnlockedId,
      evolvedTo: evolvedTo,
      totalStars: getTotalStars()
    };
  }

  DF.Storage = {
    getActiveProfile: getActiveProfile,
    getProfilesList: getProfilesList,
    isFirstRun: function () {
      var list = getProfilesList();
      if (list.length !== 1) return false;
      var p = list[0];
      if (p.name !== 'Alumno 1') return false;
      return getTotalStars() === 0;
    },
    switchProfile: function (id) {
      if (!store.profiles[id]) return false;
      store.activeProfileId = id;
      save();
      return true;
    },
    updateProfileName: function (id, name) {
      var clean = String(name || '').trim().slice(0, 24);
      if (!clean || !store.profiles[id]) return false;
      store.profiles[id].name = clean;
      save();
      return true;
    },
    createProfile: function (name) {
      var clean = String(name || '').trim().slice(0, 24);
      if (!clean) return null;
      var id = (clean.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'perfil') + '-' + Date.now().toString(36).slice(-4);
      store.profiles[id] = createEmptyProfile(id, clean);
      store.activeProfileId = id;
      save();
      return store.profiles[id];
    },
    deleteProfile: function (id) {
      var ids = Object.keys(store.profiles);
      if (ids.length <= 1 || !store.profiles[id]) return false;
      delete store.profiles[id];
      if (store.activeProfileId === id) store.activeProfileId = Object.keys(store.profiles)[0];
      save();
      return true;
    },
    isTeacherMode: function () { return !!store.teacherMode; },
    toggleTeacherMode: function () {
      store.teacherMode = !store.teacherMode;
      save();
      return store.teacherMode;
    },
    setLastActiveLevel: function (levelId) {
      var prof = getActiveProfile();
      if (prof && levelId) {
        prof.lastActiveLevelId = levelId;
        save();
      }
    },
    getLastActiveLevelId: function () {
      var prof = getActiveProfile();
      return prof ? prof.lastActiveLevelId : null;
    },
    getLevelProgress: function (levelId) {
      var prof = getActiveProfile();
      return prof.levels[levelId] || { unlocked: false, completed: false, stars: 0, bestMoves: null };
    },
    isLevelAccessible: function (levelId) {
      if (store.teacherMode) return true;
      return !!this.getLevelProgress(levelId).unlocked;
    },
    getTotalStars: getTotalStars,
    getDragonStage: getDragonStage,
    recordLevelComplete: recordLevelComplete,
    resetActiveProfile: function () {
      var p = getActiveProfile();
      store.profiles[p.id] = createEmptyProfile(p.id, p.name);
      save();
    },
    exportJSON: function () { return JSON.stringify(store, null, 2); },
    getBackupFileName: function () {
      var p = getActiveProfile();
      var safe = (p ? p.name : 'partida').toLowerCase().replace(/[^a-z0-9_-]+/g, '_').slice(0, 20);
      return 'AppFracciones_' + safe + '.json';
    },
    importJSON: function (str) {
      try {
        var parsed = JSON.parse(str);
        if (!parsed || typeof parsed !== 'object' || !parsed.profiles) return false;
        store = normalizeStore(parsed);
        save();
        return true;
      } catch (e) {
        return false;
      }
    }
  };
})(window.DragonFrac);
