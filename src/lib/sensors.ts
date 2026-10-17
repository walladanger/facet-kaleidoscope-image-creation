export type SensorState = "idle" | "waiting" | "live" | "unavailable" | "denied" | "needs-gesture";

export type GenericReading = {
  state: SensorState;
  reason: string;
  x: number | null;
  y: number | null;
  z: number | null;
  scalar: number | null;
  quaternion: number[] | null;
  unit: string;
};

export type ClientSnapshot = {
  pointer: {
    x: number;
    y: number;
    nx: number;
    ny: number;
    pressure: number;
    pointerType: string;
    inside: boolean;
    speed: number;
    rate: number;
  } | null;
  motion: { x: number; y: number; z: number; intensity: number; withoutGravity: boolean } | null;
  motionState: SensorState;
  motionReason: string;
  orientation: { alpha: number; beta: number; gamma: number } | null;
  orientationState: SensorState;
  orientationReason: string;
  battery: { level: number; charging: boolean; chargingTime: number | null; dischargingTime: number | null } | null;
  batteryState: SensorState;
  batteryReason: string;
  network: { downlink: number | null; rtt: number | null; effectiveType: string | null; saveData: boolean } | null;
  networkState: SensorState;
  networkReason: string;
  frameMs: number | null;
  fps: number | null;
  pressure: { state: string; source: string } | null;
  pressureState: SensorState;
  pressureReason: string;
  gpuPressure: { state: string; source: string } | null;
  gpuPressureState: SensorState;
  gpuPressureReason: string;
  heap: { used: number; total: number; limit: number } | null;
  heapState: SensorState;
  heapReason: string;
  cores: number | null;
  deviceMemoryGb: number | null;
  gpuVendor: string | null;
  gpuRenderer: string | null;
  gpuState: SensorState;
  gpuReason: string;
  screenW: number | null;
  screenH: number | null;
  dpr: number | null;
  generic: {
    accelerometer: GenericReading;
    linear: GenericReading;
    gyro: GenericReading;
    gravity: GenericReading;
    magnetometer: GenericReading;
    light: GenericReading;
    orientation: GenericReading;
  };
};

function slot(unit: string): GenericReading {
  return {
    state: "idle",
    reason: "Not checked yet",
    x: null,
    y: null,
    z: null,
    scalar: null,
    quaternion: null,
    unit,
  };
}

export function createClientSnapshot(): ClientSnapshot {
  const nav = typeof navigator === "undefined" ? null : navigator;
  return {
    pointer: null,
    motion: null,
    motionState: "idle",
    motionReason: "Not checked yet",
    orientation: null,
    orientationState: "idle",
    orientationReason: "Not checked yet",
    battery: null,
    batteryState: "idle",
    batteryReason: "",
    network: null,
    networkState: "idle",
    networkReason: "",
    frameMs: null,
    fps: null,
    pressure: null,
    pressureState: "idle",
    pressureReason: "",
    gpuPressure: null,
    gpuPressureState: "idle",
    gpuPressureReason: "",
    heap: null,
    heapState: "idle",
    heapReason: "",
    cores: nav?.hardwareConcurrency ?? null,
    deviceMemoryGb: nav ? ((nav as Navigator & { deviceMemory?: number }).deviceMemory ?? null) : null,
    gpuVendor: null,
    gpuRenderer: null,
    gpuState: "idle",
    gpuReason: "",
    screenW: null,
    screenH: null,
    dpr: null,
    generic: {
      accelerometer: slot("m/s²"),
      linear: slot("m/s²"),
      gyro: slot("rad/s"),
      gravity: slot("m/s²"),
      magnetometer: slot("µT"),
      light: slot("lux"),
      orientation: slot("quat"),
    },
  };
}

type GenericCtor = new (opts?: { frequency?: number }) => {
  start: () => void;
  stop: () => void;
  addEventListener: (type: string, fn: (ev: Event) => void) => void;
  removeEventListener: (type: string, fn: (ev: Event) => void) => void;
  x?: number;
  y?: number;
  z?: number;
  illuminance?: number;
  quaternion?: number[] | ArrayLike<number>;
};

