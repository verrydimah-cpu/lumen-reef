// The six twin tanks of the Lumen Reef aquarium. Each scene is a hand-placed
// list of props (drawn procedurally in art.js) plus the octopus's edits: the
// differences. Tank A is the prop list as authored; Tank B is the same list
// with every edit applied. Coordinates live in panel space, 576 x 500, with
// the sandy floor near y = 438. Edits are fair by design: each one changes a
// whole creature, a colour, a count, a sign, or a gauge — never a few pixels.

export const PANEL_W = 576;
export const PANEL_H = 500;
export const FLOOR_Y = 438;

// Shorthand prop constructor. Extra fields ride along in `o`:
// c1/c2 colours, n a count, txt sign text, ang a gauge needle, lit, open,
// flip (face left), eyes (octopus cameo), scarf, horn.
function p(id, kind, x, y, s, o = {}) {
  return { id, kind, x, y, s, flip: false, ...o };
}

export const SCENES = [
  {
    id: 'coral-arch',
    name: 'Coral Arch',
    sub: 'Tank 1 · the morning crowd favourite',
    seed: 1101,
    time: 170,
    palette: {
      top: '#1593b4', mid: '#0b5f82', deep: '#053a5c', sand: '#ecd29b',
      sandDark: '#d9b978', ray: 'rgba(255,244,190,0.16)', far: 'rgba(6,58,92,0.55)',
      floor: '#c9a45e',
    },
    props: [
      p('arch', 'arch', 288, 300, 1.55, { c1: '#8a6a72', c2: '#6e525e' }),
      p('coralL', 'coral', 70, 428, 1.25, { c1: '#ff7a59', c2: '#ffb199' }),
      p('coralR', 'coral', 512, 430, 1.1, { c1: '#ff5d8f', c2: '#ffa4c0', flip: true }),
      p('coralM', 'coral', 196, 442, 0.8, { c1: '#ffb347', c2: '#ffd28a' }),
      p('anemL', 'anemone', 140, 436, 1.0, { c1: '#b388ff', c2: '#e1c8ff' }),
      p('anemR', 'anemone', 448, 440, 0.9, { c1: '#4dd0c4', c2: '#b2f2ea' }),
      p('turtle', 'turtle', 330, 150, 1.15, { c1: '#3f9e63', c2: '#2b7045', n: 6 }),
      p('angel', 'angelfish', 150, 168, 1.05, { c1: '#ffd23f', c2: '#3a86ff', n: 3 }),
      p('fish1', 'fish', 452, 128, 0.95, { c1: '#ff8c42', c2: '#fff3e0', flip: true }),
      p('fish2', 'fish', 500, 196, 0.8, { c1: '#4cc9f0', c2: '#e0f7ff', flip: true }),
      p('fish3', 'fish', 92, 262, 0.85, { c1: '#f72585', c2: '#ffe0ef' }),
      p('fish4', 'fish', 424, 82, 0.7, { c1: '#80ed99', c2: '#eaffea' }),
      p('seahorse', 'seahorse', 510, 302, 1.05, { c1: '#ffb703', c2: '#fb8500', flip: true }),
      p('chest', 'chest', 288, 448, 1.05, { c1: '#8a5a2b', c2: '#ffd23f', open: false }),
      p('sign', 'sign', 288, 52, 1.0, { txt: 'CORAL ARCH', c1: '#0d4d5c', c2: '#ffe9a8' }),
      p('gauge', 'gauge', 64, 84, 0.95, { ang: -0.7, txt: 'TIDE' }),
      p('bubbles', 'bubbles', 392, 420, 1.0, { n: 4 }),
      p('star1', 'starfish', 108, 468, 0.9, { c1: '#ff9770' }),
      p('star2', 'starfish', 470, 470, 0.75, { c1: '#c77dff' }),
      p('shell1', 'shell', 206, 472, 0.85, { c1: '#ffd6e0', c2: '#ff8fab' }),
      p('rockL', 'rock', 36, 452, 1.1, { c1: '#7d8597' }),
      p('rockR', 'rock', 544, 456, 1.0, { c1: '#6c757d' }),
      p('kelpL', 'kelp', 34, 438, 0.85, { c1: '#2a9d5c' }),
      p('kelpR', 'kelp', 540, 438, 0.75, { c1: '#21824c', flip: true }),
    ],
    diffs: [
      { at: [510, 302], r: 44, label: 'The seahorse has vanished', op: { remove: 'seahorse' } },
      { at: [150, 168], r: 48, label: 'The angelfish turned violet', op: { set: ['angel', { c1: '#9b5de5', c2: '#f15bb5' }] } },
      { at: [288, 54], r: 47, label: 'The sign now misspells ARCH', op: { set: ['sign', { txt: 'CORAL ARHC' }] } },
      { at: [288, 448], r: 50, label: 'The treasure chest is open', op: { set: ['chest', { open: true }] } },
      { at: [392, 372], r: 44, label: 'More bubbles are rising', op: { set: ['bubbles', { n: 8 }] } },
      { at: [168, 466], r: 44, label: 'A crab moved in overnight', op: { add: p('crabNew', 'crab', 168, 466, 0.95, { c1: '#e63946', c2: '#ffb3ab' }) } },
      { at: [64, 84], r: 42, label: 'The tide gauge needle swung', op: { set: ['gauge', { ang: 0.85 }] } },
    ],
  },
  {
    id: 'kelp-forest',
    name: 'Kelp Forest',
    sub: 'Tank 2 · mind the tall green curtains',
    seed: 2202,
    time: 165,
    palette: {
      top: '#2a9d7a', mid: '#14705e', deep: '#083f45', sand: '#dcc98f',
      sandDark: '#c2ab6d', ray: 'rgba(220,255,200,0.15)', far: 'rgba(8,63,69,0.6)',
      floor: '#b39b58',
    },
    props: [
      p('kelp1', 'kelp', 60, 440, 1.9, { c1: '#1e7a46' }),
      p('kelp2', 'kelp', 128, 442, 1.55, { c1: '#2a9d5c', flip: true }),
      p('kelp3', 'kelp', 452, 440, 1.8, { c1: '#1e7a46', flip: true }),
      p('kelp4', 'kelp', 522, 442, 1.45, { c1: '#35b06a' }),
      p('kelp5', 'kelp', 288, 444, 1.25, { c1: '#27894f' }),
      p('eel', 'eel', 210, 372, 1.1, { c1: '#57cc99', c2: '#22577a' }),
      p('ray', 'ray', 356, 168, 1.2, { c1: '#8ecae6', c2: '#eaf6ff', flip: true }),
      p('lantern', 'lantern', 96, 120, 1.0, { lit: true, c1: '#5a4632' }),
      p('anchor', 'anchor', 388, 428, 1.15, { c1: '#5c6770' }),
      p('sign', 'sign', 288, 52, 1.0, { txt: 'KELP No. 3', c1: '#0b4f3a', c2: '#d8ffd0' }),
      p('stripes', 'fish', 168, 210, 1.0, { c1: '#ffb703', c2: '#023047', n: 3, striped: true }),
      p('fish1', 'fish', 470, 262, 0.85, { c1: '#fb8500', c2: '#fff3e0', flip: true }),
      p('fish2', 'fish', 120, 300, 0.75, { c1: '#90e0a8', c2: '#eaffea' }),
      p('turtle', 'turtle', 452, 92, 0.85, { c1: '#40916c', c2: '#1b4332', n: 5, flip: true }),
      p('urchin1', 'urchin', 240, 466, 0.9, { c1: '#3a0ca3' }),
      p('coralL', 'coral', 180, 446, 0.8, { c1: '#ff8fa3', c2: '#ffc2d1' }),
      p('anemR', 'anemone', 500, 442, 0.85, { c1: '#ffd166', c2: '#fff3b0' }),
      p('bubbles', 'bubbles', 320, 424, 0.9, { n: 5 }),
      p('shell1', 'shell', 92, 472, 0.8, { c1: '#caf0f8', c2: '#48cae4' }),
      p('rockM', 'rock', 300, 460, 0.95, { c1: '#6c757d' }),
      p('star1', 'starfish', 540, 470, 0.8, { c1: '#ff9770' }),
    ],
    diffs: [
      { at: [210, 372], r: 50, label: 'The eel slipped away', op: { remove: 'eel' } },
      { at: [414, 428], r: 52, label: 'The anchor was dragged sideways', op: { move: ['anchor', 52, 0] } },
      { at: [96, 120], r: 44, label: 'The lantern went out', op: { set: ['lantern', { lit: false }] } },
      { at: [168, 210], r: 46, label: 'The striped fish grew stripes', op: { set: ['stripes', { n: 6 }] } },
      { at: [148, 466], r: 42, label: 'A second urchin appeared', op: { add: p('urchinNew', 'urchin', 148, 466, 0.85, { c1: '#7209b7' }) } },
      { at: [288, 54], r: 47, label: 'The tank number changed', op: { set: ['sign', { txt: 'KELP No. 8' }] } },
      { at: [356, 168], r: 54, label: 'The ray turned sunset orange', op: { set: ['ray', { c1: '#ff9e5e', c2: '#ffe5d4' }] } },
    ],
  },
  {
    id: 'tidepool-nursery',
    name: 'Tidepool Nursery',
    sub: 'Tank 3 · babies, bubbles and one proud oyster',
    seed: 3303,
    time: 160,
    palette: {
      top: '#7fd8e0', mid: '#3aa7bd', deep: '#16697a', sand: '#f2dfae',
      sandDark: '#dec184', ray: 'rgba(255,255,230,0.22)', far: 'rgba(22,105,122,0.45)',
      floor: '#cdb071',
    },
    props: [
      p('rockBack', 'rock', 288, 452, 2.3, { c1: '#9a8c98' }),
      p('oyster', 'oyster', 440, 448, 1.15, { c1: '#8d6e9e', c2: '#f8edff', pearl: true }),
      p('babyT1', 'turtle', 150, 300, 0.8, { c1: '#74c69d', c2: '#2d6a4f', n: 4 }),
      p('babyT2', 'turtle', 238, 196, 0.72, { c1: '#95d5b2', c2: '#40916c', n: 3, flip: true }),
      p('crab', 'crab', 110, 458, 1.05, { c1: '#ef476f', c2: '#ffd6e0' }),
      p('starPink', 'starfish', 300, 466, 1.0, { c1: '#ff70a6' }),
      p('starGold', 'starfish', 520, 468, 0.85, { c1: '#ffb703' }),
      p('anem', 'anemone', 196, 440, 1.05, { c1: '#ff8fab', c2: '#ffe5ec' }),
      p('anem2', 'anemone', 356, 444, 0.85, { c1: '#70d6ff', c2: '#e0f7ff' }),
      p('sign', 'sign', 288, 52, 1.0, { txt: 'NURSERY →', c1: '#7a3b5e', c2: '#ffeef7' }),
      p('seahorse', 'seahorse', 492, 250, 0.85, { c1: '#ff9770', c2: '#e85d3d', flip: true }),
      p('fish1', 'fish', 96, 168, 0.8, { c1: '#ffd166', c2: '#fff8e1' }),
      p('fish2', 'fish', 404, 140, 0.75, { c1: '#06d6a0', c2: '#eafff5', flip: true }),
      p('shellSpiral', 'shell', 250, 474, 1.0, { c1: '#ffe5d9', c2: '#ff9770' }),
      p('bubbles', 'bubbles', 330, 420, 0.9, { n: 6 }),
      p('coralL', 'coral', 56, 440, 0.95, { c1: '#ff8fab', c2: '#ffc2d1' }),
      p('kelpR', 'kelp', 548, 440, 0.9, { c1: '#2a9d5c', flip: true }),
      p('gauge', 'gauge', 512, 84, 0.9, { ang: 0.3, txt: 'WARM' }),
      p('jelly', 'jelly', 160, 104, 0.8, { c1: '#ffc8dd', c2: '#ff8fab' }),
    ],
    diffs: [
      { at: [440, 448], r: 48, label: 'The pearl is gone', op: { set: ['oyster', { pearl: false }] } },
      { at: [330, 286], r: 46, label: 'A third baby turtle hatched', op: { add: p('babyT3', 'turtle', 330, 286, 0.74, { c1: '#74c69d', c2: '#2d6a4f', n: 4, flip: true }) } },
      { at: [300, 466], r: 44, label: 'The pink starfish turned blue', op: { set: ['starPink', { c1: '#4361ee' }] } },
      { at: [196, 440], r: 46, label: 'The anemone changed its wig', op: { set: ['anem', { c1: '#ffd166', c2: '#fff3b0' }] } },
      { at: [288, 54], r: 47, label: 'The arrow now points back', op: { set: ['sign', { txt: '← NURSERY' }] } },
      { at: [330, 366], r: 42, label: 'Fewer bubbles are rising', op: { set: ['bubbles', { n: 2 }] } },
      { at: [512, 84], r: 42, label: 'The warmth gauge jumped', op: { set: ['gauge', { ang: -0.95 }] } },
    ],
  },
  {
    id: 'mangrove-roots',
    name: 'Mangrove Roots',
    sub: 'Tank 4 · dusk water and hanging lanterns',
    seed: 4404,
    time: 155,
    palette: {
      top: '#d98e5f', mid: '#7a5c48', deep: '#2e4038', sand: '#c9b18a',
      sandDark: '#a98f66', ray: 'rgba(255,205,150,0.18)', far: 'rgba(46,64,56,0.65)',
      floor: '#8f7a52',
    },
    props: [
      p('roots', 'roots', 288, 470, 1.5, { c1: '#5a4030', c2: '#3d2b1f' }),
      p('frog', 'frog', 150, 268, 1.0, { c1: '#57cc5e', c2: '#eaffea' }),
      p('lanternL', 'lantern', 96, 110, 1.0, { lit: true, c1: '#4a3626' }),
      p('lanternR', 'lantern', 484, 110, 1.0, { lit: true, c1: '#4a3626' }),
      p('leaves', 'leaves', 288, 74, 1.25, { c1: '#2a9d5c', c2: '#57cc5e' }),
      p('sign', 'sign', 288, 150, 0.95, { txt: 'MANGROVE', c1: '#3d2b1f', c2: '#ffe9c4' }),
      p('fish1', 'fish', 196, 360, 0.95, { c1: '#e9c46a', c2: '#fff8e1' }),
      p('fish2', 'fish', 392, 330, 0.85, { c1: '#f4a261', c2: '#ffe8d6', flip: true }),
      p('crab', 'crab', 452, 462, 1.0, { c1: '#bc4749', c2: '#ffd6d6' }),
      p('fireflies', 'fireflies', 288, 210, 1.0, { n: 7 }),
      p('eel', 'eel', 120, 428, 0.95, { c1: '#a7c957', c2: '#386641' }),
      p('anem', 'anemone', 330, 448, 0.85, { c1: '#e07a5f', c2: '#f2cc8f' }),
      p('shell1', 'shell', 238, 474, 0.85, { c1: '#f2e8cf', c2: '#bc4749' }),
      p('bubbles', 'bubbles', 500, 420, 0.85, { n: 4 }),
      p('turtle', 'turtle', 470, 220, 0.8, { c1: '#6a994e', c2: '#386641', n: 5, flip: true }),
      p('rockL', 'rock', 44, 458, 1.0, { c1: '#6c5849' }),
      p('gauge', 'gauge', 64, 210, 0.9, { ang: -0.2, txt: 'DUSK' }),
    ],
    diffs: [
      { at: [150, 268], r: 46, label: 'The frog hopped off', op: { remove: 'frog' } },
      { at: [484, 110], r: 44, label: 'The right lantern went out', op: { set: ['lanternR', { lit: false }] } },
      { at: [288, 74], r: 56, label: 'The leaves turned autumn red', op: { set: ['leaves', { c1: '#d64533', c2: '#f4843c' }] } },
      { at: [300, 392], r: 44, label: 'A new fish joined the roots', op: { add: p('fishNew', 'fish', 300, 392, 0.9, { c1: '#4cc9f0', c2: '#e0f7ff', flip: true }) } },
      { at: [288, 150], r: 50, label: 'The sign lost a letter', op: { set: ['sign', { txt: 'MANGROVE!' }] } },
      { at: [402, 224], r: 52, label: 'More fireflies are out', op: { set: ['fireflies', { n: 14 }] } },
      { at: [64, 210], r: 42, label: 'The dusk gauge swung late', op: { set: ['gauge', { ang: 0.95 }] } },
    ],
  },
  {
    id: 'deep-trench-glow',
    name: 'Deep Trench Glow',
    sub: 'Tank 5 · nine hundred metres of dark',
    seed: 5505,
    time: 150,
    palette: {
      top: '#123a6d', mid: '#0a2450', deep: '#040d26', sand: '#3d4a6b',
      sandDark: '#2c3752', ray: 'rgba(140,200,255,0.08)', far: 'rgba(4,13,38,0.8)',
      floor: '#232f4a',
    },
    props: [
      p('vent', 'vent', 96, 452, 1.2, { c1: '#2b2d42', n: 5 }),
      p('jellyBig', 'jelly', 200, 150, 1.25, { c1: '#7bf1ff', c2: '#3a86ff' }),
      p('jellySmall', 'jelly', 470, 110, 0.85, { c1: '#ff9de2', c2: '#b5179e' }),
      p('angler', 'angler', 400, 300, 1.15, { c1: '#3d348b', c2: '#191716', lit: true, flip: true }),
      p('crystal1', 'crystal', 250, 452, 1.1, { c1: '#7bf1ff', c2: '#4361ee' }),
      p('glowAnem', 'anemone', 340, 448, 0.95, { c1: '#80ffdb', c2: '#ccfff2' }),
      p('octo', 'octoMini', 498, 404, 0.95, { c1: '#9d4edd', c2: '#e0aaff', eyes: 'open' }),
      p('sign', 'sign', 288, 52, 1.0, { txt: 'DEPTH −900 m', c1: '#0b1d3a', c2: '#9be7ff' }),
      p('fish1', 'fish', 120, 280, 0.85, { c1: '#64dfdf', c2: '#eaffff', striped: true, n: 4 }),
      p('fish2', 'fish', 300, 220, 0.75, { c1: '#ffd60a', c2: '#fffbe0', flip: true }),
      p('coralGlow', 'coral', 170, 446, 0.95, { c1: '#ff5d8f', c2: '#ffc2d4' }),
      p('gauge', 'gauge', 512, 196, 0.9, { ang: 0.55, txt: 'PRESS' }),
      p('bubbles', 'bubbles', 440, 420, 0.85, { n: 5 }),
      p('star1', 'starfish', 420, 472, 0.85, { c1: '#c77dff' }),
      p('shell1', 'shell', 60, 474, 0.8, { c1: '#caf0f8', c2: '#4361ee' }),
      p('rockR', 'rock', 548, 460, 1.05, { c1: '#2b2d42' }),
    ],
    diffs: [
      { at: [200, 150], r: 54, label: 'The big jellyfish turned magenta', op: { set: ['jellyBig', { c1: '#ff70c8', c2: '#b5179e' }] } },
      { at: [352, 252], r: 46, label: 'The anglerfish lure went dark', op: { set: ['angler', { lit: false }] } },
      { at: [150, 456], r: 44, label: 'A new crystal sprouted', op: { add: p('crystalNew', 'crystal', 150, 456, 0.9, { c1: '#ffd60a', c2: '#fb8500' }) } },
      { at: [96, 380], r: 46, label: 'The vent is bubbling harder', op: { set: ['vent', { n: 11 }] } },
      { at: [498, 404], r: 44, label: 'The little octopus fell asleep', op: { set: ['octo', { eyes: 'shut' }] } },
      { at: [288, 54], r: 47, label: 'The depth sign changed', op: { set: ['sign', { txt: 'DEPTH −600 m' }] } },
      { at: [340, 448], r: 46, label: 'The glowing anemone vanished', op: { remove: 'glowAnem' } },
      { at: [120, 280], r: 44, label: 'The striped fish lost stripes', op: { set: ['fish1', { n: 1 }] } },
    ],
  },
  {
    id: 'ice-lagoon',
    name: 'Ice Lagoon',
    sub: 'Tank 6 · the last tank before the doors open',
    seed: 6606,
    time: 145,
    palette: {
      top: '#bfe9f5', mid: '#6fc3df', deep: '#2a7ba8', sand: '#f4fbff',
      sandDark: '#d7ecf7', ray: 'rgba(255,255,255,0.28)', far: 'rgba(42,123,168,0.4)',
      floor: '#cfe8f5',
    },
    props: [
      p('berg', 'iceberg', 140, 210, 1.35, { c1: '#ffffff', c2: '#a9dcef', n: 3 }),
      p('penguin1', 'penguin', 420, 330, 1.05, { scarf: '#e63946' }),
      p('penguin2', 'penguin', 492, 344, 0.85, { scarf: '#ffd23f', flip: true }),
      p('seal', 'seal', 250, 430, 1.1, { c1: '#8d99ae', c2: '#edf2f4' }),
      p('narwhal', 'narwhal', 330, 170, 1.1, { c1: '#a9c6de', c2: '#ffffff', horn: 1 }),
      p('sign', 'sign', 288, 52, 1.0, { txt: 'ICE LAGOON', c1: '#155e7d', c2: '#eaf9ff' }),
      p('lantern', 'lantern', 64, 120, 0.95, { lit: true, c1: '#33566b' }),
      p('fish1', 'fish', 120, 360, 0.9, { c1: '#ff8c42', c2: '#fff3e0' }),
      p('fish2', 'fish', 512, 210, 0.8, { c1: '#4361ee', c2: '#e0e7ff', flip: true }),
      p('star1', 'starfish', 360, 472, 0.85, { c1: '#ff70a6' }),
      p('bubbles', 'bubbles', 200, 420, 0.9, { n: 4 }),
      p('gauge', 'gauge', 512, 96, 0.9, { ang: -0.85, txt: 'COLD' }),
      p('coralIce', 'coral', 540, 446, 0.85, { c1: '#7bf1ff', c2: '#e0fbff', flip: true }),
      p('shell1', 'shell', 70, 472, 0.8, { c1: '#ffe5ec', c2: '#ff8fab' }),
      p('jelly', 'jelly', 452, 120, 0.75, { c1: '#caf0f8', c2: '#48cae4' }),
      p('urchin', 'urchin', 300, 470, 0.8, { c1: '#5a189a' }),
    ],
    diffs: [
      { at: [420, 306], r: 44, label: 'The penguin swapped its scarf', op: { set: ['penguin1', { scarf: '#2a9d5c' }] } },
      { at: [168, 452], r: 44, label: 'A seal pup appeared', op: { add: p('pup', 'seal', 168, 456, 0.62, { c1: '#aab7c9', c2: '#ffffff' }) } },
      { at: [140, 150], r: 54, label: 'The iceberg cracked further', op: { set: ['berg', { n: 7 }] } },
      { at: [120, 360], r: 44, label: 'The orange fish turned teal', op: { set: ['fish1', { c1: '#06d6a0' }] } },
      { at: [288, 54], r: 47, label: 'The sign gained a snowflake', op: { set: ['sign', { txt: '❄ ICE LAGOON' }] } },
      { at: [64, 120], r: 42, label: 'The lantern went out', op: { set: ['lantern', { lit: false }] } },
      { at: [200, 368], r: 42, label: 'More bubbles under the ice', op: { set: ['bubbles', { n: 9 }] } },
      { at: [330, 170], r: 52, label: 'The narwhal horn grew', op: { set: ['narwhal', { horn: 1.8 }] } },
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs.length, 0);

// Build the two panels for a scene: A as authored, B with the octopus's
// edits applied. Returns fresh prop objects every call (callers may mutate).
export function buildPanels(scene) {
  const a = scene.props.map((prop) => ({ ...prop }));
  const b = scene.props.map((prop) => ({ ...prop }));
  for (const diff of scene.diffs) {
    const op = diff.op;
    if (op.remove) {
      const i = b.findIndex((prop) => prop.id === op.remove);
      if (i >= 0) b.splice(i, 1);
    } else if (op.add) {
      b.push({ ...op.add });
    } else if (op.set) {
      const [id, patch] = op.set;
      const target = b.find((prop) => prop.id === id);
      if (target) Object.assign(target, patch);
    } else if (op.move) {
      const [id, dx, dy] = op.move;
      const target = b.find((prop) => prop.id === id);
      if (target) { target.x += dx; target.y += dy; }
    }
  }
  const diffs = scene.diffs.map((d, i) => ({
    index: i, x: d.at[0], y: d.at[1], r: d.r, label: d.label,
  }));
  return { a, b, diffs };
}
