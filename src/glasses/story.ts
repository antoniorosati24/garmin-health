export type StoryView = {
  id: string
  kicker: string
  title: string
  body: string
  cam: [number, number, number]
  rot: [number, number, number]
  exploded: number
  stack: number
  tint: number
  hud: boolean
  callouts: { label: string; detail: string; x: number; y: number; tx: number; ty: number }[]
}

export const storyViews: StoryView[] = [
  {
    id: 'front',
    kicker: '01 · Front',
    title: 'Sport wraparound',
    body: 'A wide shield sits close to the face. The frame is modelled in code for this concept, with no official product assets.',
    cam: [0, 0.12, 3.15],
    rot: [0.05, 0, 0],
    exploded: 0,
    stack: 0,
    tint: 0.15,
    hud: false,
    callouts: [
      { label: 'Wrap frame', detail: 'Stable fit for running and riding', x: 18, y: 28, tx: 42, ty: 46 },
      { label: 'Bridge camera', detail: 'Optional form capture', x: 72, y: 22, tx: 52, ty: 40 },
    ],
  },
  {
    id: 'quarter',
    kicker: '02 · Three-quarter',
    title: 'One continuous lens line',
    body: 'The three-quarter view shows how the shield, temples and sensor band read as one sport object.',
    cam: [2.1, 0.45, 2.3],
    rot: [0.08, -0.55, 0],
    exploded: 0,
    stack: 0,
    tint: 0.22,
    hud: false,
    callouts: [
      { label: 'Shield curve', detail: 'Wide field without a heavy rim', x: 16, y: 36, tx: 46, ty: 48 },
      { label: 'Temple hinge', detail: 'Sensor arm folds with the frame', x: 74, y: 58, tx: 62, ty: 52 },
    ],
  },
  {
    id: 'side',
    kicker: '03 · Side',
    title: 'Temple hardware',
    body: 'The side view exposes the temple sensors, open-ear speaker, battery cell and the action button.',
    cam: [3.2, 0.2, 0.35],
    rot: [0.02, -1.35, 0],
    exploded: 0,
    stack: 0,
    tint: 0.2,
    hud: false,
    callouts: [
      { label: 'Temple sensors', detail: 'Heart-rate context when watch fit is loose', x: 14, y: 30, tx: 48, ty: 46 },
      { label: 'Open-ear speaker', detail: 'Coach cues without blocking sound', x: 70, y: 62, tx: 58, ty: 54 },
      { label: 'Battery cell', detail: 'Multi-day endurance in the temple tip', x: 68, y: 28, tx: 72, ty: 48 },
    ],
  },
  {
    id: 'top',
    kicker: '04 · Top',
    title: 'Camera and privacy LED',
    body: 'From above, the bridge camera and the recording LED are visible. The LED lights only while capture is on.',
    cam: [0.2, 3.1, 0.8],
    rot: [0.9, 0.2, 0],
    exploded: 0,
    stack: 0,
    tint: 0.18,
    hud: false,
    callouts: [
      { label: 'Form camera', detail: 'Short clips stay on device by default', x: 62, y: 24, tx: 52, ty: 48 },
      { label: 'Privacy LED', detail: 'Visible whenever recording', x: 22, y: 30, tx: 44, ty: 46 },
    ],
  },
  {
    id: 'lens',
    kicker: '05 · Lens close-up',
    title: 'Ultra-tech sport lens',
    body: 'The camera moves into the lens. An iridescent sport optic carries a micro-LED waveguide HUD with live metrics.',
    cam: [0.15, 0.05, 1.35],
    rot: [0.02, -0.12, 0],
    exploded: 0,
    stack: 0,
    tint: 0.12,
    hud: true,
    callouts: [
      { label: 'Waveguide HUD', detail: 'Heart rate, pace, power, Body Battery', x: 14, y: 26, tx: 48, ty: 50 },
      { label: 'Iridescent coat', detail: 'Sport lens with a technical colour shift', x: 70, y: 68, tx: 56, ty: 54 },
    ],
  },
  {
    id: 'tint',
    kicker: '06 · Adaptive tint',
    title: 'Photochromic response',
    body: 'The lens darkens as the scene brightens, then clears again. The HUD stays readable in both states.',
    cam: [0.05, 0.02, 1.28],
    rot: [0, 0.05, 0],
    exploded: 0,
    stack: 0,
    tint: 0.82,
    hud: true,
    callouts: [
      { label: 'Photochromic layer', detail: 'Tint follows light, not a manual switch', x: 16, y: 34, tx: 46, ty: 50 },
      { label: 'HUD contrast', detail: 'Metrics stay bright on a darker lens', x: 68, y: 60, tx: 54, ty: 48 },
    ],
  },
  {
    id: 'stack',
    kicker: '07 · Lens stack',
    title: 'Exploded lens layers',
    body: 'The sport lens separates into labelled layers: solar charging, photochromic tint, waveguide HUD, anti-fog and impact shield.',
    cam: [1.8, 0.4, 2.8],
    rot: [0.15, -0.4, 0],
    exploded: 0.2,
    stack: 1,
    tint: 0.35,
    hud: false,
    callouts: [
      { label: 'Solar layer', detail: 'Tops up the temple battery outdoors', x: 12, y: 22, tx: 40, ty: 34 },
      { label: 'Photochromic', detail: 'Adaptive tint', x: 78, y: 30, tx: 58, ty: 40 },
      { label: 'Waveguide HUD', detail: 'Micro-LED metrics inside the optic', x: 14, y: 52, tx: 42, ty: 50 },
      { label: 'Anti-fog', detail: 'Keeps the inner face clear', x: 76, y: 62, tx: 58, ty: 58 },
      { label: 'Impact shield', detail: 'Outer sport protection', x: 18, y: 78, tx: 46, ty: 66 },
    ],
  },
  {
    id: 'exploded',
    kicker: '08 · Exploded',
    title: 'Every module apart',
    body: 'Frame, lenses, temples, camera, speakers and battery separate so each innovative detail can be named.',
    cam: [2.4, 1.1, 3.2],
    rot: [0.2, -0.45, 0],
    exploded: 1,
    stack: 0,
    tint: 0.25,
    hud: false,
    callouts: [
      { label: 'Lenses', detail: 'HUD optic, not a plain shield', x: 16, y: 28, tx: 44, ty: 42 },
      { label: 'Temples', detail: 'Sensors, speaker, battery, button', x: 74, y: 40, tx: 64, ty: 50 },
      { label: 'Bridge', detail: 'Camera and privacy LED', x: 48, y: 16, tx: 50, ty: 36 },
    ],
  },
]
