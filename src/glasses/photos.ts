export type PhotoCallout = {
  label: string
  detail: string
  x: number
  y: number
  side: 'left' | 'right'
}

export type PhotoChapter = {
  id: string
  kicker: string
  title: string
  body: string
  image: string
  alt: string
  fit: 'contain' | 'cover'
  bleed: boolean
  hud: boolean
  callouts: PhotoCallout[]
}

export const photoChapters: PhotoChapter[] = [
  {
    id: 'hero',
    kicker: 'Coming soon',
    title: 'Garmin AI Glasses',
    body: 'A sport shield with a live lens. Scroll to see how the concept is built.',
    image: 'hero',
    alt: 'Concept render of Garmin AI Glasses in a three-quarter view, with a faint heads-up display in the lens.',
    fit: 'contain',
    bleed: true,
    hud: false,
    callouts: [],
  },
  {
    id: 'front',
    kicker: 'Front',
    title: 'Sport wraparound',
    body: 'A single curved shield sits close to the face. Cameras and privacy LEDs sit in the outer frame.',
    image: 'front',
    alt: 'Front view of the concept sport shield, with cameras and green privacy LEDs at both outer corners.',
    fit: 'contain',
    bleed: false,
    hud: false,
    callouts: [
      { label: 'Camera', detail: 'Outer frame capture', x: 0.21, y: 0.325, side: 'left' },
      { label: 'Privacy LED', detail: 'Lights only while capture is on', x: 0.198, y: 0.382, side: 'left' },
      { label: 'Camera', detail: 'Matching lens on the right', x: 0.79, y: 0.325, side: 'right' },
    ],
  },
  {
    id: 'side',
    kicker: 'Side',
    title: 'Temple hardware',
    body: 'Each arm carries a sensor window, an open-ear speaker grille and a charging tip.',
    image: 'side',
    alt: 'Side profile of the concept glasses showing the speaker grille, sensor window and charging tip.',
    fit: 'contain',
    bleed: false,
    hud: false,
    callouts: [
      { label: 'Camera', detail: 'Temple-side capture lens', x: 0.292, y: 0.275, side: 'left' },
      { label: 'Privacy LED', detail: 'Visible while recording', x: 0.298, y: 0.348, side: 'left' },
      { label: 'Speaker grille', detail: 'Coach cues, ears stay open', x: 0.45, y: 0.335, side: 'right' },
      { label: 'Sensor window', detail: 'Heart-rate context at the temple', x: 0.43, y: 0.475, side: 'right' },
      { label: 'Charging tip', detail: 'Contacts in the temple end', x: 0.772, y: 0.678, side: 'right' },
    ],
  },
  {
    id: 'lens',
    kicker: 'Lens',
    title: 'Ultra-tech sport lens',
    body: 'An iridescent shield carries a micro-LED waveguide HUD. Heart rate and pace stay in view.',
    image: 'lens-hud',
    alt: 'Macro view of the mirrored lens with a heads-up display showing heart rate and pace.',
    fit: 'cover',
    bleed: false,
    hud: true,
    callouts: [
      { label: 'Waveguide HUD', detail: 'Heart rate and pace stay in the lens', x: 0.5, y: 0.4, side: 'left' },
      { label: 'Iridescent coat', detail: 'Mirrored sport finish with colour shift', x: 0.78, y: 0.46, side: 'right' },
    ],
  },
  {
    id: 'stack',
    kicker: 'Lens stack',
    title: 'Five layers, pulled apart',
    body: 'Mirrored coating, photochromic tint, impact core, solar film, and a waveguide display with anti-fog.',
    image: 'lens-stack',
    alt: 'Exploded concept render of the five lens layers in front of the sport frame.',
    fit: 'contain',
    bleed: false,
    hud: false,
    callouts: [
      { label: 'Mirrored coating', detail: 'Outer iridescent sport finish', x: 0.26, y: 0.58, side: 'left' },
      { label: 'Photochromic tint', detail: 'Darkens as the light rises', x: 0.42, y: 0.52, side: 'left' },
      { label: 'Impact core', detail: 'Shield against grit and branches', x: 0.50, y: 0.50, side: 'right' },
      { label: 'Solar film', detail: 'Tops up the temple battery outdoors', x: 0.59, y: 0.48, side: 'right' },
      { label: 'Waveguide + anti-fog', detail: 'Display layer, inner face stays clear', x: 0.67, y: 0.47, side: 'right' },
    ],
  },
  {
    id: 'move',
    kicker: 'On the move',
    title: 'Built for the way you move',
    body: 'Pace, heart rate and the next cue stay in the lens, so a run or a ride never asks you to look down.',
    image: 'lifestyle-run',
    alt: 'Runner at sunset wearing the concept sport glasses, with a faint display visible in the lens.',
    fit: 'cover',
    bleed: true,
    hud: false,
    callouts: [],
  },
]

export function photoSrc(name: string, width: 640 | 960 | 1280, format: 'avif' | 'webp') {
  return `${import.meta.env.BASE_URL}glasses/${name}-${width}.${format}`
}

export function photoSrcSet(name: string, format: 'avif' | 'webp') {
  return ([640, 960, 1280] as const).map((width) => `${photoSrc(name, width, format)} ${width}w`).join(', ')
}
