import type { ColorMode, Settings } from "@/lib/inputs";

export type DrawSample = {
  motion: "aim" | "spin";
  theta: number;
  mag: number;
  primary: number;
  alt: number;
  rate: number;
};

type Point = { x: number; y: number };

export function foldAngle(theta: number, segments: number, mirror: boolean): number {
  const slice = (Math.PI * 2) / Math.max(3, segments);
  let a = theta % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  if (!mirror) {
    return (a % slice) - slice / 2;
  }
  const doubled = slice * 2;
  const m = a % doubled;
  const local = m <= slice ? m : doubled - m;
  return local - slice / 2;
}

function colorFor(
  mode: ColorMode,
  settings: Settings,
  segment: number,
  harmonic: number,
  mag: number,
  theta: number,
): { fill: string; stroke: string } {
  const satBase = mode === "ink" ? settings.saturation * 0.22 : settings.saturation;
  let hue = settings.hue;
  if (mode === "spectrum") {
    hue = (settings.hue + (theta * 180) / Math.PI + segment * 8 + harmonic * 16) % 360;
  } else if (mode === "tide") {
    hue = (settings.hue + mag * 28 + harmonic * 7) % 360;
  } else if (mode === "split") {
    hue = (settings.hue + (segment % 2) * 180 + harmonic * 10) % 360;
  } else if (mode === "heat") {
    hue = (settings.hue + 36 - mag * 150 + harmonic * 6) % 360;
  }
  if (hue < 0) hue += 360;
  const light = mode === "ink" ? 78 - harmonic * 6 : 64 - harmonic * 5;
  const fillA = 0.34 - harmonic * 0.04;
  const strokeA = 0.9 - harmonic * 0.1;
  return {
    fill: `hsla(${hue} ${satBase}% ${light}% / ${Math.max(0.05, fillA)})`,
    stroke: `hsla(${hue} ${satBase}% ${Math.min(92, light + 8)}% / ${Math.max(0.35, strokeA)})`,
  };
}

export class Kaleidoscope {
  private ctx: CanvasRenderingContext2D;
  private field = "#0e1218";
  private width = 0;
  private height = 0;
  private dpr = 1;
  private prev: Point[] = [];
  private sm = { theta: 0, mag: 0, primary: 0, alt: 0, rate: 0 };
  private smoothReady = false;
  phase = 0;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
    if (!ctx) throw new Error("Canvas 2D is not available");
    this.ctx = ctx;
  }

  readFieldColor() {
    const value = getComputedStyle(document.documentElement).getPropertyValue("--color-bg").trim();
    if (value) this.field = value;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (width === this.width && height === this.height && dpr === this.dpr) return false;
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.canvas.width = width;
    this.canvas.height = height;
    this.prev = [];
    this.clear();
    return true;
  }

  clear() {
    const ctx = this.ctx;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = this.field;
    ctx.fillRect(0, 0, this.width, this.height);
    this.prev = [];
  }

  breakStroke() {
    this.prev = [];
    this.smoothReady = false;
  }

  render(dt: number, sample: DrawSample, settings: Settings, penScale: number) {
    const smoothed = this.follow(dt, sample, settings.smoothing);
    const ctx = this.ctx;
    const fade = 1 - Math.pow(1 - settings.fade, dt * 60);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = fade;
    ctx.fillStyle = this.field;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.globalAlpha = 1;

    const segments = settings.segments;
    const slice = (Math.PI * 2) / segments;
    const maxR = Math.min(this.width, this.height) * 0.46;
    const gain = settings.response / 8;

    if (smoothed.motion === "spin") {
      const omega = smoothed.primary * gain * 6;
      const step = omega * dt;
      const steps = Math.min(5, Math.max(1, Math.ceil(Math.abs(step) / 0.09)));
      const piece = step / steps;
      const radial = clamp01(settings.inner + (1 - settings.inner) * (0.22 + 0.78 * smoothed.alt));
      for (let s = 1; s <= steps; s += 1) {
        this.phase += piece;
        this.stamp(settings, this.phase, radial, smoothed.rate, penScale, slice, maxR, segments);
      }
      return;
    }

    const radial = clamp01(settings.inner + (1 - settings.inner) * smoothed.mag);
    this.stamp(settings, smoothed.theta, radial, smoothed.rate, penScale, slice, maxR, segments);
  }

  private follow(dt: number, sample: DrawSample, tau: number): DrawSample {
    const k = 1 - Math.exp(-dt / Math.max(0.02, tau));
    if (!this.smoothReady) {
      this.sm = {
        theta: sample.theta,
        mag: sample.mag,
        primary: sample.primary,
        alt: sample.alt,
        rate: sample.rate,
      };
      this.smoothReady = true;
    } else {
      let delta = sample.theta - this.sm.theta;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      this.sm.theta += delta * k;
      this.sm.mag += (sample.mag - this.sm.mag) * k;
      this.sm.primary += (sample.primary - this.sm.primary) * k;
      this.sm.alt += (sample.alt - this.sm.alt) * k;
      this.sm.rate += (sample.rate - this.sm.rate) * k;
    }
    return { ...sample, ...this.sm };
  }

  private stamp(
    settings: Settings,
    theta: number,
    radial: number,
    rate: number,
    penScale: number,
    slice: number,
    maxR: number,
    segments: number,
  ) {
    const ctx = this.ctx;
    const local = foldAngle(theta, segments, settings.mirror);
    const r = Math.max(1, radial * maxR);
    const harmonics = settings.harmonics;
    const cx = this.width / 2;
    const cy = this.height / 2;

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < segments; i += 1) {
      ctx.save();
      ctx.rotate(i * slice);
      if (settings.mirror && i % 2 === 1) ctx.scale(1, -1);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxR * 1.02, -slice / 2, slice / 2);
      ctx.closePath();
      ctx.clip();

      for (let h = 0; h < harmonics; h += 1) {
        const spread = (h - (harmonics - 1) / 2) * slice * 0.18;
        const ang = local + spread;
        const hr = r * (1 - h * 0.12);
        const x = Math.cos(ang) * hr;
        const y = Math.sin(ang) * hr;
        const key = i * 8 + h;
        const prev = this.prev[key];
        const paint = colorFor(settings.colorMode, settings, i, h, radial, theta);
        if (prev) {
          const dx = x - prev.x;
          const dy = y - prev.y;
          const dist = Math.hypot(dx, dy);
          if (dist > maxR * 0.42) {
            this.prev[key] = { x, y };
            continue;
          }
          if (dist < 0.35 * this.dpr) continue;
          const mx = (prev.x + x) / 2;
          const my = (prev.y + y) / 2;
          const len = dist || 1;
          const px = (-dy / len) * dist * 0.38;
          const py = (dx / len) * dist * 0.38;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.quadraticCurveTo(mx + px, my + py, x, y);
          ctx.quadraticCurveTo(mx - px, my - py, prev.x, prev.y);
          ctx.fillStyle = paint.fill;
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.quadraticCurveTo(mx + px, my + py, x, y);
          ctx.strokeStyle = paint.stroke;
          ctx.lineWidth = settings.stroke * this.dpr * penScale * (1 - h * 0.12) * (0.7 + rate * 0.6);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.stroke();
        }
        this.prev[key] = { x, y };
      }
      ctx.restore();
    }
    ctx.restore();
  }
}

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(1, Math.max(0, n));
}