type PressureRecord = { state?: string; source?: string };
type PressureObserverCtor = new (cb: (records: PressureRecord[]) => void) => {
  observe: (source: string, options?: { sampleInterval?: number }) => Promise<void> | void;
  disconnect: () => void;
};

const GENERIC_NAMES = [
  ["Accelerometer", "accelerometer"],
  ["LinearAccelerationSensor", "linear"],
  ["Gyroscope", "gyro"],
  ["GravitySensor", "gravity"],
  ["Magnetometer", "magnetometer"],
  ["AmbientLightSensor", "light"],
  ["RelativeOrientationSensor", "orientation"],
] as const;

export function attachSensors(
  client: ClientSnapshot,
  canvas: HTMLCanvasElement,
  onPointer: () => void,
): { destroy: () => void; requestMotion: () => Promise<void> } {
  const stops: (() => void)[] = [];
  let motionTimer = 0;
  let orientTimer = 0;
  let prevNx = 0;
  let prevNy = 0;
  let prevT = 0;

  const onPointerEvent = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const nx = rect.width > 0 ? x / (rect.width / 2) : 0;
    const ny = rect.height > 0 ? y / (rect.height / 2) : 0;
    const now = performance.now();
    const dt = prevT ? Math.max(0.008, (now - prevT) / 1000) : 0.016;
    const speed = Math.hypot(nx - prevNx, ny - prevNy) / dt;
    prevNx = nx;
    prevNy = ny;
    prevT = now;
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    client.pointer = {
      x,
      y,
      nx,
      ny,
      pressure: Number.isFinite(event.pressure) ? event.pressure : 0,
      pointerType: event.pointerType || "mouse",
      inside,
      speed,
      rate: Math.min(1, speed / 3.5),
    };
    onPointer();
  };

  canvas.addEventListener("pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    onPointerEvent(event);
    onPointer();
  });
  canvas.addEventListener("pointermove", onPointerEvent);
  window.addEventListener("pointerup", onPointerEvent);
  stops.push(() => {
    canvas.removeEventListener("pointerdown", onPointerEvent);
    canvas.removeEventListener("pointermove", onPointerEvent);
    window.removeEventListener("pointerup", onPointerEvent);
  });

  const motionEvents = window as Window & {
    DeviceMotionEvent?: { requestPermission?: () => Promise<PermissionState> };
    DeviceOrientationEvent?: { requestPermission?: () => Promise<PermissionState> };
  };

  const needsGesture =
    typeof motionEvents.DeviceMotionEvent?.requestPermission === "function" ||
    typeof motionEvents.DeviceOrientationEvent?.requestPermission === "function";

  let motionListening = false;
  let orientListening = false;

  const listenMotion = () => {
    if (motionListening) return;
    if (typeof DeviceMotionEvent === "undefined") {
      client.motionState = "unavailable";
      client.motionReason = "DeviceMotionEvent is not implemented in this browser.";
      return;
    }
    client.motionState = "waiting";
    client.motionReason = "Listening for motion. Move the device if you are on a phone.";
    const onMotion = (event: DeviceMotionEvent) => {
      const linear = event.acceleration;
      const gravity = event.accelerationIncludingGravity;
      const source = linear && linear.x != null ? linear : null;
      const fallback = gravity && gravity.x != null ? gravity : null;
      const reading = source ?? fallback;
      if (!reading || reading.x == null || reading.y == null || reading.z == null) return;
      const intensity = source
        ? Math.hypot(reading.x, reading.y, reading.z)
        : Math.abs(Math.hypot(reading.x, reading.y, reading.z) - 9.81);
      client.motion = {
        x: reading.x,
        y: reading.y,
        z: reading.z,
        intensity,
        withoutGravity: Boolean(source),
      };
      client.motionState = "live";
      client.motionReason = "";
    };
    window.addEventListener("devicemotion", onMotion);
    motionListening = true;
    stops.push(() => window.removeEventListener("devicemotion", onMotion));
    window.clearTimeout(motionTimer);
    motionTimer = window.setTimeout(() => {
      if (client.motionState === "waiting") {
        client.motionState = "unavailable";
        client.motionReason = "This device did not send motion events.";
      }
    }, 2500);
  };

  const listenOrientation = () => {
    if (orientListening) return;
    if (typeof DeviceOrientationEvent === "undefined") {
      client.orientationState = "unavailable";
      client.orientationReason = "DeviceOrientationEvent is not implemented in this browser.";
      return;
    }
    client.orientationState = "waiting";
    client.orientationReason = "Listening for tilt.";
    const onOrient = (event: DeviceOrientationEvent) => {
      if (event.beta == null || event.gamma == null) return;
      client.orientation = {
        alpha: event.alpha ?? Number.NaN,
        beta: event.beta,
        gamma: event.gamma,
      };
      client.orientationState = "live";
      client.orientationReason = "";
    };
    window.addEventListener("deviceorientation", onOrient);
    orientListening = true;
    stops.push(() => window.removeEventListener("deviceorientation", onOrient));
    window.clearTimeout(orientTimer);
    orientTimer = window.setTimeout(() => {
      if (client.orientationState === "waiting") {
        client.orientationState = "unavailable";
        client.orientationReason = "This device did not send orientation events.";
      }
    }, 2500);
  };

  if (needsGesture) {
    client.motionState = "needs-gesture";
    client.motionReason = "Tap Allow motion. iOS only releases these sensors from a tap.";
    client.orientationState = "needs-gesture";
    client.orientationReason = client.motionReason;
  } else {
    listenMotion();
    listenOrientation();
  }

  async function requestMotion() {
    try {
      const askers = [motionEvents.DeviceMotionEvent?.requestPermission, motionEvents.DeviceOrientationEvent?.requestPermission].filter(
        (fn): fn is () => Promise<PermissionState> => typeof fn === "function",
      );
      const results = await Promise.all(askers.map((ask) => ask()));
      if (results.some((result) => result !== "granted")) {
        client.motionState = "denied";
        client.orientationState = "denied";
        client.motionReason = "Permission denied. Allow motion access for this site in the browser settings, then try again.";
        client.orientationReason = client.motionReason;
        return;
      }
    } catch (err) {
      client.motionState = "denied";
      client.orientationState = "denied";
      client.motionReason = err instanceof Error ? err.message : "Motion permission failed.";
      client.orientationReason = client.motionReason;
      return;
    }
    listenMotion();
    listenOrientation();
  }

  probeBattery(client, stops);
  probeNetwork(client, stops);
  probeHeap(client);
  probeGpu(client);
  probePressure(client, stops);
  probeGeneric(client, stops);
  const onResize = () => {
    client.screenW = window.innerWidth;
    client.screenH = window.innerHeight;
    client.dpr = window.devicePixelRatio || 1;
  };
  onResize();
  window.addEventListener("resize", onResize);
  stops.push(() => window.removeEventListener("resize", onResize));

  return {
    destroy: () => {
      window.clearTimeout(motionTimer);
      window.clearTimeout(orientTimer);
      for (const stop of stops) stop();
    },
    requestMotion,
  };
}

