export const MOTION_DURATIONS = {
  instant: 0.12,
  micro: 0.16,
  panel: 0.24,
  reveal: 0.42,
  fold: 0.72,
  pipelineStep: 0.34,
} as const;

export const MOTION_EASINGS = {
  editorialOut: [0.22, 1, 0.36, 1] as const,
  snappyOut: [0.16, 1, 0.3, 1] as const,
  tactileInOut: [0.4, 0, 0.2, 1] as const,
  gsapEditorialOut: "power3.out",
  gsapLinear: "none",
} as const;

export const MOTION_SPRINGS = {
  tabIndicator: { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.8 },
  drawer: { type: "spring" as const, stiffness: 380, damping: 34, mass: 0.85 },
  sticker: { type: "spring" as const, stiffness: 320, damping: 24, mass: 0.75 },
  cursor: { type: "spring" as const, stiffness: 500, damping: 38, mass: 0.5 },
} as const;

export const MOTION_STAGGER = {
  tight: 0.04,
  standard: 0.06,
  editorial: 0.08,
  maxTotal: 0.36,
} as const;
