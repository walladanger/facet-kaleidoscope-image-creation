import { formatBytes, formatFixed, formatPct } from "@/lib/format";
import type { HostMetrics } from "@/lib/host-types";
import { inputMeta, type InputId } from "@/lib/inputs";
import type { ClientSnapshot } from "@/lib/sensors";

export type DriveResult = {
  status: "live" | "waiting" | "unavailable";
  value: string;
  unit: string;
  detail: string;
  secondary: string;
  draw: null | {
    motion: "aim" | "spin";
    theta: number;
    mag: number;
    primary: number;
    alt: number;
    rate: number;
    history: number;
  };
};

const PRESSURE_SCALE: Record<string, number> = {
  nominal: 0.12,
  fair: 0.4,
  serious: 0.72,
  critical: 1,
};

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

function hypot3(x: number | null, y: number | null, z: number | null): number | null {
  if (x == null || y == null || z == null) return null;
  if (![x, y, z].every(Number.isFinite)) return null;
  return Math.hypot(x, y, z);
}

export function computeDrive(input: InputId, client: ClientSnapshot, host: HostMetrics | null, hostError: string | null, response: number): DriveResult {
  const meta = inputMeta(input);
  const waiting = (detail: string, secondary = ""): DriveResult => ({
    status: "waiting",
    value: "—",
    unit: "",
    detail,
    secondary,
    draw: null,
  });
  const blocked = (detail: string): DriveResult => ({
    status: "unavailable",
    value: "—",
    unit: "",
    detail,
    secondary: "",
    draw: null,
  });
  const spin = (primary: number, alt: number, value: string, unit: string, detail: string, secondary = ""): DriveResult => ({
    status: "live",
    value,
    unit,
    detail,
    secondary,
    draw: {
      motion: "spin",
      theta: 0,
      mag: primary,
      primary: clamp01(primary),
      alt: clamp01(alt),
      rate: clamp01(primary),
      history: clamp01(primary),
    },
  });
  const aim = (theta: number, mag: number, rate: number, value: string, unit: string, detail: string, secondary = "", history = mag): DriveResult => ({
    status: "live",
    value,
    unit,
    detail,
    secondary,
    draw: {
      motion: "aim",
      theta,
      mag: clamp01(mag * (response / 8)),
      primary: clamp01(mag),
      alt: clamp01(mag),
      rate: clamp01(rate),
      history: clamp01(history),
    },
  });

  switch (input) {
    case "pointer": {
      const p = client.pointer;
      if (!p) return waiting("Move across the field. Nothing has been drawn yet.");
      const theta = Math.atan2(p.ny, p.nx);
      const mag = Math.min(1, Math.hypot(p.nx, p.ny));
      const where = p.inside ? "Inside the field" : "Last point, pointer is outside";
      return aim(
        theta,
        mag,
        p.rate,
        `${Math.round(p.x)}, ${Math.round(p.y)}`,
        "px",
        `${where}. ${p.pointerType}.`,
        p.pointerType === "pen" ? `Pressure ${formatFixed(p.pressure, 2)}` : `Speed ${formatFixed(p.speed, 2)} /s`,
        mag,
      );
    }
    case "motion": {
      if (client.motionState === "needs-gesture") return waiting("This browser needs permission before it will send motion.");
      if (client.motionState === "denied") return blocked(client.motionReason || "Motion permission was denied.");
      if (client.motionState !== "live" || !client.motion) return blocked(client.motionReason || "No motion events from this device.");
      const m = client.motion;
      const primary = clamp01(m.intensity / 12);
      return spin(
        primary,
        primary,
        formatFixed(m.intensity, 2),
        "m/s²",
        m.withoutGravity ? "User acceleration, gravity removed." : "Change from gravity, because linear acceleration was null.",
        `x ${formatFixed(m.x, 2)}  y ${formatFixed(m.y, 2)}  z ${formatFixed(m.z, 2)}`,
      );
    }
    case "tilt": {
      if (client.orientationState === "needs-gesture") return waiting("This browser needs permission before it will send tilt.");
      if (client.orientationState === "denied") return blocked(client.orientationReason || "Orientation permission was denied.");
      if (client.orientationState !== "live" || !client.orientation) {
        return blocked(client.orientationReason || "No orientation events from this device.");
      }
      const o = client.orientation;
      const nx = clamp11(o.gamma / 40);
      const ny = clamp11(o.beta / 40);
      const mag = Math.min(1, Math.hypot(nx, ny));
      return aim(
        Math.atan2(ny, nx),
        mag,
        mag,
        `${formatFixed(o.beta, 0)}°, ${formatFixed(o.gamma, 0)}°`,
        "pitch, roll",
        "Beta is pitch, gamma is roll.",
        Number.isFinite(o.alpha) ? `Compass ${formatFixed(o.alpha, 0)}°` : "No compass heading",
        mag,
      );
    }
    case "accel":
      return vectorSpin(client.generic.accelerometer, "Accelerometer", 20);
    case "linear":
      return vectorSpin(client.generic.linear, "Linear acceleration", 12);
    case "gyro":
      return vectorSpin(client.generic.gyro, "Gyroscope", 6);
    case "gravity":
      return vectorAim(client.generic.gravity, "Gravity");
    case "magnet":
      return vectorSpin(client.generic.magnetometer, "Magnetometer", 100);
    case "light": {
      const s = client.generic.light;
      if (s.state !== "live" || s.scalar == null) return sensorBlock(s.state, s.reason, "Ambient light");
      const lux = s.scalar;
      return spin(clamp01(lux / 1000), clamp01(lux / 1000), formatFixed(lux, lux >= 100 ? 0 : 1), "lux", "Drive uses lux / 1000, capped at 1. The number is the raw reading.", s.reason);
    }
    case "orient": {
      const s = client.generic.orientation;
      if (s.state !== "live" || !s.quaternion) return sensorBlock(s.state, s.reason, "Relative orientation");
      const tilt = quatTilt(s.quaternion);
      const nx = clamp11(tilt.roll / 0.8);
      const ny = clamp11(tilt.pitch / 0.8);
      const mag = Math.min(1, Math.hypot(nx, ny));
      return aim(Math.atan2(ny, nx), mag, mag, `${formatFixed((tilt.pitch * 180) / Math.PI, 0)}°, ${formatFixed((tilt.roll * 180) / Math.PI, 0)}°`, "pitch, roll", "From the relative orientation quaternion.", s.reason, mag);
    }
    case "battery": {
      if (client.batteryState !== "live" || !client.battery) return blocked(client.batteryReason || "Battery Status API is not available in this browser.");
      const b = client.battery;
      const level = clamp01(b.level);
      const alt = b.charging ? 0.92 : 0.38;
      return spin(level, alt, formatPct(level * 100), "%", b.charging ? "Charging. Level sets spin, charging lifts the radius." : "On battery. Level sets spin.", chargingLabel(b));
    }
    case "network": {
      if (client.networkState !== "live" || !client.network) return blocked(client.networkReason || "Network Information API is not available.");
      const n = client.network;
      if (n.downlink == null && !n.effectiveType) return blocked("The browser exposed the network API but no downlink or type.");
      const primary = n.downlink != null ? clamp01(n.downlink / 10) : typeScale(n.effectiveType);
      const alt = n.rtt != null ? clamp01(1 - n.rtt / 400) : primary;
      const value = n.downlink != null ? formatFixed(n.downlink, 1) : (n.effectiveType ?? "—");
      const unit = n.downlink != null ? "Mb/s" : "";
      const detail = n.downlink != null ? "Downlink sets spin. Lower latency draws a larger radius." : "Only the connection type is available, so spin follows that category.";
      return spin(primary, alt, value, unit, detail, n.rtt != null ? `RTT ${Math.round(n.rtt)} ms${n.saveData ? " · data saver" : ""}` : n.saveData ? "Data saver on" : "");
    }
    case "frame": {
      if (client.frameMs == null) return waiting("Waiting for the first animation frame.");
      const ms = client.frameMs;
      const primary = clamp01((ms - 14) / 36);
      return spin(primary, primary, formatFixed(ms, 1), "ms", "Spin stays low while frames are near 16 ms and rises when they slow.", client.fps != null ? `${Math.round(client.fps)} fps` : "");
    }
    case "pressure": {
      if (client.pressureState !== "live" || !client.pressure) return blocked(client.pressureReason || "Compute Pressure API is not available. Browsers do not expose a raw CPU percentage for this device.");
      const state = client.pressure.state;
      const scale = PRESSURE_SCALE[state];
      if (scale == null) return blocked(`Pressure reported an unknown state “${state}”.`);
      return spin(scale, scale, state, "", "Mapped only for motion: nominal 0.12, fair 0.40, serious 0.72, critical 1. The word is the real reading.", `Source ${client.pressure.source}`);
    }
    case "heap": {
      if (client.heapState !== "live" || !client.heap) return blocked(client.heapReason || "This browser does not report the JavaScript heap.");
      const h = client.heap;
      const ratio = h.limit > 0 ? h.used / h.limit : 0;
      return spin(clamp01(ratio), clamp01(ratio), formatBytes(h.used), "used", `Of a ${formatBytes(h.limit)} limit.`, `Total ${formatBytes(h.total)}`);
    }
    case "cpu":
    case "process":
    case "memory":
    case "load":
    case "thermal":
    case "gpu":
      return hostDrive(input, host, hostError, meta.label);
    default:
      return blocked("That input is not wired.");
  }
}

