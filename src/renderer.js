(() => {
  const Game = (window.MyOtherSelf = window.MyOtherSelf || {});

  const DUST_MOTES = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 97) % 960,
    y: (i * 53) % 470,
    r: 1 + (i % 2),
    speed: 6 + (i % 5) * 3,
  }));

  function drawBackdrop(ctx, w, h, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#121327');
    grad.addColorStop(1, '#1b1930');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle distant ruins silhouettes
    ctx.fillStyle = 'rgba(42, 41, 68, 0.35)';
    [90, 270, 520, 740, 860].forEach((px, idx) => {
      const pw = 36 + (idx % 3) * 14;
      const ph = 180 + (idx % 2) * 90;
      ctx.fillRect(px, h - 60 - ph, pw, ph);
    });

    // Drifting dust motes
    ctx.fillStyle = 'rgba(235, 224, 200, 0.22)';
    for (const mote of DUST_MOTES) {
      const mx = (mote.x + time * mote.speed) % w;
      const my = mote.y + Math.sin(time + mote.x) * 6;
      ctx.beginPath();
      ctx.arc(mx, my, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawStoneRect(ctx, r) {
    ctx.fillStyle = '#33364d';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = '#4a4d6b';
    ctx.fillRect(r.x, r.y, r.w, Math.min(4, r.h));
    ctx.strokeStyle = '#232538';
    ctx.lineWidth = 1;
    ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
  }

  function drawShadowGates(ctx, gates, time) {
    for (const g of gates) {
      ctx.fillStyle = 'rgba(139, 92, 246, 0.18)';
      ctx.fillRect(g.x, g.y, g.w, g.h);

      // Barred pattern (accessible without relying on color alone)
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.7)';
      ctx.lineWidth = 2;
      ctx.strokeRect(g.x + 1, g.y + 1, g.w - 2, g.h - 2);
      for (let y = g.y + 12; y < g.y + g.h - 6; y += 18) {
        const pulse = Math.sin(time * 3 + y * 0.1) * 2;
        ctx.beginPath();
        ctx.moveTo(g.x + 4, y + pulse);
        ctx.lineTo(g.x + g.w - 4, y - pulse);
        ctx.stroke();
      }
    }
  }

  function drawShadowBridges(ctx, state) {
    const active = new Set(Game.engine.getActiveShadowBridges(state));
    for (const b of state.levelDef.shadowBridges) {
      if (active.has(b)) {
        ctx.fillStyle = '#1e1933';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#9b7bff';
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      } else {
        ctx.save();
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = 'rgba(155, 123, 255, 0.38)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
        ctx.restore();
      }
    }
  }

  function drawLightBeams(ctx, state) {
    const beams = Game.engine.getActiveLightBeams(state);
    for (const beam of beams) {
      const grad = ctx.createLinearGradient(beam.x, beam.y, beam.x, beam.y + beam.h);
      grad.addColorStop(0, 'rgba(244, 213, 123, 0.36)');
      grad.addColorStop(1, 'rgba(244, 213, 123, 0.14)');
      ctx.fillStyle = grad;
      ctx.fillRect(beam.x, beam.y, beam.w, beam.h);

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(244, 213, 123, 0.55)';
      ctx.strokeRect(beam.x + 0.5, beam.y + 0.5, beam.w - 1, beam.h - 1);
      ctx.restore();
    }
  }

  function drawLamps(ctx, lamps) {
    for (const lamp of lamps) {
      ctx.fillStyle = '#5c556e';
      ctx.fillRect(lamp.x + 10, lamp.y + 12, 8, lamp.h - 12);
      ctx.fillRect(lamp.x + 4, lamp.y + lamp.h - 5, 20, 5);

      ctx.fillStyle = '#f4d57b';
      ctx.beginPath();
      ctx.arc(lamp.x + 14, lamp.y + 11, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#332d40';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawBoxes(ctx, boxes) {
    for (const b of boxes) {
      ctx.fillStyle = '#7c5d46';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#473325';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      ctx.beginPath();
      ctx.moveTo(b.x + 4, b.y + 4);
      ctx.lineTo(b.x + b.w - 4, b.y + b.h - 4);
      ctx.stroke();
    }
  }

  function drawSwitches(ctx, state) {
    for (const sw of state.physicalSwitches) {
      const yOffset = sw.active ? 3 : 0;
      ctx.fillStyle = sw.active ? '#f4d57b' : '#9b7e56';
      ctx.fillRect(sw.x, sw.y + yOffset, sw.w, sw.h - yOffset);
    }
    for (const sw of state.shadowSwitches) {
      const yOffset = sw.active ? 3 : 0;
      ctx.fillStyle = sw.active ? '#b69cff' : '#58448c';
      ctx.fillRect(sw.x, sw.y + yOffset, sw.w, sw.h - yOffset);
      ctx.fillStyle = sw.active ? '#ffffff' : '#9b7bff';
      ctx.fillRect(sw.x + sw.w / 2 - 4, sw.y - 4 + yOffset, 8, 3);
    }
  }

  function drawDoor(ctx, state) {
    const d = state.levelDef.door;
    ctx.fillStyle = state.doorOpen ? '#201e3a' : '#2a2c42';
    ctx.fillRect(d.x, d.y, d.w, d.h);

    if (state.doorOpen) {
      const glow = ctx.createLinearGradient(d.x, d.y, d.x, d.y + d.h);
      glow.addColorStop(0, 'rgba(244, 213, 123, 0.72)');
      glow.addColorStop(1, 'rgba(155, 123, 255, 0.65)');
      ctx.fillStyle = glow;
      ctx.fillRect(d.x + 5, d.y + 5, d.w - 10, d.h - 5);
    }

    ctx.strokeStyle = state.doorOpen ? '#f4d57b' : '#565a7a';
    ctx.lineWidth = 3;
    ctx.strokeRect(d.x + 1.5, d.y + 1.5, d.w - 3, d.h - 3);

    // Twin indicator pips above door (Physical + Shadow)
    const physOn = state.physicalSwitches.every((s) => s.active);
    const shadOn = state.shadowSwitches.every((s) => s.active);
    ctx.fillStyle = physOn ? '#f4d57b' : '#3a3d57';
    ctx.beginPath();
    ctx.arc(d.x + d.w / 2 - 9, d.y - 10, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = shadOn ? '#a78bfa' : '#3a3d57';
    ctx.beginPath();
    ctx.arc(d.x + d.w / 2 + 9, d.y - 10, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMemory(ctx, state) {
    const mem = state.levelDef.memory;
    if (!mem || state.memoryCollected) return;
    const bob = Math.sin(state.time * 3) * 4;
    const cx = mem.x;
    const cy = mem.y + bob;

    ctx.save();
    ctx.fillStyle = 'rgba(110, 197, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#9f8cff';
    ctx.strokeStyle = '#9ad8ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 8, cy);
    ctx.lineTo(cx, cy + 10);
    ctx.lineTo(cx - 8, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawHuman(ctx, h, isFocused) {
    const cx = h.x + h.w / 2;
    const legSwing = h.grounded && Math.abs(h.vx) > 5 ? Math.sin(h.walkCycle) * 4 : 0;

    if (isFocused) {
      ctx.strokeStyle = 'rgba(244, 213, 123, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 6, h.y - 14);
      ctx.lineTo(cx + 6, h.y - 14);
      ctx.lineTo(cx, h.y - 6);
      ctx.closePath();
      ctx.stroke();
    }

    // Legs
    ctx.fillStyle = '#4a3b34';
    ctx.fillRect(cx - 7 + legSwing, h.y + h.h - 10, 5, 10);
    ctx.fillRect(cx + 2 - legSwing, h.y + h.h - 10, 5, 10);

    // Cloak & scarf
    ctx.fillStyle = '#b85449';
    ctx.fillRect(h.x + 2, h.y + 13, h.w - 4, h.h - 21);
    ctx.fillStyle = '#d8c2a6';
    ctx.fillRect(h.x + 4, h.y + 13, h.w - 8, 5);

    // Head
    ctx.fillStyle = '#e7cfb4';
    ctx.beginPath();
    ctx.arc(cx, h.y + 8, 8, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#241a18';
    ctx.fillRect(cx + h.facing * 3 - 1, h.y + 6, 2.5, 3);
  }

  function drawShadow(ctx, s, lookDir, isFocused, time) {
    const cx = s.x + s.w / 2;
    const floatY = Math.sin(time * 4) * 1.5;

    if (isFocused) {
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 6, s.y - 14);
      ctx.lineTo(cx + 6, s.y - 14);
      ctx.lineTo(cx, s.y - 6);
      ctx.closePath();
      ctx.stroke();
    }

    ctx.save();
    // Living shadow aura
    ctx.fillStyle = s.flashTimer > 0 ? 'rgba(244, 213, 123, 0.35)' : 'rgba(139, 92, 246, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, s.y + s.h / 2 + floatY, s.w * 0.72, s.h * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Silhouette body
    ctx.fillStyle = '#090910';
    ctx.strokeStyle = s.flashTimer > 0 ? '#f4d57b' : '#7c5cff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(s.x + 2, s.y + 10 + floatY, s.w - 4, s.h - 10, 6);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.beginPath();
    ctx.arc(cx, s.y + 9 + floatY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Expressive eyes (uses lookDir for subtle disobedience glance)
    ctx.fillStyle = '#ddd2ff';
    ctx.fillRect(cx + lookDir * 2 - 3, s.y + 7 + floatY, 2.5, 3);
    ctx.fillRect(cx + lookDir * 2 + 1.5, s.y + 7 + floatY, 2.5, 3);
    ctx.restore();
  }

  function drawPrompt(ctx, prompt) {
    if (!prompt) return;
    ctx.font = '600 12px system-ui, sans-serif';
    const padX = 8;
    const textW = ctx.measureText(prompt.text).width;
    const bx = prompt.x - textW / 2 - padX;
    const by = prompt.y - 22;
    ctx.fillStyle = 'rgba(13, 14, 26, 0.9)';
    ctx.strokeStyle = '#f4d57b';
    ctx.lineWidth = 1;
    ctx.fillRect(bx, by, textW + padX * 2, 22);
    ctx.strokeRect(bx, by, textW + padX * 2, 22);
    ctx.fillStyle = '#f4d57b';
    ctx.fillText(prompt.text, bx + padX, by + 15);
  }

  Game.render = function render(ctx, state) {
    const { STAGE_W, STAGE_H } = Game.engine;
    drawBackdrop(ctx, STAGE_W, STAGE_H, state.time);

    // Outer walls + platforms
    ctx.fillStyle = '#25273b';
    ctx.fillRect(0, 0, 24, STAGE_H);
    ctx.fillRect(STAGE_W - 24, 0, 24, STAGE_H);
    ctx.fillRect(0, 0, STAGE_W, 24);
    for (const p of state.levelDef.platforms) drawStoneRect(ctx, p);

    drawShadowBridges(ctx, state);
    drawShadowGates(ctx, state.levelDef.shadowGates, state.time);
    drawDoor(ctx, state);
    drawSwitches(ctx, state);
    drawBoxes(ctx, state.boxes);
    drawLamps(ctx, state.lamps);
    drawLightBeams(ctx, state);
    drawMemory(ctx, state);

    drawShadow(ctx, state.shadow, state.shadowLookDir, state.focus === 'shadow', state.time);
    drawHuman(ctx, state.human, state.focus === 'human');
    drawPrompt(ctx, Game.engine.getNearbyPrompt(state));
  };
})();
