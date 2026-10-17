import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  Download,
  Eraser,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
} from "lucide-react";
import { formatBytes, formatFixed, formatPct } from "@/lib/format";
import type { HostMetrics } from "@/lib/host-types";
import { COLOR_MODES, INPUTS, inputMeta, type ColorMode, type InputId } from "@/lib/inputs";
import { live, type ExportFormat } from "@/lib/live";
import type { ClientSnapshot, GenericReading, SensorState } from "@/lib/sensors";
import { useFacet } from "@/lib/store";
import type { DriveResult } from "@/lib/drive";

type Snap = {
  drive: DriveResult | null;
  history: number[];
  client: ClientSnapshot;
  host: HostMetrics | null;
  hostError: string | null;
  hostReceivedAt: number;
};

export function FacetHud() {
  const [snap, setSnap] = useState<Snap | null>(null);
  const [formats, setFormats] = useState(false);
  const settings = useFacet((state) => state.settings);
  const input = useFacet((state) => state.input);
  const frozen = useFacet((state) => state.frozen);
  const studio = useFacet((state) => state.studio);
  const readings = useFacet((state) => state.readings);
  const notice = useFacet((state) => state.notice);
  const patch = useFacet((state) => state.patch);
  const setInput = useFacet((state) => state.setInput);
  const toggleFrozen = useFacet((state) => state.toggleFrozen);
  const setStudio = useFacet((state) => state.setStudio);
  const setReadings = useFacet((state) => state.setReadings);
  const shuffle = useFacet((state) => state.shuffle);
  const resetLook = useFacet((state) => state.resetLook);
  const setNotice = useFacet((state) => state.setNotice);

  useEffect(() => {
    void useFacet.persist.rehydrate();
  }, []);

  useEffect(() => {
    const pull = () => {
      setSnap({
        drive: live.drive,
        history: live.history.slice(),
        client: structuredClone(live.client),
        host: live.host,
        hostError: live.hostError,
        hostReceivedAt: live.hostReceivedAt,
      });
    };
    pull();
    const id = window.setInterval(pull, 400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(id);
  }, [notice, setNotice]);

  const meta = inputMeta(input);
  const drive = snap?.drive;
  const status = frozen ? "Held" : drive?.status === "live" ? "Live" : drive?.status === "waiting" || !drive ? "Waiting" : "No signal";
  const showHint = (snap?.history.length ?? 0) === 0;

  async function save(format: ExportFormat) {
    try {
      if (!live.exportImage) {
        setNotice("The field is not ready yet.");
        return;
      }
      setNotice(await live.exportImage(format));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Export failed.");
    }
  }

  const groups = Array.from(new Set(INPUTS.map((item) => item.group)));

  return (
    <div className="safe-frame pointer-events-none absolute inset-0 flex flex-col justify-between">
      <header className="panel pointer-events-auto flex items-start justify-between gap-4 rounded-xl p-3">
        <div className="min-w-0">
          <p className="font-display text-xl leading-none tracking-tight text-fg">Facet</p>
          <p className="mt-1 text-xs text-muted">{meta.label}</p>
        </div>
        <div className="min-w-0 text-right">
          <p className="flex items-center justify-end gap-2 text-xs text-muted">
            <span className={`size-2 rounded-full ${status === "Live" ? "bg-accent" : "bg-muted"}`} aria-hidden />
            {status}
          </p>
          <p className="mt-1 text-xl leading-none font-medium tabular-nums text-fg">
            {drive?.value ?? "—"}
            {drive?.unit ? <span className="ml-1 text-sm font-normal text-muted">{drive.unit}</span> : null}
          </p>
        </div>
      </header>

      {showHint ? (
        <p className="pointer-events-none mx-auto max-w-sm text-center text-sm text-muted">
          {drive?.detail || meta.blurb}
        </p>
      ) : (
        <span />
      )}

      <section className="panel pointer-events-auto rounded-3xl p-4">
        {(studio || readings || formats) && (
          <div className="mb-4 max-h-[48dvh] overflow-y-auto pr-1">
            {readings && snap ? <Readings snap={snap} /> : null}
            {studio ? (
              <Studio
                settings={settings}
                onPatch={patch}
                onReset={resetLook}
                onClear={() => live.clear?.()}
                onSave={(format) => void save(format)}
              />
            ) : null}
            {formats && !studio ? (
              <div className="mb-3 flex flex-wrap gap-2">
                <TextButton onClick={() => void save("png")}>PNG</TextButton>
                <TextButton onClick={() => void save("jpeg")}>JPEG</TextButton>
                <TextButton onClick={() => void save("webp")}>WebP</TextButton>
                <TextButton onClick={() => void save("copy")}>Copy</TextButton>
              </div>
            ) : null}
          </div>
        )}

        <label className="grid gap-1">
          <span className="text-xs text-muted">Input</span>
          <select
            className="h-11 w-full rounded-lg border border-fg/15 bg-bg px-3 text-sm text-fg"
            value={input}
            onChange={(event) => setInput(event.target.value as InputId)}
          >
            {groups.map((group) => (
              <optgroup key={group} label={group}>
                {INPUTS.filter((item) => item.group === group).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <p className="mt-2 text-xs text-muted">{drive?.status === "live" ? drive.detail : meta.blurb}</p>
        {drive?.secondary ? <p className="mt-1 text-xs text-muted tabular-nums">{drive.secondary}</p> : null}
        <Spark values={snap?.history ?? []} />
        {notice ? <p className="mt-2 text-xs text-accent">{notice}</p> : null}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <IconButton label="Fewer segments" onClick={() => patch({ segments: settings.segments - 1 })}>
            <Minus className="size-4" />
          </IconButton>
          <span className="min-w-8 text-center text-sm tabular-nums text-fg">{settings.segments}</span>
          <IconButton label="More segments" onClick={() => patch({ segments: settings.segments + 1 })}>
            <Plus className="size-4" />
          </IconButton>
          <button
            type="button"
            className="h-11 rounded-lg border border-fg/15 px-3 text-sm text-fg"
            onClick={() => {
              const index = COLOR_MODES.indexOf(settings.colorMode);
              const next = COLOR_MODES[(index + 1) % COLOR_MODES.length] ?? "spectrum";
              patch({ colorMode: next });
            }}
          >
            {labelMode(settings.colorMode)}
          </button>
          <IconButton label={frozen ? "Resume" : "Freeze frame"} pressed={frozen} onClick={toggleFrozen}>
            {frozen ? <Play className="size-4" /> : <Pause className="size-4" />}
          </IconButton>
          <IconButton label="Shuffle look" onClick={shuffle}>
            <Shuffle className="size-4" />
          </IconButton>
          <IconButton label="Export formats" pressed={formats} onClick={() => setFormats((open) => !open)}>
            <Download className="size-4" />
          </IconButton>
          <IconButton label={readings ? "Hide readings" : "Show readings"} pressed={readings} onClick={() => setReadings(!readings)}>
            <Activity className="size-4" />
          </IconButton>
          <IconButton label={studio ? "Hide controls" : "More controls"} pressed={studio} onClick={() => setStudio(!studio)}>
            <SlidersHorizontal className="size-4" />
          </IconButton>
        </div>
      </section>
    </div>
  );
}

function Studio({
  settings,
  onPatch,
  onReset,
  onClear,
  onSave,
}: {
  settings: ReturnType<typeof useFacet.getState>["settings"];
  onPatch: (partial: Partial<typeof settings>) => void;
  onReset: () => void;
  onClear: () => void;
  onSave: (format: ExportFormat) => void;
}) {
  return (
    <div className="mb-4 grid gap-3">
      <div className="flex flex-wrap gap-2">
        {COLOR_MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={settings.colorMode === mode}
            className={`h-11 rounded-lg px-3 text-sm ${settings.colorMode === mode ? "bg-accent text-bg" : "border border-fg/15 text-fg"}`}
            onClick={() => onPatch({ colorMode: mode })}
          >
            {labelMode(mode)}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {[6, 8, 12, 16, 24].map((count) => (
          <button
            key={count}
            type="button"
            aria-pressed={settings.segments === count}
            className={`h-11 min-w-11 rounded-lg px-3 text-sm tabular-nums ${settings.segments === count ? "bg-accent text-bg" : "border border-fg/15 text-fg"}`}
            onClick={() => onPatch({ segments: count })}
          >
            {count}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={settings.mirror}
          className={`h-11 rounded-lg px-3 text-sm ${settings.mirror ? "bg-accent text-bg" : "border border-fg/15 text-fg"}`}
          onClick={() => onPatch({ mirror: !settings.mirror })}
        >
          {settings.mirror ? "Mirror on" : "Mirror off"}
        </button>
      </div>
      <Slider label="Stroke" min={0.6} max={8} step={0.1} value={settings.stroke} display={settings.stroke.toFixed(1)} onChange={(stroke) => onPatch({ stroke })} />
      <Slider label="Fade" min={0.004} max={0.28} step={0.002} value={settings.fade} display={settings.fade.toFixed(3)} onChange={(fade) => onPatch({ fade })} />
      <Slider label="Harmonics" min={1} max={5} step={1} value={settings.harmonics} display={String(settings.harmonics)} onChange={(harmonics) => onPatch({ harmonics })} />
      <Slider
        label="Response"
        min={1}
        max={16}
        step={0.1}
        value={settings.response}
        display={settings.response.toFixed(1)}
        onChange={(response) => onPatch({ response })}
      />
      <p className="text-xs text-muted">Response scales how far a reading moves the pattern. The number above stays the raw sample.</p>
      <Slider
        label="Smoothing"
        min={0.02}
        max={0.8}
        step={0.01}
        value={settings.smoothing}
        display={`${settings.smoothing.toFixed(2)} s`}
        onChange={(smoothing) => onPatch({ smoothing })}
      />
      <Slider label="Hue" min={0} max={359} step={1} value={settings.hue} display={`${Math.round(settings.hue)}°`} onChange={(hue) => onPatch({ hue })} />
      <Slider
        label="Saturation"
        min={0}
        max={100}
        step={1}
        value={settings.saturation}
        display={String(Math.round(settings.saturation))}
        onChange={(saturation) => onPatch({ saturation })}
      />
      <Slider
        label="Inner radius"
        min={0}
        max={0.45}
        step={0.01}
        value={settings.inner}
        display={settings.inner.toFixed(2)}
        onChange={(inner) => onPatch({ inner })}
      />
      <div className="flex flex-wrap gap-2">
        <TextButton onClick={() => onSave("png")}>PNG</TextButton>
        <TextButton onClick={() => onSave("jpeg")}>JPEG</TextButton>
        <TextButton onClick={() => onSave("webp")}>WebP</TextButton>
        <TextButton onClick={() => onSave("copy")}>Copy PNG</TextButton>
        <button type="button" className="inline-flex h-11 items-center gap-2 rounded-lg border border-fg/15 px-3 text-sm text-fg" onClick={onClear}>
          <Eraser className="size-4" />
          Clear
        </button>
        <button type="button" className="inline-flex h-11 items-center gap-2 rounded-lg border border-fg/15 px-3 text-sm text-fg" onClick={onReset}>
          <RotateCcw className="size-4" />
          Reset look
        </button>
      </div>
      <p className="text-xs text-muted">Keys: F freezes, S shuffles the look, brackets change segments. Shuffle does not invent sensor data.</p>
    </div>
  );
}

function Readings({ snap }: { snap: Snap }) {
  const client = snap.client;
  const host = snap.host;
  const age = snap.hostReceivedAt ? `${((Date.now() - snap.hostReceivedAt) / 1000).toFixed(1)}s ago` : "not yet";
  const motionNeeded = client.motionState === "needs-gesture" || client.orientationState === "needs-gesture";

  return (
    <div className="mb-4">
      <h2 className="text-sm font-medium text-fg">This device</h2>
      <p className="mt-1 text-xs text-muted">Readings from this browser. Missing APIs stay empty.</p>
      {motionNeeded ? (
        <button
          type="button"
          className="mt-3 h-11 rounded-lg bg-accent px-3 text-sm font-medium text-bg"
          onClick={() => void live.requestMotion?.()}
        >
          Allow motion
        </button>
      ) : null}
      <dl className="mt-2">
        <Row label="Pointer" value={client.pointer ? `${Math.round(client.pointer.x)}, ${Math.round(client.pointer.y)} px` : "No sample yet"} note={client.pointer ? `${client.pointer.pointerType} · speed ${formatFixed(client.pointer.speed, 2)} /s` : "Move on the field"} />
        <Row label="Motion" value={sensorValue(client.motionState, client.motion ? `${formatFixed(client.motion.intensity, 2)} m/s²` : "—")} note={client.motionReason || (client.motion ? `x ${formatFixed(client.motion.x, 2)} y ${formatFixed(client.motion.y, 2)} z ${formatFixed(client.motion.z, 2)}` : "")} />
        <Row label="Tilt" value={sensorValue(client.orientationState, client.orientation ? `${formatFixed(client.orientation.beta, 0)}°, ${formatFixed(client.orientation.gamma, 0)}°` : "—")} note={client.orientationReason} />
        <GenericRow label="Accelerometer" slot={client.generic.accelerometer} />
        <GenericRow label="Linear accel" slot={client.generic.linear} />
        <GenericRow label="Gyroscope" slot={client.generic.gyro} />
        <GenericRow label="Gravity" slot={client.generic.gravity} />
        <GenericRow label="Magnetometer" slot={client.generic.magnetometer} />
        <GenericRow label="Ambient light" slot={client.generic.light} />
        <GenericRow label="Orientation" slot={client.generic.orientation} />
        <Row label="Battery" value={sensorValue(client.batteryState, client.battery ? `${formatPct(client.battery.level * 100)}%${client.battery.charging ? " charging" : ""}` : "—")} note={client.batteryReason} />
        <Row label="Network" value={sensorValue(client.networkState, networkValue(client))} note={client.networkReason || networkNote(client)} />
        <Row label="Frame time" value={client.frameMs == null ? "Waiting" : `${formatFixed(client.frameMs, 1)} ms`} note={client.fps == null ? "" : `${Math.round(client.fps)} fps`} />
        <Row label="CPU pressure" value={sensorValue(client.pressureState, client.pressure?.state ?? "—")} note={client.pressureReason || (client.pressure ? `Source ${client.pressure.source}` : "")} />
        <Row label="GPU pressure" value={sensorValue(client.gpuPressureState, client.gpuPressure?.state ?? "—")} note={client.gpuPressureReason || "Separate from utilization. Most browsers reject this source."} />
        <Row label="JS heap" value={sensorValue(client.heapState, client.heap ? formatBytes(client.heap.used) : "—")} note={client.heapReason || (client.heap ? `Limit ${formatBytes(client.heap.limit)}` : "")} />
        <Row label="GPU name" value={client.gpuRenderer || sensorValue(client.gpuState, "—")} note={[client.gpuVendor, client.gpuReason].filter(Boolean).join(" · ")} />
        <Row label="Cores" value={client.cores == null ? "—" : String(client.cores)} note={client.deviceMemoryGb == null ? "deviceMemory not reported" : `About ${client.deviceMemoryGb} GB RAM`} />
        <Row label="Screen" value={client.screenW && client.screenH ? `${client.screenW}×${client.screenH}` : "—"} note={client.dpr ? `Pixel ratio ${formatFixed(client.dpr, 2)}` : ""} />
      </dl>

      <h2 className="mt-4 text-sm font-medium text-fg">App server</h2>
      <p className="mt-1 text-xs text-muted">The machine running Facet, not this phone or laptop. Last sample {age}.</p>
      {snap.hostError ? <p className="mt-2 text-sm text-fg">{snap.hostError}</p> : null}
      {!host && !snap.hostError ? <p className="mt-2 text-sm text-muted">Waiting for the first sample.</p> : null}
      {host ? (
        <dl className="mt-2">
          <Row label="System CPU" value={host.cpuPercent == null ? "—" : `${formatPct(host.cpuPercent)}%`} note={host.note} />
          {host.cores.map((core, index) => (
            <div key={`${core.model}-${index}`} className="border-b border-fg/10 py-2">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-muted">Core {index}</span>
                <span className="tabular-nums text-fg">{core.percent == null ? "—" : `${formatPct(core.percent)}%`}</span>
              </div>
              <div className="meter mt-2" aria-hidden>
                <span style={{ width: `${Math.max(0, Math.min(100, core.percent ?? 0))}%` }} />
              </div>
            </div>
          ))}
          <Row label="CPU model" value={host.cpuModel} note={host.cores[0]?.speedMHz ? `${host.cores[0].speedMHz} MHz reported` : "Clock speed not reported by the host"} />
          <Row label="Process CPU" value={host.processCpuPercentOfMachine == null ? "—" : `${formatPct(host.processCpuPercentOfMachine)}% of machine`} note={host.processCpuPercentOfOneCore == null ? "" : `${formatPct(host.processCpuPercentOfOneCore)}% of one core`} />
          <Row label="Load" value={host.loadavg.map((n) => formatFixed(n, 2)).join("  ")} note="1, 5, and 15 minute load" />
          <Row label="Memory" value={host.memPercent == null ? "—" : `${formatPct(host.memPercent)}%`} note={`${formatBytes(host.memUsedBytes)} of ${formatBytes(host.memTotalBytes)}`} />
          <Row label="Process RSS" value={formatBytes(host.processRss)} note={`Heap ${formatBytes(host.processHeapUsed)} / ${formatBytes(host.processHeapTotal)}`} />
          <Row label="Uptime" value={formatDuration(host.uptimeSec)} note={`${host.platform} ${host.arch} · ${host.release}`} />
          <Row label="Host" value={host.hostname} note={`${host.logicalCpus} logical CPUs · window ${Math.round(host.sampleWindowMs)} ms`} />
          <Row
            label="GPU util"
            value={host.gpu.available ? `${formatPct(host.gpu.utilPercent)}%` : "Unavailable"}
            note={host.gpu.available ? `${host.gpu.name} · ${host.gpu.source}` : host.gpu.reason}
          />
          {host.thermal.length === 0 ? (
            <Row label="Thermal" value="Unavailable" note="No thermal zone files on this server." />
          ) : (
            host.thermal.map((zone) => (
              <Row key={zone.zone} label={zone.type} value={`${formatFixed(zone.celsius, 1)}°C`} note={zone.zone} />
            ))
          )}
        </dl>
      ) : null}
    </div>
  );
}

function GenericRow({ label, slot }: { label: string; slot: GenericReading }) {
  const value =
    slot.state === "live"
      ? slot.scalar != null
        ? `${formatFixed(slot.scalar, 1)} ${slot.unit}`
        : slot.quaternion
          ? slot.quaternion.map((n) => formatFixed(n, 2)).join(" ")
          : slot.x != null
            ? `${formatFixed(Math.hypot(slot.x, slot.y ?? 0, slot.z ?? 0), 2)} ${slot.unit}`
            : "Live"
      : sensorValue(slot.state, "—");
  const note =
    slot.state === "live" && slot.x != null
      ? `x ${formatFixed(slot.x, 2)} y ${formatFixed(slot.y ?? 0, 2)} z ${formatFixed(slot.z ?? 0, 2)}`
      : slot.reason;
  return <Row label={label} value={value} note={note} />;
}

function Row({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="border-b border-fg/10 py-2">
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-sm text-muted">{label}</dt>
        <dd className="max-w-[60%] text-right text-sm font-medium break-words tabular-nums text-fg">{value}</dd>
      </div>
      {note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}
    </div>
  );
}

function Slider({
  label,
  min,
  max,
  step,
  value,
  display,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  display: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="grid gap-1">
      <span className="flex items-baseline justify-between text-sm text-fg">
        {label}
        <span className="text-muted tabular-nums">{display}</span>
      </span>
      <input
        className="field-range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function IconButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={`grid size-11 place-items-center rounded-lg border text-fg ${pressed ? "border-accent bg-accent text-bg" : "border-fg/15"}`}
    >
      {children}
    </button>
  );
}

function TextButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="h-11 rounded-lg bg-accent px-3 text-sm font-medium text-bg" onClick={onClick}>
      {children}
    </button>
  );
}

function Spark({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const d = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100;
      const y = 26 - Math.min(1, Math.max(0, value)) * 22;
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 100 28" className="mt-3 h-7 w-full" aria-hidden>
      <path d={d} fill="none" stroke="var(--color-accent)" strokeWidth="1.5" />
    </svg>
  );
}

function labelMode(mode: ColorMode): string {
  if (mode === "spectrum") return "Spectrum";
  if (mode === "tide") return "Tide";
  if (mode === "ink") return "Ink";
  if (mode === "split") return "Split";
  return "Heat";
}

function sensorValue(state: SensorState, liveText: string): string {
  if (state === "live") return liveText;
  if (state === "waiting" || state === "idle") return "Waiting";
  if (state === "needs-gesture") return "Needs allow";
  if (state === "denied") return "Denied";
  return "Unavailable";
}

function networkValue(client: ClientSnapshot): string {
  if (client.networkState !== "live" || !client.network) return "—";
  if (client.network.downlink != null) return `${formatFixed(client.network.downlink, 1)} Mb/s`;
  return client.network.effectiveType ?? "—";
}

function networkNote(client: ClientSnapshot): string {
  if (!client.network) return "";
  const parts: string[] = [];
  if (client.network.effectiveType) parts.push(client.network.effectiveType);
  if (client.network.rtt != null) parts.push(`RTT ${Math.round(client.network.rtt)} ms`);
  if (client.network.saveData) parts.push("data saver");
  return parts.join(" · ");
}

function formatDuration(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds));
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${whole % 60}s`;
}
