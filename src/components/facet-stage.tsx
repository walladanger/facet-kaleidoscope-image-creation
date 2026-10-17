import { useEffect, useRef } from "react";
import { computeDrive } from "@/lib/drive";
import { readHostMetrics } from "@/lib/host-metrics";
import { HOST_INPUTS } from "@/lib/inputs";
import { Kaleidoscope } from "@/lib/kaleid";
import { live, type ExportFormat } from "@/lib/live";
import { attachSensors, refreshHeap } from "@/lib/sensors";
import { useFacet } from "@/lib/store";

export function FacetStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const kaleid = new Kaleidoscope(canvas);
    kaleid.readFieldColor();
    kaleid.resize();

    const sensors = attachSensors(live.client, canvas, () => {
      kaleid.breakStroke();
    });
    live.requestMotion = () => sensors.requestMotion();

    live.exportImage = async (format: ExportFormat) => {
      const mime = format === "jpeg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((result) => resolve(result), mime, 0.92);
      });
      if (!blob) throw new Error(`${format === "copy" ? "PNG" : format.toUpperCase()} export is not supported in this browser.`);
      if (format === "copy") {
        if (!navigator.clipboard || typeof ClipboardItem === "undefined") {
          throw new Error("This browser cannot copy images to the clipboard.");
        }
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        return "Copied PNG";
      }
      const ext = format === "jpeg" ? "jpg" : format;
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const name = `facet-${stamp}.${ext}`;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      link.rel = "noopener";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      return name;
    };

    live.clear = () => {
      kaleid.clear();
    };

    let raf = 0;
    let last = performance.now();
    let frames = 0;
    let historyAt = 0;
    let heapAt = 0;
    const loop = (now: number) => {
      const raw = Math.max(0, (now - last) / 1000);
      last = now;
      frames += 1;
      const dt = Math.min(0.05, raw || 0.016);
      if (frames > 2) {
        live.client.frameMs = raw * 1000;
        live.client.fps = raw > 0 ? 1 / raw : null;
      }
      if (now - heapAt > 500) {
        heapAt = now;
        refreshHeap(live.client);
      }
      const state = useFacet.getState();
      const drive = computeDrive(state.input, live.client, live.host, live.hostError, state.settings.response);
      live.drive = drive;
      if (drive.draw && now - historyAt > 100) {
        historyAt = now;
        live.history.push(drive.draw.history);
        if (live.history.length > 72) live.history.shift();
      }
      if (!state.frozen && drive.draw) {
        const pen = live.client.pointer?.pointerType === "pen" ? 0.35 + live.client.pointer.pressure * 0.9 : 1;
        kaleid.render(dt, drive.draw, state.settings, pen);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const unsub = useFacet.subscribe((state, prev) => {
      if (
        state.input !== prev.input ||
        state.settings.segments !== prev.settings.segments ||
        state.settings.mirror !== prev.settings.mirror
      ) {
        kaleid.breakStroke();
      }
      if (state.input !== prev.input) live.history = [];
    });

    const resize = () => kaleid.resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("resize", resize);

    let stopPoll = false;
    let pollTimer = 0;
    const poll = async () => {
      if (stopPoll) return;
      const state = useFacet.getState();
      const needed = HOST_INPUTS.has(state.input) || state.readings || live.host == null;
      const wait = HOST_INPUTS.has(state.input) ? 750 : state.readings ? 1600 : 4000;
      if (needed && !document.hidden) {
        try {
          const metrics = await readHostMetrics();
          live.host = metrics;
          live.hostError = null;
          live.hostReceivedAt = Date.now();
        } catch (err) {
          live.hostError = err instanceof Error ? err.message : "Server reading failed.";
        }
      }
      if (!stopPoll) pollTimer = window.setTimeout(() => void poll(), wait);
    };
    void poll();

    const onKey = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (event.key === "f" || event.key === "F") useFacet.getState().toggleFrozen();
      if (event.key === "s" || event.key === "S") useFacet.getState().shuffle();
      if (event.key === "[") {
        const settings = useFacet.getState().settings;
        useFacet.getState().patch({ segments: settings.segments - 1 });
      }
      if (event.key === "]") {
        const settings = useFacet.getState().settings;
        useFacet.getState().patch({ segments: settings.segments + 1 });
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      stopPoll = true;
      window.clearTimeout(pollTimer);
      cancelAnimationFrame(raf);
      unsub();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKey);
      sensors.destroy();
      live.requestMotion = null;
      live.exportImage = null;
      live.clear = null;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full touch-none"
      role="img"
      aria-label="Kaleidoscope field. Pointer movement is mirrored into symmetric patterns."
    />
  );
}