function probeBattery(client: ClientSnapshot, stops: (() => void)[]) {
  const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManager> };
  if (typeof nav.getBattery !== "function") {
    client.batteryState = "unavailable";
    client.batteryReason = "Battery Status API is not implemented in this browser.";
    return;
  }
  client.batteryState = "waiting";
  client.batteryReason = "Requesting the battery manager.";
  void nav
    .getBattery()
    .then((battery) => {
      const read = () => {
        client.battery = {
          level: battery.level,
          charging: battery.charging,
          chargingTime: Number.isFinite(battery.chargingTime) ? battery.chargingTime : null,
          dischargingTime: Number.isFinite(battery.dischargingTime) ? battery.dischargingTime : null,
        };
        client.batteryState = "live";
        client.batteryReason = "";
      };
      read();
      battery.addEventListener("levelchange", read);
      battery.addEventListener("chargingchange", read);
      stops.push(() => {
        battery.removeEventListener("levelchange", read);
        battery.removeEventListener("chargingchange", read);
      });
    })
    .catch((err: unknown) => {
      client.batteryState = "unavailable";
      client.batteryReason = err instanceof Error ? err.message : "Battery reading failed.";
    });
}

type BatteryManager = {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
  addEventListener: (type: string, fn: () => void) => void;
  removeEventListener: (type: string, fn: () => void) => void;
};

