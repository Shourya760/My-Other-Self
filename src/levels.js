(() => {
  const Game = (window.MyOtherSelf = window.MyOtherSelf || {});

  // Logical stage: 960x540, floor top at y = 480.
  // Outer walls are added automatically by the engine.
  Game.LEVELS = [
    {
      id: 1,
      title: 'Chapter 1 — The Awakening',
      hint: 'Push the box onto the gold plate, then send the Shadow through the violet gate.',
      humanStart: { x: 80, y: 438 },
      shadowStart: { x: 135, y: 440 },
      platforms: [
        { x: 24, y: 480, w: 912, h: 60 },
        { x: 450, y: 415, w: 140, h: 20 },
        // Divider wall: solid above and below the Shadow Gate
        { x: 590, y: 24, w: 22, h: 276 },
        { x: 590, y: 415, w: 22, h: 65 },
        // Right chamber platforms
        { x: 612, y: 415, w: 158, h: 20 },
        { x: 780, y: 350, w: 130, h: 20 },
        { x: 660, y: 285, w: 90, h: 18 },
      ],
      shadowGates: [
        { x: 590, y: 300, w: 22, h: 115 },
      ],
      shadowBridges: [],
      boxes: [
        { x: 240, y: 444, w: 36, h: 36 },
      ],
      physicalSwitches: [
        { id: 'p1', x: 360, y: 472, w: 52, h: 8 },
      ],
      shadowSwitches: [
        { id: 's1', x: 820, y: 342, w: 48, h: 8 },
      ],
      lamps: [],
      door: { x: 495, y: 345, w: 48, h: 70 },
      memory: {
        id: 'm1',
        x: 695,
        y: 250,
        text: 'Memory I: "Before the silence, there were always two sets of footsteps in the hall."',
      },
    },
    {
      id: 2,
      title: 'Chapter 2 — The Separation',
      hint: 'Human can rotate the lamp [E] to clear the light beam and solidify the Shadow Bridge.',
      humanStart: { x: 65, y: 438 },
      shadowStart: { x: 115, y: 440 },
      platforms: [
        { x: 24, y: 480, w: 912, h: 60 },
        // Left steps up to the lamp and optional memory alcove
        { x: 180, y: 415, w: 110, h: 20 },
        { x: 300, y: 345, w: 180, h: 20 },
        { x: 180, y: 280, w: 90, h: 18 },
        { x: 60, y: 230, w: 90, h: 18 },
        // Divider wall with ground-level Shadow Gate
        { x: 620, y: 24, w: 22, h: 356 },
        // Right chamber platforms
        { x: 675, y: 415, w: 75, h: 20 },
        { x: 858, y: 290, w: 78, h: 20 },
      ],
      shadowGates: [
        { x: 620, y: 380, w: 22, h: 100 },
      ],
      shadowBridges: [
        // Solid only when Lamp 0 is rotated away (state === 1)
        { x: 762, y: 355, w: 84, h: 16, requiresLampId: 'lamp1', darkState: 1 },
      ],
      boxes: [],
      physicalSwitches: [
        { id: 'p1', x: 450, y: 472, w: 52, h: 8 },
      ],
      shadowSwitches: [
        { id: 's1', x: 874, y: 282, w: 48, h: 8 },
      ],
      lamps: [
        {
          id: 'lamp1',
          x: 390,
          y: 309,
          w: 28,
          h: 36,
          state: 0, // 0 = blocks lower corridor, 1 = shines harmlessly up-left
          beams: [
            { x: 505, y: 340, w: 80, h: 140, label: 'Down-Right' },
            { x: 210, y: 24, w: 150, h: 200, label: 'Up-Left' },
          ],
        },
      ],
      door: { x: 535, y: 410, w: 48, h: 70 },
      memory: {
        id: 'm2',
        x: 95,
        y: 196,
        text: 'Memory II: "Light divided the room, yet your shadow never stopped reaching back."',
      },
    },
    {
      id: 3,
      title: 'Chapter 3 — Reunion',
      hint: 'Place the box on the plate to hold it and climb up, rotate the lamp [E], and cross the Shadow Bridge.',
      humanStart: { x: 48, y: 438 },
      shadowStart: { x: 93, y: 440 },
      platforms: [
        { x: 24, y: 480, w: 912, h: 60 },
        // Left ascent (P1 at y=362 requires stepping on the 36px box!)
        { x: 215, y: 362, w: 100, h: 20 },
        { x: 325, y: 292, w: 145, h: 20 },
        // Divider wall: solid above and below upper Shadow Gate
        { x: 470, y: 24, w: 22, h: 158 },
        { x: 470, y: 292, w: 22, h: 188 },
        // Right chamber upper route
        { x: 492, y: 292, w: 115, h: 20 },
        { x: 760, y: 175, w: 140, h: 20 },
        // Return steps from lower-right memory floor
        { x: 690, y: 415, w: 100, h: 20 },
        { x: 560, y: 350, w: 100, h: 20 },
      ],
      shadowGates: [
        { x: 470, y: 182, w: 22, h: 110 },
      ],
      shadowBridges: [
        { x: 625, y: 232, w: 115, h: 16, requiresLampId: 'lamp2', darkState: 1 },
      ],
      boxes: [
        { x: 95, y: 444, w: 36, h: 36 },
      ],
      physicalSwitches: [
        { id: 'p1', x: 145, y: 472, w: 52, h: 8 },
      ],
      shadowSwitches: [
        { id: 's1', x: 805, y: 167, w: 48, h: 8 },
      ],
      lamps: [
        {
          id: 'lamp2',
          x: 365,
          y: 256,
          w: 28,
          h: 36,
          state: 0, // 0 = blocks Shadow Gate, 1 = shines up-left away from gate
          beams: [
            { x: 395, y: 182, w: 75, h: 110, label: 'Toward Gate' },
            { x: 140, y: 24, w: 190, h: 165, label: 'Up-Left' },
          ],
        },
      ],
      door: { x: 395, y: 410, w: 48, h: 70 },
      memory: {
        id: 'm3',
        x: 860,
        y: 444,
        text: 'Memory III: "We were never two strangers. You left half of yourself behind to endure."',
      },
    },
  ];
})();