function hostDrive(input: InputId, host: HostMetrics | null, hostError: string | null, label: string): DriveResult {
  if (hostError) {
    return { status: "unavailable", value: "—", unit: "", detail: hostError, secondary: "", draw: null };
  }
  if (!host) {
    return { status: "waiting", value: "—", unit: "", detail: `Reading ${label.toLowerCase()} from the app server.`, secondary: "", draw: null };
  }
  const mem = host.memPercent;
  const memAlt = mem == null ? 0.5 : clamp01(mem / 100);
  const windowNote = `Sampled over ${Math.round(host.sampleWindowMs)} ms. ${host.note}`;

  if (input === "cpu") {
    if (host.cpuPercent == null) {
      return { status: "unavailable", value: "—", unit: "", detail: "CPU counters did not advance between reads.", secondary: "", draw: null };
    }
    const primary = clamp01(host.cpuPercent / 100);
    return {
      status: "live",
      value: formatPct(host.cpuPercent),
      unit: "%",
      detail: "System CPU sets spin speed. Server memory sets radius.",
      secondary: mem == null ? windowNote : `Memory ${formatPct(mem)}% · ${windowNote}`,
      draw: { motion: "spin", theta: 0, mag: primary, primary, alt: memAlt, rate: primary, history: primary },
    };
  }
  if (input === "process") {
    const pct = host.processCpuPercentOfMachine;
    if (pct == null) return { status: "unavailable", value: "—", unit: "", detail: "Process CPU time was not available.", secondary: "", draw: null };
    const primary = clamp01(pct / 100);
    const one = host.processCpuPercentOfOneCore;
    return {
      status: "live",
      value: formatPct(pct),
      unit: "% of machine",
      detail: "Share of the whole machine used by this server process.",
      secondary: one == null ? windowNote : `${formatPct(one)}% of one core · ${windowNote}`,
      draw: { motion: "spin", theta: 0, mag: primary, primary, alt: memAlt, rate: primary, history: primary },
    };
  }
  if (input === "memory") {
    if (mem == null) return { status: "unavailable", value: "—", unit: "", detail: "Memory totals were not reported.", secondary: "", draw: null };
    const primary = clamp01(mem / 100);
    return {
      status: "live",
      value: formatPct(mem),
      unit: "%",
      detail: "RAM in use on the app server.",
      secondary: `${formatBytes(host.memUsedBytes)} of ${formatBytes(host.memTotalBytes)}`,
      draw: { motion: "spin", theta: 0, mag: primary, primary, alt: primary, rate: primary, history: primary },
    };
  }
  if (input === "load") {
    const [one, five, fifteen] = host.loadavg;
    const denom = Math.max(1, host.logicalCpus);
    const primary = clamp01(one / denom);
    return {
      status: "live",
      value: formatFixed(one, 2),
      unit: "1 min",
      detail: `Drive uses 1-minute load / ${denom} CPUs, capped at 1.`,
      secondary: `5 min ${formatFixed(five, 2)} · 15 min ${formatFixed(fifteen, 2)}`,
      draw: { motion: "spin", theta: 0, mag: primary, primary, alt: memAlt, rate: primary, history: primary },
    };
  }
  if (input === "thermal") {
    const zone = host.thermal[0];
    if (!zone) {
      return { status: "unavailable", value: "—", unit: "", detail: "No thermal zone files on this server.", secondary: "", draw: null };
    }
    const primary = clamp01((zone.celsius - 20) / 70);
    return {
      status: "live",
      value: formatFixed(zone.celsius, 1),
      unit: "°C",
      detail: `${zone.type} (${zone.zone}). Drive maps 20–90°C onto the pattern. The number is the raw temperature.`,
      secondary: host.thermal.length > 1 ? `${host.thermal.length} zones` : "",
      draw: { motion: "spin", theta: 0, mag: primary, primary, alt: primary, rate: primary, history: primary },
    };
  }
  if (!host.gpu.available) {
    return { status: "unavailable", value: "—", unit: "", detail: host.gpu.reason, secondary: "", draw: null };
  }
  const primary = clamp01(host.gpu.utilPercent / 100);
  return {
    status: "live",
    value: formatPct(host.gpu.utilPercent),
    unit: "%",
    detail: `${host.gpu.name}. Source ${host.gpu.source}.`,
    secondary: host.gpu.tempC == null ? "" : `${formatFixed(host.gpu.tempC, 0)}°C`,
    draw: { motion: "spin", theta: 0, mag: primary, primary, alt: memAlt, rate: primary, history: primary },
  };
}