function probeNetwork(client: ClientSnapshot, stops: (() => void)[]) {
  const nav = navigator as Navigator & { connection?: NetworkInfo };
  const connection = nav.connection;
  if (!connection) {
    client.networkState = "unavailable";
    client.networkReason = "Network Information API is not implemented in this browser.";
    return;
  }
  const read = () => {
    client.network = {
      downlink: typeof connection.downlink === "number" ? connection.downlink : null,
      rtt: typeof connection.rtt === "number" ? connection.rtt : null,
      effectiveType: connection.effectiveType ?? null,
      saveData: Boolean(connection.saveData),
    };
    client.networkState = "live";
    client.networkReason = "";
  };
  read();
  const onChange = () => read();
  connection.addEventListener?.("change", onChange);
  stops.push(() => connection.removeEventListener?.("change", onChange));
}

type NetworkInfo = {
  downlink?: number;
  rtt?: number;
  effectiveType?: string;
  saveData?: boolean;
  addEventListener?: (type: string, fn: () => void) => void;
  removeEventListener?: (type: string, fn: () => void) => void;
};

function probeHeap(client: ClientSnapshot) {
  const memory = (performance as Performance & { memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
  if (!memory) {
    client.heapState = "unavailable";
    client.heapReason = "performance.memory is not exposed. Chromium sometimes reports it; this browser does not.";
    return;
  }
  client.heap = {
    used: memory.usedJSHeapSize,
    total: memory.totalJSHeapSize,
    limit: memory.jsHeapSizeLimit,
  };
  client.heapState = "live";
  client.heapReason = "";
}

function probeGpu(client: ClientSnapshot) {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) {
      client.gpuState = "unavailable";
      client.gpuReason = "WebGL is disabled, so the GPU name cannot be read.";
      return;
    }
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (ext) {
      client.gpuVendor = String(gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) ?? "");
      client.gpuRenderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? "");
      client.gpuState = "live";
      client.gpuReason = "Unmasked WebGL renderer.";
    } else {
      client.gpuVendor = String(gl.getParameter(gl.VENDOR) ?? "");
      client.gpuRenderer = String(gl.getParameter(gl.RENDERER) ?? "");
      client.gpuState = "live";
      client.gpuReason = "The browser masked the GPU name. This is the fallback WebGL string, not a utilization.";
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch (err) {
    client.gpuState = "unavailable";
    client.gpuReason = err instanceof Error ? err.message : "WebGL probe failed.";
  }

  const gpuNav = navigator as Navigator & {
    gpu?: {
      requestAdapter: () => Promise<{
        info?: { vendor?: string; architecture?: string; device?: string; description?: string };
        requestAdapterInfo?: () => Promise<{ vendor?: string; architecture?: string; device?: string; description?: string }>;
      } | null>;
    };
  };
  const gpu = gpuNav.gpu;
  if (!gpu) return;
  void gpu
    .requestAdapter()
    .then(async (adapter) => {
      if (!adapter) return;
      const info = adapter.info ?? (await adapter.requestAdapterInfo?.());
      if (!info) return;
      const bits = [info.vendor, info.architecture, info.device, info.description].filter(Boolean).join(" · ");
      if (!bits) return;
      client.gpuReason = client.gpuRenderer ? `${client.gpuReason} WebGPU: ${bits}` : `WebGPU: ${bits}`;
    })
    .catch(() => {
      /* WebGPU is optional. A rejection is not a crash. */
    });
}

