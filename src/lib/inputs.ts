export const COLOR_MODES = ["spectrum", "tide", "ink", "split", "heat"] as const;
export type ColorMode = (typeof COLOR_MODES)[number];

export const INPUTS = [
  { id: "pointer", group: "This device", label: "Pointer", blurb: "Finger or mouse position folds into the mirrors." },
  { id: "motion", group: "This device", label: "Motion", blurb: "Accelerometer. Still means the pattern rests." },
  { id: "tilt", group: "This device", label: "Tilt", blurb: "Pitch and roll aim the pattern, like the pointer." },
  { id: "accel", group: "This device", label: "Accelerometer", blurb: "Generic Sensor accelerometer vector." },
  { id: "linear", group: "This device", label: "Linear accel", blurb: "Acceleration with gravity removed, when the browser has it." },
  { id: "gyro", group: "This device", label: "Gyroscope", blurb: "Rotation rate in radians per second." },
  { id: "gravity", group: "This device", label: "Gravity", blurb: "Gravity vector aims the pattern." },
  { id: "magnet", group: "This device", label: "Magnetometer", blurb: "Magnetic field strength in microteslas." },
  { id: "light", group: "This device", label: "Ambient light", blurb: "Illuminance in lux." },
  { id: "orient", group: "This device", label: "Orientation", blurb: "Relative orientation quaternion, aimed as tilt." },
  { id: "battery", group: "This device", label: "Battery", blurb: "Charge level sets spin. Charging sets the radius." },
  { id: "network", group: "This device", label: "Network", blurb: "Downlink sets spin. Latency sets radius." },
  { id: "frame", group: "This device", label: "Frame time", blurb: "Spin rises when this view's frames actually get slow." },
  { id: "pressure", group: "This device", label: "CPU pressure", blurb: "Compute Pressure state for this device. Browsers do not give a CPU percentage." },
  { id: "heap", group: "This device", label: "JS heap", blurb: "JavaScript heap used by this tab, when reported." },
  { id: "cpu", group: "App server", label: "Server CPU", blurb: "System CPU percent sets spin. Memory percent sets radius." },
  { id: "process", group: "App server", label: "Process CPU", blurb: "This server process as a share of the machine." },
  { id: "memory", group: "App server", label: "Server memory", blurb: "RAM in use on the app server." },
  { id: "load", group: "App server", label: "Load average", blurb: "1-minute load divided by CPU count." },
  { id: "thermal", group: "App server", label: "Thermal", blurb: "First thermal zone, in Celsius, if the host exposes one." },
  { id: "gpu", group: "App server", label: "GPU util", blurb: "GPU busy percent, only if the server has a real sensor file." },
] as const;

export type InputId = (typeof INPUTS)[number]["id"];

export const HOST_INPUTS = new Set<InputId>(["cpu", "process", "memory", "load", "thermal", "gpu"]);

export function inputMeta(id: InputId) {
  return INPUTS.find((item) => item.id === id) ?? INPUTS[0];
}

export type Settings = {
  segments: number;
  colorMode: ColorMode;
  mirror: boolean;
  stroke: number;
  fade: number;
  harmonics: number;
  response: number;
  smoothing: number;
  hue: number;
  saturation: number;
  inner: number;
};

export const DEFAULT_SETTINGS: Settings = {
  segments: 12,
  colorMode: "spectrum",
  mirror: true,
  stroke: 2.4,
  fade: 0.02,
  harmonics: 3,
  response: 8,
  smoothing: 0.09,
  hue: 168,
  saturation: 58,
  inner: 0.06,
};

export function sanitizeSettings(input: Partial<Settings> | undefined): Settings {
  const s = { ...DEFAULT_SETTINGS, ...input };
  const mode = COLOR_MODES.includes(s.colorMode) ? s.colorMode : DEFAULT_SETTINGS.colorMode;
  return {
    segments: clampInt(s.segments, 3, 24),
    colorMode: mode,
    mirror: Boolean(s.mirror),
    stroke: clamp(s.stroke, 0.6, 8),
    fade: clamp(s.fade, 0.004, 0.28),
    harmonics: clampInt(s.harmonics, 1, 5),
    response: clamp(s.response, 1, 16),
    smoothing: clamp(s.smoothing, 0.02, 0.8),
    hue: ((Math.round(s.hue) % 360) + 360) % 360,
    saturation: clamp(s.saturation, 0, 100),
    inner: clamp(s.inner, 0, 0.45),
  };
}

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function clampInt(n: number, min: number, max: number): number {
  return Math.round(clamp(n, min, max));
}

export function shuffleSettings(): Settings {
  const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]!;
  return sanitizeSettings({
    segments: pick([6, 8, 10, 12, 14, 16, 18, 24]),
    colorMode: pick(COLOR_MODES),
    mirror: Math.random() > 0.15,
    stroke: 0.9 + Math.random() * 4.2,
    fade: 0.012 + Math.random() * 0.09,
    harmonics: pick([2, 3, 4, 5]),
    response: 4 + Math.random() * 10,
    smoothing: 0.04 + Math.random() * 0.22,
    hue: Math.floor(Math.random() * 360),
    saturation: 28 + Math.floor(Math.random() * 55),
    inner: Math.random() * 0.22,
  });
}