type GenericSlot = ClientSnapshot["generic"][keyof ClientSnapshot["generic"]];

function sensorBlock(state: GenericSlot["state"], reason: string, label: string): DriveResult {
  if (state === "waiting" || state === "needs-gesture") {
    return { status: "waiting", value: "—", unit: "", detail: reason || `Waiting for ${label}.`, secondary: "", draw: null };
  }
  return { status: "unavailable", value: "—", unit: "", detail: reason || `${label} is not available in this browser.`, secondary: "", draw: null };
}

function vectorSpin(slot: GenericSlot, label: string, scale: number): DriveResult {
  if (slot.state !== "live") return sensorBlock(slot.state, slot.reason, label);
  const mag = hypot3(slot.x, slot.y, slot.z);
  if (mag == null) return sensorBlock("unavailable", slot.reason || `${label} did not include x, y, z.`, label);
  const primary = clamp01(mag / scale);
  return {
    status: "live",
    value: formatFixed(mag, 2),
    unit: slot.unit,
    detail: `Drive uses the vector length / ${scale}, capped at 1. The number is the raw length.`,
    secondary: `x ${formatFixed(slot.x ?? 0, 2)}  y ${formatFixed(slot.y ?? 0, 2)}  z ${formatFixed(slot.z ?? 0, 2)}`,
    draw: { motion: "spin", theta: 0, mag: primary, primary, alt: primary, rate: primary, history: primary },
  };
}

