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
    cam: [1.7, 0.42, 5.3],
    look: [0.05, 0.02, 0.25],
    rot: [0.06, -0.28, 0],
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
    cam: [0, 0.08, 5.7],
    look: [0, 0, 0.4],
    rot: [0.02, 0, 0],
    exploded: 0,
    stack: 0,
    tint: 0.16,
    hud: false,
    callouts: [
      { label: 'Wrap shield', detail: 'Wide field for running and riding', anchor: [-0.95, 0.02, 0.62], side: 'left' },
      { label: 'Bridge camera', detail: 'Optional form capture', anchor: [0.34, 0.3, 1.08], side: 'right' },
    ],
  },
  {
    id: 'quarter',
    kicker: 'Three-quarter',
    title: 'One continuous lens line',
    body: 'The shield, hinge and temple read as one object. The curve keeps wind off the eye without a heavy rim.',
    cam: [2.6, 0.55, 6.2],
    look: [0, 0.02, 0.25],
    rot: [0.04, -0.22, 0],
    exploded: 0,
    stack: 0,
    tint: 0.2,
    hud: false,
    callouts: [
      { label: 'Shield curve', detail: 'Cylindrical wrap, not a flat lens', anchor: [-0.2, 0.08, 1.12], side: 'left' },
      { label: 'Metal hinge', detail: 'Temple folds on a machined joint', anchor: [1.18, 0.12, 0.55], side: 'right' },
    ],
  },
  {
    id: 'side',
    kicker: 'Side',
    title: 'Temple hardware',
    body: 'Each arm carries a sensor window, an open-ear speaker grille, a battery cell and charging contacts.',
    cam: [6.6, 0.28, 0.15],
    look: [0.35, 0.0, -0.35],
    rot: [0.02, -0.15, 0],
    exploded: 0,
    stack: 0,
    tint: 0.18,
    hud: false,
    callouts: [
      { label: 'Sensor window', detail: 'Heart-rate context at the temple', anchor: [1.28, 0.08, 0.02], side: 'left' },
      { label: 'Speaker grille', detail: 'Coach cues, ears stay open', anchor: [1.26, 0.0, -0.55], side: 'right' },
      { label: 'Charge contacts', detail: 'Two contacts in the temple tip', anchor: [1.02, -0.14, -1.38], side: 'right' },
    ],
  },
  {
    id: 'top',
    kicker: 'Top',
    title: 'Camera and privacy LED',
    body: 'From above, the bridge camera and the recording LED are easy to see. The LED lights only while capture is on.',
    cam: [0.15, 5.6, 2.2],
    look: [0, 0.05, 0.35],
    rot: [0.15, 0.08, 0],
    exploded: 0,
    stack: 0,
    tint: 0.14,
    hud: false,
    callouts: [
      { label: 'Form camera', detail: 'Short clips stay on device by default', anchor: [0.34, 0.3, 1.08], side: 'right' },
      { label: 'Privacy LED', detail: 'Visible whenever recording', anchor: [-0.32, 0.3, 1.08], side: 'left' },
    ],
  },
  {
    id: 'lens',
    kicker: 'Lens',
    title: 'Ultra-tech sport lens',
    body: 'The camera moves into the optic. An iridescent shield carries a micro-LED waveguide HUD with live metrics.',
    cam: [0.55, 0.04, 2.55],
    look: [0.28, 0.02, 1.02],
    rot: [0.02, -0.18, 0],
    exploded: 0,
    stack: 0,
    tint: 0.1,
    hud: true,
    callouts: [
      { label: 'Waveguide HUD', detail: 'Heart rate, pace, power, Body Battery', anchor: [0.22, 0.06, 1.14], side: 'left' },
      { label: 'Iridescent coat', detail: 'Mirrored sport finish with colour shift', anchor: [0.62, -0.08, 1.02], side: 'right' },
    ],
  },
  {
    id: 'tint',
    kicker: 'Adaptive tint',
    title: 'Photochromic response',
    body: 'The lens darkens as the scene brightens, then clears again. The HUD stays readable in both states.',
    cam: [0.28, 0.02, 2.5],
    look: [0.12, 0, 1.02],
    rot: [0, -0.06, 0],
    exploded: 0,
    stack: 0,
    tint: 0.86,
    hud: true,
    callouts: [
      { label: 'Photochromic layer', detail: 'Tint follows light, not a switch', anchor: [0.05, 0.1, 1.16], side: 'left' },
      { label: 'HUD contrast', detail: 'Metrics stay bright on a darker lens', anchor: [0.4, -0.04, 1.1], side: 'right' },
    ],
  },
  {
    id: 'stack',
    kicker: 'Lens stack',
    title: 'Five layers, pulled apart',
    body: 'Solar charging, photochromic tint, waveguide HUD, anti-fog and an impact shield separate so each layer can be named.',
    cam: [2.3, 0.45, 4.5],
    look: [0, 0.02, 0.7],
    rot: [0.08, -0.28, 0],
    exploded: 0.15,
    stack: 1,
    tint: 0.32,
    hud: false,
    callouts: [
      { label: 'Solar layer', detail: 'Tops up the temple battery outdoors', anchor: [-0.7, 0.22, 1.35], side: 'left' },
      { label: 'Photochromic', detail: 'Adaptive tint', anchor: [0.75, 0.18, 1.22], side: 'right' },
      { label: 'Waveguide HUD', detail: 'Micro-LED metrics inside the optic', anchor: [-0.55, 0.02, 1.12], side: 'left' },
      { label: 'Anti-fog', detail: 'Keeps the inner face clear', anchor: [0.7, -0.08, 0.98], side: 'right' },
      { label: 'Impact shield', detail: 'Outer sport protection', anchor: [-0.15, -0.22, 0.86], side: 'left' },
    ],
  },
  {
    id: 'exploded',
    kicker: 'Exploded',
    title: 'Every module apart',
    body: 'Shield, frame, temples, camera, speakers and battery separate so each detail can be named.',
    cam: [2.8, 1.2, 6.4],
    look: [0.15, 0, 0.05],
    rot: [0.12, -0.38, 0],
    exploded: 1,
    stack: 0,
    tint: 0.22,
    hud: false,
    callouts: [
      { label: 'Shield', detail: 'HUD optic, not a plain lens', anchor: [0, 0.05, 1.45], side: 'left' },
      { label: 'Temples', detail: 'Sensors, speaker, battery, contacts', anchor: [1.7, 0.05, -0.4], side: 'right' },
      { label: 'Bridge', detail: 'Camera and privacy LED', anchor: [0.1, 0.42, 1.15], side: 'right' },
    ],
  },
]
