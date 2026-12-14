(() => {
  const Game = (window.MyOtherSelf = window.MyOtherSelf || {});

  const STAGE_W = 960;
  const STAGE_H = 540;
  const GRAVITY = 1400;
  const MOVE_SPEED = 240;
  const JUMP_VEL = -560;

  const OUTER_WALLS = [
    { x: 0, y: 0, w: 24, h: STAGE_H },
    { x: STAGE_W - 24, y: 0, w: 24, h: STAGE_H },
    { x: 0, y: 0, w: STAGE_W, h: 24 },
  ];

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function cloneLevelState(levelDef, collectedIds) {
    const createActor = (pos, w, h) => ({
      x: pos.x,
      y: pos.y,
      w,
      h,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      idleTime: 0,
      walkCycle: 0,
      flashTimer: 0,
    });

    return {
      levelDef,
      focus: 'human', // 'human' | 'shadow'
      human: createActor(levelDef.humanStart, 26, 42),
      shadow: createActor(levelDef.shadowStart, 24, 40),
      boxes: levelDef.boxes.map((b) => ({ ...b, vy: 0 })),
      lamps: levelDef.lamps.map((l) => ({ ...l })),
      physicalSwitches: levelDef.physicalSwitches.map((s) => ({ ...s, active: false })),
      shadowSwitches: levelDef.shadowSwitches.map((s) => ({ ...s, active: false })),
      doorOpen: false,
      completed: false,
      time: 0,
      memoryCollected: levelDef.memory ? collectedIds.has(levelDef.memory.id) : false,
      shadowLookDir: 1,
      noticeText: '',
      noticeTimer: 0,
    };
  }

  function getActiveLightBeams(state) {
    const beams = [];
    for (const lamp of state.lamps) {
      const beam = lamp.beams[lamp.state];
      if (beam) beams.push({ ...beam, lampId: lamp.id });
    }
    return beams;
  }

  function getActiveShadowBridges(state) {
    return state.levelDef.shadowBridges.filter((bridge) => {
      const lamp = state.lamps.find((l) => l.id === bridge.requiresLampId);
      return lamp && lamp.state === bridge.darkState;
    });
  }

  function getHumanSolids(state) {
    return [
      ...OUTER_WALLS,
      ...state.levelDef.platforms,
      ...state.levelDef.shadowGates,
    ];
  }

  function getShadowSolids(state) {
    return [
      ...OUTER_WALLS,
      ...state.levelDef.platforms,
      ...getActiveShadowBridges(state),
      ...getActiveLightBeams(state),
    ];
  }

  function resolveBoxes(state, dt) {
    const staticSolids = [...OUTER_WALLS, ...state.levelDef.platforms, ...state.levelDef.shadowGates];
    for (const box of state.boxes) {
      box.vy = Math.min(box.vy + GRAVITY * dt, 900);
      box.y += box.vy * dt;
      for (const s of staticSolids) {
        if (rectsOverlap(box, s)) {
          if (box.vy > 0) {
            box.y = s.y - box.h;
            box.vy = 0;
          } else if (box.vy < 0) {
            box.y = s.y + s.h;
            box.vy = 0;
          }
        }
      }
    }
  }

  function moveActor(actor, inputX, jumpPressed, solids, boxes, canPushBoxes, dt, onBlockedByBoxOrLight) {
    actor.vx = inputX * MOVE_SPEED;
    if (inputX !== 0) {
      actor.facing = Math.sign(inputX);
      actor.idleTime = 0;
      if (actor.grounded) actor.walkCycle += dt * 10;
    } else {
      actor.idleTime += dt;
    }

    if (jumpPressed && actor.grounded) {
      actor.vy = JUMP_VEL;
      actor.grounded = false;
      Game.audio.jump(!canPushBoxes);
    }

    actor.vy = Math.min(actor.vy + GRAVITY * dt, 900);

    // Horizontal movement
    actor.x += actor.vx * dt;
    for (const s of solids) {
      if (rectsOverlap(actor, s)) {
        if (actor.vx > 0) actor.x = s.x - actor.w;
        else if (actor.vx < 0) actor.x = s.x + s.w;
        if (s.lampId && onBlockedByBoxOrLight) onBlockedByBoxOrLight('light');
      }
    }

    // Box horizontal collision (Human pushes, Shadow is blocked)
    for (const box of boxes) {
      if (!rectsOverlap(actor, box)) continue;
      if (canPushBoxes && actor.vx !== 0) {
        const pushDx = actor.vx > 0 ? actor.x + actor.w - box.x : actor.x - (box.x + box.w);
        box.x += pushDx;
        for (const s of solids) {
          if (rectsOverlap(box, s)) {
            if (pushDx > 0) box.x = s.x - box.w;
            else box.x = s.x + s.w;
          }
        }
        // Re-align Human flush against box
        if (rectsOverlap(actor, box)) {
          if (actor.vx > 0) actor.x = box.x - actor.w;
          else actor.x = box.x + box.w;
        }
      } else {
        if (actor.vx > 0) actor.x = box.x - actor.w;
        else if (actor.vx < 0) actor.x = box.x + box.w;
      }
    }

    // Vertical movement
    actor.y += actor.vy * dt;
    actor.grounded = false;
    const allVerticalSolids = [...solids, ...boxes];
    for (const s of allVerticalSolids) {
      if (rectsOverlap(actor, s)) {
        if (actor.vy > 0) {
          actor.y = s.y - actor.h;
          actor.vy = 0;
          actor.grounded = true;
        } else if (actor.vy < 0) {
          actor.y = s.y + s.h;
          actor.vy = 0;
        }
        if (s.lampId && onBlockedByBoxOrLight) onBlockedByBoxOrLight('light');
      }
    }

    if (actor.flashTimer > 0) actor.flashTimer = Math.max(0, actor.flashTimer - dt);
  }

  function keepShadowOutOfLight(state) {
    const beams = getActiveLightBeams(state);
    for (const beam of beams) {
      if (rectsOverlap(state.shadow, beam)) {
        state.shadow.x = beam.x - state.shadow.w - 4;
        if (state.shadow.x < 24) state.shadow.x = beam.x + beam.w + 4;
        state.shadow.flashTimer = 0.45;
      }
    }
  }

  function setNotice(state, text, duration = 2.4) {
    state.noticeText = text;
    state.noticeTimer = duration;
  }

  function updateSwitchesAndDoor(state) {
    const { human, shadow, boxes } = state;

    for (const sw of state.physicalSwitches) {
      const trigger = { x: sw.x, y: sw.y - 4, w: sw.w, h: sw.h + 4 };
      const wasActive = sw.active;
      sw.active = rectsOverlap(human, trigger) || boxes.some((b) => rectsOverlap(b, trigger));
      if (!wasActive && sw.active) Game.audio.switchActivated(false);
    }

    for (const sw of state.shadowSwitches) {
      const trigger = { x: sw.x, y: sw.y - 4, w: sw.w, h: sw.h + 4 };
      const wasActive = sw.active;
      sw.active = rectsOverlap(shadow, trigger);
      if (!wasActive && sw.active) Game.audio.switchActivated(true);
    }

    const allPhysical = state.physicalSwitches.every((s) => s.active);
    const allShadow = state.shadowSwitches.every((s) => s.active);
    if (!state.doorOpen && allPhysical && allShadow) {
      state.doorOpen = true;
      Game.audio.doorOpen();
      setNotice(state, 'Both switches active — the Exit Door is open!');
    }
  }

  function interact(state) {
    const nearLamp = (actor) =>
      state.lamps.find((lamp) => {
        const zone = { x: lamp.x - 24, y: lamp.y - 16, w: lamp.w + 48, h: lamp.h + 32 };
        return rectsOverlap(actor, zone);
      });

    const humanLamp = nearLamp(state.human);
    if (humanLamp) {
      humanLamp.state = (humanLamp.state + 1) % humanLamp.beams.length;
      keepShadowOutOfLight(state);
      Game.audio.lamp();
      setNotice(state, `Lamp rotated (${humanLamp.beams[humanLamp.state].label}).`, 1.8);
      return;
    }

    const shadowLamp = nearLamp(state.shadow);
    if (shadowLamp) {
      Game.audio.blocked();
      setNotice(state, 'Only the Human can operate physical lamps.', 2.0);
    }
  }

  function updateState(state, input, dt, onMemoryFound) {
    if (state.completed) return;
    state.time += dt;
    if (state.noticeTimer > 0) state.noticeTimer = Math.max(0, state.noticeTimer - dt);

    resolveBoxes(state, dt);

    const humanSolids = getHumanSolids(state);
    const shadowSolids = getShadowSolids(state);

    // Track Human obstacle feedback when touching a Shadow Gate
    const prevHumanX = state.human.x;
    moveActor(state.human, input.humanX, input.humanJump, humanSolids, state.boxes, true, dt);
    if (input.humanX !== 0 && state.human.x === prevHumanX) {
      const probe = { ...state.human, x: state.human.x + input.humanX * 4 };
      if (state.levelDef.shadowGates.some((g) => rectsOverlap(probe, g))) {
        setNotice(state, 'Shadow Gate: only the Shadow can pass through.', 1.8);
      }
    }

    moveActor(
      state.shadow,
      input.shadowX,
      input.shadowJump,
      shadowSolids,
      state.boxes,
      false,
      dt,
      (reason) => {
        if (reason === 'light' && state.shadow.flashTimer <= 0) {
          state.shadow.flashTimer = 0.45;
          Game.audio.blocked();
          setNotice(state, 'Bright light blocks the Shadow!', 2.0);
        }
      }
    );

    // Subtle idle "shadow disobedience" glance toward uncollected memory or shadow switch
    if (state.shadow.idleTime > 1.6) {
      const target =
        (!state.memoryCollected && state.levelDef.memory) || state.shadowSwitches.find((s) => !s.active);
      if (target) {
        state.shadowLookDir = target.x >= state.shadow.x ? 1 : -1;
      }
    } else {
      state.shadowLookDir = state.shadow.facing;
    }

    updateSwitchesAndDoor(state);

    // Optional Memory Fragment pickup
    const mem = state.levelDef.memory;
    if (mem && !state.memoryCollected) {
      const memBox = { x: mem.x - 14, y: mem.y - 14, w: 28, h: 28 };
      if (rectsOverlap(state.human, memBox) || rectsOverlap(state.shadow, memBox)) {
        state.memoryCollected = true;
        Game.audio.memory();
        setNotice(state, mem.text, 4.5);
        if (onMemoryFound) onMemoryFound(mem);
      }
    }

    // Exit Door completion check
    if (state.doorOpen) {
      const humanAtDoor = rectsOverlap(state.human, state.levelDef.door);
      const shadowAtDoor = rectsOverlap(state.shadow, state.levelDef.door);
      if (humanAtDoor && shadowAtDoor) {
        state.completed = true;
        Game.audio.win();
      } else if ((humanAtDoor || shadowAtDoor) && state.noticeTimer <= 0) {
        setNotice(state, 'Waiting for your other self at the Exit Door...', 1.2);
      }
    }
  }

  function getNearbyPrompt(state) {
    const zoneMatches = (actor, lamp) =>
      rectsOverlap(actor, { x: lamp.x - 24, y: lamp.y - 16, w: lamp.w + 48, h: lamp.h + 32 });
    const lamp = state.lamps.find((l) => zoneMatches(state.human, l));
    if (lamp) return { x: lamp.x + lamp.w / 2, y: lamp.y - 14, text: '[E] Rotate Lamp' };
    return null;
  }

  Game.engine = {
    STAGE_W,
    STAGE_H,
    createState: cloneLevelState,
    updateState,
    interact,
    getActiveLightBeams,
    getActiveShadowBridges,
    getNearbyPrompt,
    rectsOverlap,
  };
})();
