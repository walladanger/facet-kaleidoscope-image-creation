import type { DriveResult } from "@/lib/drive";
import type { HostMetrics } from "@/lib/host-types";
import { createClientSnapshot, type ClientSnapshot } from "@/lib/sensors";

export type ExportFormat = "png" | "jpeg" | "webp" | "copy";

export const live = {
  client: createClientSnapshot(),
  host: null as HostMetrics | null,
  hostError: null as string | null,
  hostReceivedAt: 0,
  drive: null as DriveResult | null,
  history: [] as number[],
  requestMotion: null as null | (() => Promise<void>),
  exportImage: null as null | ((format: ExportFormat) => Promise<string>),
  clear: null as null | (() => void),
};
