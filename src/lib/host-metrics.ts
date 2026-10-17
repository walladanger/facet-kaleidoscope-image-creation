import { createServerFn } from "@tanstack/react-start";
import type { HostMetrics } from "@/lib/host-types";

export type { CoreSample, GpuSample, HostMetrics, ThermalZone } from "@/lib/host-types";

export const readHostMetrics = createServerFn({ method: "GET" }).handler(async (): Promise<HostMetrics> => {
  const { sampleHostMetrics } = await import("@/lib/host-sample.server");
  return sampleHostMetrics();
});
