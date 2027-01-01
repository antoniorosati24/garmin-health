export type StoryCallout = {
  label: string
  detail: string
  anchor: [number, number, number]
  side: 'left' | 'right'
}

export type StoryView = {
  id: string
  kicker: string
  title: string
  body: string
  cam: [number, number, number]
  look: [number, number, number]
  rot: [number, number, number]
  exploded: number
  stack: number
  tint: number
  hud: boolean
  callouts: StoryCallout[]
}

export const storyViews: StoryView[] = [
  {
    id: 'hero',
    kicker: 'Coming soon',
    title: 'Garmin AI Glasses',
    body: 'A sport shield with a live lens. Scroll to see how the concept is built.',
    cam: [2.15, 0.42, 6.35],
    look: [0.02, 0.02, 0.12],
    rot: [0.04, -0.38, 0],
    exploded: 0,
    stack: 0,
    tint: 0.12,
    hud: false,
    callouts: [],
  },
  {
    id: 'front',
    kicker: 'Front',
    title: 'Sport wraparound',
    body: 'A single curved shield sits close to the face, with a soft-touch frame and a low nose bridge.',
    cam: [0, 0.06, 5.15],
    look: [0, 0.0, 0.35],
    rot: [0.02, 0, 0],
    exploded: 0,
    stack: 0,
    tint: 0.16,
    hud: false,
    callouts: [
      { label: 'Wrap shield', detail: 'Wide field for running and riding', anchor: [-0.062, 0.0, 0.04], side: 'left' },
      { label: 'Bridge camera', detail: 'Optional form capture', anchor: [0.0248, -0.002, 0.08], side: 'right' },
    ],
  },
  {
    id: 'quarter',
    kicker: 'Three-quarter',
    title: 'One continuous lens line',
    body: 'The shield, hinge and temple read as one object. The curve keeps wind off the eye without a heavy rim.',
    cam: [2.85, 0.52, 5.65],
    look: [0.04, 0.02, 0.1],
    rot: [0.04, -0.34, 0],
    exploded: 0,
    stack: 0,
    tint: 0.2,
    hud: false,
    callouts: [
      { label: 'Shield curve', detail: 'Cylindrical wrap, not a flat lens', anchor: [-0.055, 0.002, 0.055], side: 'left' },
      { label: 'Metal hinge', detail: 'Temple folds on a machined joint', anchor: [0.0834, 0.0153, 0.023], side: 'right' },
    ],
  },
  {
    id: 'side',
    kicker: 'Side',
    title: 'Temple hardware',
    body: 'Each arm carries a sensor window, an open-ear speaker grille, a battery cell and charging contacts.',
    cam: [6.1, 0.24, 0.38],
    look: [0.4, 0.0, -0.22],
    rot: [0.02, -0.08, 0],
    exploded: 0,
    stack: 0,
    tint: 0.18,
    hud: false,
    callouts: [
      { label: 'Sensor window', detail: 'Heart-rate context at the temple', anchor: [0.093, 0.0156, 0.0042], side: 'left' },
      { label: 'Speaker grille', detail: 'Coach cues, ears stay open', anchor: [0.0949, 0.0136, -0.0201], side: 'right' },
      { label: 'Charge contacts', detail: 'Two contacts in the temple tip', anchor: [0.0859, -0.0071, -0.1003], side: 'right' },
    ],
  },
  {
    id: 'top',
    kicker: 'Top',
    title: 'Camera and privacy LED',
    body: 'From above, the bridge camera and the recording LED are easy to see. The LED lights only while capture is on.',
    cam: [0.55, 2.35, 4.55],
    look: [0, 0.03, 0.16],
    rot: [0.02, -0.18, 0],
    exploded: 0,
    stack: 0,
    tint: 0.14,
    hud: false,
    callouts: [
      { label: 'Privacy LED', detail: 'Visible whenever recording', anchor: [-0.0248, -0.008, 0.076], side: 'left' },
      { label: 'Form camera', detail: 'Short clips stay on device by default', anchor: [0.0248, -0.01, 0.074], side: 'right' },
    ],
  },
  {
    id: 'lens',
    kicker: 'Lens',
    title: 'Ultra-tech sport lens',
    body: 'The camera moves into the optic. An iridescent shield carries a micro-LED waveguide HUD with live metrics.',
    cam: [0.22, 0.05, 3.95],
    look: [0.03, 0.0, 0.48],
    rot: [0.02, -0.16, 0],
    exploded: 0,
    stack: 0,
    tint: 0.1,
    hud: true,
    callouts: [
      { label: 'Waveguide HUD', detail: 'Heart rate, pace, power, Body Battery', anchor: [0.012, 0.002, 0.089], side: 'left' },
      { label: 'Iridescent coat', detail: 'Mirrored sport finish with colour shift', anchor: [0.04, -0.008, 0.078], side: 'right' },
    ],
  },
  {
    id: 'tint',
    kicker: 'Adaptive tint',
    title: 'Photochromic response',
    body: 'The lens darkens as the scene brightens, then clears again. The HUD stays readable in both states.',
    cam: [0.16, 0.04, 3.9],
    look: [0.02, 0.0, 0.48],
    rot: [0, -0.05, 0],
    exploded: 0,
    stack: 0,
    tint: 0.86,
    hud: true,
    callouts: [
      { label: 'Photochromic layer', detail: 'Tint follows light, not a switch', anchor: [-0.02, 0.014, 0.078], side: 'left' },
      { label: 'HUD contrast', detail: 'Metrics stay bright on a darker lens', anchor: [0.03, 0.012, 0.076], side: 'right' },
    ],
  },
  {
    id: 'stack',
    kicker: 'Lens stack',
    title: 'Five layers, pulled apart',
    body: 'Solar charging, photochromic tint, waveguide HUD, anti-fog and an impact shield separate so each layer can be named.',
    cam: [3.15, 0.42, 5.35],
    look: [0.06, 0.0, 0.16],
    rot: [0.05, -0.58, 0],
    exploded: 0.05,
    stack: 1,
    tint: 0.32,
    hud: false,
    callouts: [
      { label: 'Solar layer', detail: 'Tops up the temple battery outdoors', anchor: [-0.012, 0.004, 0.112], side: 'left' },
      { label: 'Photochromic', detail: 'Adaptive tint', anchor: [0.028, 0.006, 0.1], side: 'right' },
      { label: 'Waveguide HUD', detail: 'Micro-LED metrics inside the optic', anchor: [-0.02, 0.0, 0.088], side: 'left' },
      { label: 'Anti-fog', detail: 'Keeps the inner face clear', anchor: [0.034, -0.002, 0.078], side: 'right' },
      { label: 'Impact shield', detail: 'Outer sport protection', anchor: [-0.028, -0.006, 0.066], side: 'left' },
    ],
  },
  {
    id: 'exploded',
    kicker: 'Exploded',
    title: 'Every module apart',
    body: 'Shield, frame, temples, camera, speakers and battery separate so each detail can be named.',
    cam: [2.35, 0.82, 8.15],
    look: [0.02, 0.0, 0.05],
    rot: [0.08, -0.36, 0],
    exploded: 1,
    stack: 0,
    tint: 0.22,
    hud: false,
    callouts: [
      { label: 'Shield', detail: 'HUD optic, not a plain lens', anchor: [0.0, 0.004, 0.154], side: 'left' },
      { label: 'Temples', detail: 'Sensors, speaker, battery, contacts', anchor: [0.146, 0.01, -0.03], side: 'right' },
      { label: 'Bridge', detail: 'Camera and privacy LED', anchor: [0.0248, 0.0402, 0.0876], side: 'right' },
    ],
  },
]
