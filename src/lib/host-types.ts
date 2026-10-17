export type CoreSample = {
  model: string;
  speedMHz: number;
  percent: number | null;
};

export type ThermalZone = {
  zone: string;
  type: string;
  celsius: number;
};

export type GpuSample =
  | {
      available: true;
      name: string;
      utilPercent: number;
      tempC: number | null;
      source: string;
    }
  | {
      available: false;
      reason: string;
    };

export type HostMetrics = {
  cpuPercent: number | null;
  cores: CoreSample[];
  processCpuPercentOfMachine: number | null;
  processCpuPercentOfOneCore: number | null;
  loadavg: [number, number, number];
  memUsedBytes: number;
  memTotalBytes: number;
  memPercent: number | null;
  processRss: number;
  processHeapUsed: number;
  processHeapTotal: number;
  uptimeSec: number;
  platform: string;
  arch: string;
  release: string;
  hostname: string;
  cpuModel: string;
  logicalCpus: number;
  sampleWindowMs: number;
  thermal: ThermalZone[];
  gpu: GpuSample;
  note: string;
};