function vectorAim(slot: GenericSlot, label: string): DriveResult {
  if (slot.state !== "live") return sensorBlock(slot.state, slot.reason, label);
  if (slot.x == null || slot.y == null || slot.z == null) {
    return sensorBlock("unavailable", `${label} did not include a vector.`, label);
  }
  const nx = clamp11(slot.x / 9.8);
  const ny = clamp11(slot.y / 9.8);
  const mag = Math.min(1, Math.hypot(nx, ny));
  return {
    status: "live",
    value: formatFixed(hypot3(slot.x, slot.y, slot.z) ?? 0, 2),
    unit: slot.unit,
    detail: "The gravity vector aims the pattern.",
    secondary: `x ${formatFixed(slot.x, 2)}  y ${formatFixed(slot.y, 2)}  z ${formatFixed(slot.z, 2)}`,
    draw: {
      motion: "aim",
      theta: Math.atan2(ny, nx),
      mag,
      primary: mag,
      alt: mag,
      rate: mag,
      history: mag,
    },
  };
}

function quatTilt(q: number[]): { pitch: number; roll: number } {
  const [x, y, z, w] = q;
  const sinr = 2 * (w * x + y * z);
  const cosr = 1 - 2 * (x * x + y * y);
  const roll = Math.atan2(sinr, cosr);
  const sinp = 2 * (w * y - z * x);
  const pitch = Math.abs(sinp) >= 1 ? Math.sign(sinp) * (Math.PI / 2) : Math.asin(sinp);
  return { pitch, roll };
}

function clamp11(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(1, Math.max(-1, n));
}

function typeScale(type: string | null): number {
  if (type === "slow-2g") return 0.12;
  if (type === "2g") return 0.28;
  if (type === "3g") return 0.5;
  if (type === "4g") return 0.82;
  return 0.4;
}

function chargingLabel(b: { chargingTime: number | null; dischargingTime: number | null }): string {
  if (b.chargingTime != null && Number.isFinite(b.chargingTime)) return `Full in ${formatDuration(b.chargingTime)}`;
  if (b.dischargingTime != null && Number.isFinite(b.dischargingTime)) return `Empty in ${formatDuration(b.dischargingTime)}`;
  return "";
}

function formatDuration(seconds: number): string {
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h} h ${m % 60} min`;
}
