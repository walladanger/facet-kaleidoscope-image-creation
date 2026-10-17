import os from "node:os";
import fs from "node:fs";
import type { CoreSample, GpuSample, HostMetrics, ThermalZone } from "@/lib/host-types";

export type { CoreSample, GpuSample, HostMetrics, ThermalZone };

type CpuSnap = {
  idle: number;
  total: number;
  cores: { idle: number; total: number; model: string; speed: number }[];
  at: number;
};

type ProcSnap = { user: number; system: number; at: number };

let prevCpu: CpuSnap | null = null;
let prevProc: ProcSnap | null = null;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readCpu(): CpuSnap {
  const list = os.cpus();
  let idle = 0;
  let total = 0;
  const cores = list.map((cpu) => {
    const times = cpu.times;
    const sum = times.user + times.nice + times.sys + times.idle + times.irq;
    idle += times.idle;
    total += sum;
    return { idle: times.idle, total: sum, model: cpu.model, speed: cpu.speed };
  });
  return { idle, total, cores, at: Date.now() };
}

function readProc(): ProcSnap {
  const usage = process.cpuUsage();
  return { user: usage.user, system: usage.system, at: Date.now() };
}

function percent(prevIdle: number, prevTotal: number, idle: number, total: number): number | null {
  const dTotal = total - prevTotal;
  const dIdle = idle - prevIdle;
  if (dTotal <= 0) return null;
  const used = (dTotal - dIdle) / dTotal;
  return Math.max(0, Math.min(100, used * 100));
}

function readThermal(): ThermalZone[] {
  const base = "/sys/class/thermal";
  try {
    if (!fs.existsSync(base)) return [];
    const zones = fs.readdirSync(base).filter((name) => name.startsWith("thermal_zone"));
    const out: ThermalZone[] = [];
    for (const zone of zones) {
      const tempPath = `${base}/${zone}/temp`;
      const typePath = `${base}/${zone}/type`;
      if (!fs.existsSync(tempPath)) continue;
      const milli = Number(fs.readFileSync(tempPath, "utf8").trim());
      if (!Number.isFinite(milli)) continue;
      let type = zone;
      try {
        if (fs.existsSync(typePath)) type = fs.readFileSync(typePath, "utf8").trim() || zone;
      } catch {
        type = zone;
      }
      out.push({ zone, type, celsius: milli > 1000 ? milli / 1000 : milli });
    }
    return out;
  } catch {
    return [];
  }
}

function readGpu(): GpuSample {
  const candidates = [
    "/sys/class/drm/card0/device/gpu_busy_percent",
    "/sys/class/drm/card1/device/gpu_busy_percent",
  ];
  try {
    for (const path of candidates) {
      if (!fs.existsSync(path)) continue;
      const util = Number(fs.readFileSync(path, "utf8").trim());
      if (!Number.isFinite(util)) continue;
      return {
        available: true,
        name: "DRM device",
        utilPercent: util,
        tempC: null,
        source: path,
      };
    }
  } catch (err) {
    return {
      available: false,
      reason: err instanceof Error ? err.message : "GPU probe failed",
    };
  }
  return {
    available: false,
    reason:
      "No GPU utilization sensor on this server (no drm gpu_busy_percent). Browsers do not expose a GPU percentage either; the device list shows the GPU name WebGL actually reports.",
  };
}

function build(startCpu: CpuSnap, endCpu: CpuSnap, startProc: ProcSnap, endProc: ProcSnap): HostMetrics {
  const windowMs = Math.max(1, endCpu.at - startCpu.at);
  const cores: CoreSample[] = endCpu.cores.map((core, index) => {
    const prev = startCpu.cores[index];
    return {
      model: core.model,
      speedMHz: core.speed,
      percent: prev ? percent(prev.idle, prev.total, core.idle, core.total) : null,
    };
  });
  const cpuPercent = percent(startCpu.idle, startCpu.total, endCpu.idle, endCpu.total);
  const dUser = endProc.user - startProc.user;
  const dSys = endProc.system - startProc.system;
  const elapsedMicros = (endProc.at - startProc.at) * 1000;
  let processCpuPercentOfOneCore: number | null = null;
  let processCpuPercentOfMachine: number | null = null;
  if (elapsedMicros > 0) {
    processCpuPercentOfOneCore = Math.max(0, ((dUser + dSys) / elapsedMicros) * 100);
    const n = Math.max(1, cores.length);
    processCpuPercentOfMachine = processCpuPercentOfOneCore / n;
  }
  const total = os.totalmem();
  const free = os.freemem();
  const used = Math.max(0, total - free);
  const mem = process.memoryUsage();
  const model = cores[0]?.model ?? "Unknown CPU";
  return {
    cpuPercent,
    cores,
    processCpuPercentOfMachine,
    processCpuPercentOfOneCore,
    loadavg: os.loadavg() as [number, number, number],
    memUsedBytes: used,
    memTotalBytes: total,
    memPercent: total > 0 ? (used / total) * 100 : null,
    processRss: mem.rss,
    processHeapUsed: mem.heapUsed,
    processHeapTotal: mem.heapTotal,
    uptimeSec: os.uptime(),
    platform: os.platform(),
    arch: os.arch(),
    release: os.release(),
    hostname: os.hostname(),
    cpuModel: model,
    logicalCpus: cores.length,
    sampleWindowMs: windowMs,
    thermal: readThermal(),
    gpu: readGpu(),
    note: "CPU percent is the busy share of processor time between two reads of the server's CPU counters.",
  };
}

let inflight: Promise<HostMetrics> | null = null;

export function sampleHostMetrics(): Promise<HostMetrics> {
  if (inflight) return inflight;
  inflight = measure().finally(() => {
    inflight = null;
  });
  return inflight;
}

async function measure(): Promise<HostMetrics> {
  if (!prevCpu || !prevProc) {
    prevCpu = readCpu();
    prevProc = readProc();
    await sleep(180);
  } else {
    const age = Date.now() - prevCpu.at;
    if (age < 90) await sleep(90 - age);
  }
  const startCpu = prevCpu;
  const startProc = prevProc;
  const endCpu = readCpu();
  const endProc = readProc();
  prevCpu = endCpu;
  prevProc = endProc;
  return build(startCpu, endCpu, startProc, endProc);
}