function probePressure(client: ClientSnapshot, stops: (() => void)[]) {
  const Ctor = (window as unknown as { PressureObserver?: PressureObserverCtor }).PressureObserver;
  if (!Ctor) {
    client.pressureState = "unavailable";
    client.pressureReason = "Compute Pressure API is not implemented. This browser will not report device CPU pressure, and it does not provide a CPU percentage.";
    client.gpuPressureState = "unavailable";
    client.gpuPressureReason = "No PressureObserver, so GPU pressure cannot be requested either.";
    return;
  }
  const watch = (source: "cpu" | "gpu", assign: (record: { state: string; source: string } | null, state: SensorState, reason: string) => void) => {
    try {
      const observer = new Ctor((records) => {
        const last = records[records.length - 1];
        if (!last?.state) return;
        assign({ state: last.state, source: last.source || source }, "live", "");
      });
      void Promise.resolve(observer.observe(source, { sampleInterval: 1000 })).catch((err: unknown) => {
        const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
        assign(null, "unavailable", message);
      });
      stops.push(() => observer.disconnect());
      assign(null, "waiting", `Waiting for ${source} pressure.`);
    } catch (err) {
      const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      assign(null, "unavailable", message);
    }
  };
  watch("cpu", (record, state, reason) => {
    client.pressure = record;
    client.pressureState = state;
    client.pressureReason = reason;
  });
  watch("gpu", (record, state, reason) => {
    client.gpuPressure = record;
    client.gpuPressureState = state;
    client.gpuPressureReason = reason;
  });
}

function probeGeneric(client: ClientSnapshot, stops: (() => void)[]) {
  const win = window as unknown as Record<string, GenericCtor | undefined>;
  for (const [ctorName, key] of GENERIC_NAMES) {
    const target = client.generic[key];
    const Ctor = win[ctorName];
    if (!Ctor) {
      target.state = "unavailable";
      target.reason = `${ctorName} is not implemented in this browser.`;
      continue;
    }
    try {
      const sensor = new Ctor({ frequency: 20 });
      const onReading = () => {
        if (typeof sensor.illuminance === "number") target.scalar = sensor.illuminance;
        if (typeof sensor.x === "number") target.x = sensor.x;
        if (typeof sensor.y === "number") target.y = sensor.y;
        if (typeof sensor.z === "number") target.z = sensor.z;
        if (sensor.quaternion) target.quaternion = Array.from(sensor.quaternion);
        target.state = "live";
        target.reason = ctorName;
      };
      const onError = (ev: Event) => {
        const error = (ev as Event & { error?: { name?: string; message?: string } }).error;
        target.state = error?.name === "NotAllowedError" ? "denied" : "unavailable";
        target.reason = error?.message || error?.name || `${ctorName} failed.`;
      };
      sensor.addEventListener("reading", onReading);
      sensor.addEventListener("error", onError);
      target.state = "waiting";
      target.reason = `Started ${ctorName}.`;
      sensor.start();
      stops.push(() => {
        sensor.removeEventListener("reading", onReading);
        sensor.removeEventListener("error", onError);
        try {
          sensor.stop();
        } catch {
          /* already stopped */
        }
      });
    } catch (err) {
      target.state = "unavailable";
      target.reason = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
    }
  }
}

export function refreshHeap(client: ClientSnapshot) {
  const memory = (performance as Performance & { memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
  if (!memory) return;
  client.heap = {
    used: memory.usedJSHeapSize,
    total: memory.totalJSHeapSize,
    limit: memory.jsHeapSizeLimit,
  };
  client.heapState = "live";
}
