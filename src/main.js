(() => {
  const Game = (window.MyOtherSelf = window.MyOtherSelf || {});

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const ui = {
    levelLabel: document.getElementById('level-label'),
    focusBadge: document.getElementById('focus-badge'),
    switchStatus: document.getElementById('switch-status'),
    memoryStatus: document.getElementById('memory-status'),
    hintText: document.getElementById('hint-text'),
    toast: document.getElementById('toast'),
    overlay: document.getElementById('overlay'),
    overlayEyebrow: document.getElementById('overlay-eyebrow'),
    overlayTitle: document.getElementById('overlay-title'),
    overlayBody: document.getElementById('overlay-body'),
    journalList: document.getElementById('journal-list'),
    controlsHelp: document.getElementById('controls-help'),
    btnPrimary: document.getElementById('btn-primary'),
    btnSecondary: document.getElementById('btn-secondary'),
    btnRestart: document.getElementById('btn-restart'),
    btnMute: document.getElementById('btn-mute'),
    btnPause: document.getElementById('btn-pause'),
    levelButtons: Array.from(document.querySelectorAll('#level-select button')),
  };

  const keys = new Set();
  const collectedMemories = new Map();
  let currentLevelIdx = 0;
  let state = null;
  let paused = true;
  let mode = 'title'; // 'title' | 'playing' | 'paused' | 'level_clear' | 'ending'
  let lastTs = 0;
  let humanJumpQueued = false;
  let shadowJumpQueued = false;

  function loadLevel(idx) {
    currentLevelIdx = idx;
    const def = Game.LEVELS[currentLevelIdx];
    state = Game.engine.createState(def, new Set(collectedMemories.keys()));
    state.noticeText = def.hint;
    state.noticeTimer = 4.0;
    updateHud();
  }

  function updateHud() {
    if (!state) return;
    ui.levelLabel.textContent = state.levelDef.title;

    const isShadow = state.focus === 'shadow';
    ui.focusBadge.textContent = isShadow ? 'Focus: Shadow' : 'Focus: Human';
    ui.focusBadge.classList.toggle('focus-shadow', isShadow);
    ui.focusBadge.classList.toggle('focus-human', !isShadow);

    const physActive = state.physicalSwitches.filter((s) => s.active).length;
    const shadActive = state.shadowSwitches.filter((s) => s.active).length;
    const totalSwitches = state.physicalSwitches.length + state.shadowSwitches.length;
    ui.switchStatus.textContent = state.doorOpen
      ? 'Door: Unlocked'
      : `Switches: ${physActive + shadActive} / ${totalSwitches}`;

    ui.memoryStatus.textContent = `Memories: ${collectedMemories.size} / ${Game.LEVELS.length}`;
    ui.hintText.textContent = state.levelDef.hint;

    if (state.noticeTimer > 0 && state.noticeText) {
      ui.toast.hidden = false;
      ui.toast.textContent = state.noticeText;
    } else {
      ui.toast.hidden = true;
    }

    ui.levelButtons.forEach((btn) => {
      const isCurrent = Number(btn.dataset.level) === currentLevelIdx;
      btn.setAttribute('aria-current', isCurrent ? 'true' : 'false');
    });
  }

  function renderJournal() {
    if (collectedMemories.size === 0) {
      ui.journalList.hidden = true;
      return;
    }
    ui.journalList.hidden = false;
    ui.journalList.innerHTML = Array.from(collectedMemories.values())
      .map((text) => `<div>&bull; ${text}</div>`)
      .join('');
  }

  function showOverlay(nextMode) {
    mode = nextMode;
    paused = nextMode !== 'playing';
    ui.overlay.hidden = nextMode === 'playing';
    if (nextMode === 'playing') return;

    ui.controlsHelp.hidden = nextMode === 'ending';
    ui.btnSecondary.hidden = nextMode !== 'paused';
    renderJournal();

    if (nextMode === 'title') {
      ui.overlayEyebrow.textContent = '2D Cooperative Puzzle Adventure';
      ui.overlayTitle.textContent = 'My Other Self';
      ui.overlayBody.innerHTML =
        '"You are never alone, even when nobody is there."<br>Coordinate the <strong>Human</strong> and their living <strong>Shadow</strong> to unlock each exit together.';
      ui.btnPrimary.textContent = 'Begin Journey';
    } else if (nextMode === 'paused') {
      ui.overlayEyebrow.textContent = 'Paused';
      ui.overlayTitle.textContent = state.levelDef.title;
      ui.overlayBody.textContent = 'Switch between chapters, review memories, or resume your puzzle.';
      ui.btnPrimary.textContent = 'Resume';
      ui.btnSecondary.textContent = 'Restart Chapter';
    } else if (nextMode === 'level_clear') {
      ui.overlayEyebrow.textContent = 'Chamber Cleared';
      ui.overlayTitle.textContent = `${state.levelDef.title} Complete`;
      ui.overlayBody.textContent = 'Both halves reached the exit together.';
      ui.btnPrimary.textContent = 'Next Chapter';
    } else if (nextMode === 'ending') {
      const allMemories = collectedMemories.size === Game.LEVELS.length;
      ui.overlayEyebrow.textContent = allMemories ? 'Secret Ending — Complete Truth' : 'Ending A — Reunion';
      ui.overlayTitle.textContent = allMemories ? 'Two Halves, Whole' : 'Reunited';
      ui.overlayBody.textContent = allMemories
        ? `You uncovered all ${Game.LEVELS.length} Memory Fragments and remembered why the shadow walked on its own. Together, neither is incomplete again.`
        : `You reunited at the final gate (${collectedMemories.size}/${Game.LEVELS.length} Memories found). Replay chapters to uncover every hidden memory.`;
      ui.btnPrimary.textContent = 'Play Again';
    }
  }

  function handlePrimaryAction() {
    Game.audio.unlock();
    if (mode === 'title' || mode === 'paused') {
      showOverlay('playing');
    } else if (mode === 'level_clear') {
      loadLevel(currentLevelIdx + 1);
      showOverlay('playing');
    } else if (mode === 'ending') {
      loadLevel(0);
      showOverlay('playing');
    }
  }

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(code)) {
      e.preventDefault();
    }

    if (code === 'Escape') {
      if (mode === 'playing') showOverlay('paused');
      else if (mode === 'paused') showOverlay('playing');
      return;
    }

    if (mode !== 'playing') {
      if (code === 'Enter' && !e.repeat && document.activeElement?.tagName !== 'BUTTON') {
        handlePrimaryAction();
      }
      return;
    }

    if (code === 'KeyR' && !e.repeat) {
      loadLevel(currentLevelIdx);
      return;
    }
    if (code === 'Tab' && !e.repeat) {
      state.focus = state.focus === 'human' ? 'shadow' : 'human';
      Game.audio.focusSwitch(state.focus === 'shadow');
      updateHud();
      return;
    }
    if (code === 'KeyE' && !e.repeat) {
      Game.engine.interact(state);
      updateHud();
      return;
    }
    if (code === 'KeyM' && !e.repeat) {
      const muted = Game.audio.toggleMute();
      ui.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
      return;
    }

    if ((code === 'Space' || code === 'KeyW') && !e.repeat) {
      humanJumpQueued = true;
      state.focus = 'human';
    }
    if (code === 'ArrowUp' && !e.repeat) {
      shadowJumpQueued = true;
      state.focus = 'shadow';
    }
    if (code === 'KeyA' || code === 'KeyD') state.focus = 'human';
    if (code === 'ArrowLeft' || code === 'ArrowRight') state.focus = 'shadow';

    keys.add(code);
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  ui.btnPrimary.addEventListener('click', handlePrimaryAction);
  ui.btnSecondary.addEventListener('click', () => {
    loadLevel(currentLevelIdx);
    showOverlay('playing');
  });
  ui.btnRestart.addEventListener('click', () => {
    loadLevel(currentLevelIdx);
    if (mode !== 'playing') showOverlay('playing');
  });
  ui.btnPause.addEventListener('click', () => {
    showOverlay(mode === 'playing' ? 'paused' : 'playing');
  });
  ui.btnMute.addEventListener('click', () => {
    const muted = Game.audio.toggleMute();
    ui.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  });
  ui.levelButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      loadLevel(Number(btn.dataset.level));
      showOverlay('playing');
    });
  });

  function tick(ts) {
    const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
    lastTs = ts;

    if (!paused && state) {
      const humanX = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);
      const shadowX = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0);

      Game.engine.updateState(
        state,
        {
          humanX,
          humanJump: humanJumpQueued,
          shadowX,
          shadowJump: shadowJumpQueued,
        },
        dt,
        (mem) => {
          collectedMemories.set(mem.id, mem.text);
        }
      );

      humanJumpQueued = false;
      shadowJumpQueued = false;

      if (state.completed) {
        if (currentLevelIdx < Game.LEVELS.length - 1) showOverlay('level_clear');
        else showOverlay('ending');
      }

      updateHud();
    }

    if (state) Game.render(ctx, state);
    requestAnimationFrame(tick);
  }

  loadLevel(0);
  showOverlay('title');
  requestAnimationFrame(tick);
})();
