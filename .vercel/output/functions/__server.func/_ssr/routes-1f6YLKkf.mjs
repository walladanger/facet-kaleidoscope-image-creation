import { i as __toESM } from "../_runtime.mjs";
import { b as require_jsx_runtime, q as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { a as Plus, c as Minus, d as Activity, i as RotateCcw, l as Eraser, n as SlidersHorizontal, o as Play, r as Shuffle, s as Pause, u as Download } from "../_libs/lucide-react.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-1f6YLKkf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function formatBytes(n) {
	if (!Number.isFinite(n) || n < 0) return "—";
	const units = [
		"B",
		"KB",
		"MB",
		"GB",
		"TB"
	];
	let value = n;
	let index = 0;
	while (value >= 1024 && index < units.length - 1) {
		value /= 1024;
		index += 1;
	}
	const digits = value >= 10 || index === 0 ? 0 : 1;
	return `${value.toFixed(digits)} ${units[index]}`;
}
function formatPct(n) {
	if (!Number.isFinite(n)) return "—";
	if (Math.abs(n) >= 10) return n.toFixed(1);
	return n.toFixed(2);
}
function formatFixed(n, digits) {
	if (!Number.isFinite(n)) return "—";
	return n.toFixed(digits);
}
var COLOR_MODES = [
	"spectrum",
	"tide",
	"ink",
	"split",
	"heat"
];
var INPUTS = [
	{
		id: "pointer",
		group: "This device",
		label: "Pointer",
		blurb: "Finger or mouse position folds into the mirrors."
	},
	{
		id: "motion",
		group: "This device",
		label: "Motion",
		blurb: "Accelerometer. Still means the pattern rests."
	},
	{
		id: "tilt",
		group: "This device",
		label: "Tilt",
		blurb: "Pitch and roll aim the pattern, like the pointer."
	},
	{
		id: "accel",
		group: "This device",
		label: "Accelerometer",
		blurb: "Generic Sensor accelerometer vector."
	},
	{
		id: "linear",
		group: "This device",
		label: "Linear accel",
		blurb: "Acceleration with gravity removed, when the browser has it."
	},
	{
		id: "gyro",
		group: "This device",
		label: "Gyroscope",
		blurb: "Rotation rate in radians per second."
	},
	{
		id: "gravity",
		group: "This device",
		label: "Gravity",
		blurb: "Gravity vector aims the pattern."
	},
	{
		id: "magnet",
		group: "This device",
		label: "Magnetometer",
		blurb: "Magnetic field strength in microteslas."
	},
	{
		id: "light",
		group: "This device",
		label: "Ambient light",
		blurb: "Illuminance in lux."
	},
	{
		id: "orient",
		group: "This device",
		label: "Orientation",
		blurb: "Relative orientation quaternion, aimed as tilt."
	},
	{
		id: "battery",
		group: "This device",
		label: "Battery",
		blurb: "Charge level sets spin. Charging sets the radius."
	},
	{
		id: "network",
		group: "This device",
		label: "Network",
		blurb: "Downlink sets spin. Latency sets radius."
	},
	{
		id: "frame",
		group: "This device",
		label: "Frame time",
		blurb: "Spin rises when this view's frames actually get slow."
	},
	{
		id: "pressure",
		group: "This device",
		label: "CPU pressure",
		blurb: "Compute Pressure state for this device. Browsers do not give a CPU percentage."
	},
	{
		id: "heap",
		group: "This device",
		label: "JS heap",
		blurb: "JavaScript heap used by this tab, when reported."
	},
	{
		id: "cpu",
		group: "App server",
		label: "Server CPU",
		blurb: "System CPU percent sets spin. Memory percent sets radius."
	},
	{
		id: "process",
		group: "App server",
		label: "Process CPU",
		blurb: "This server process as a share of the machine."
	},
	{
		id: "memory",
		group: "App server",
		label: "Server memory",
		blurb: "RAM in use on the app server."
	},
	{
		id: "load",
		group: "App server",
		label: "Load average",
		blurb: "1-minute load divided by CPU count."
	},
	{
		id: "thermal",
		group: "App server",
		label: "Thermal",
		blurb: "First thermal zone, in Celsius, if the host exposes one."
	},
	{
		id: "gpu",
		group: "App server",
		label: "GPU util",
		blurb: "GPU busy percent, only if the server has a real sensor file."
	}
];
var HOST_INPUTS = /* @__PURE__ */ new Set([
	"cpu",
	"process",
	"memory",
	"load",
	"thermal",
	"gpu"
]);
function inputMeta(id) {
	return INPUTS.find((item) => item.id === id) ?? INPUTS[0];
}
var DEFAULT_SETTINGS = {
	segments: 12,
	colorMode: "spectrum",
	mirror: true,
	stroke: 2.4,
	fade: .02,
	harmonics: 3,
	response: 8,
	smoothing: .09,
	hue: 168,
	saturation: 58,
	inner: .06
};
function sanitizeSettings(input) {
	const s = {
		...DEFAULT_SETTINGS,
		...input
	};
	const mode = COLOR_MODES.includes(s.colorMode) ? s.colorMode : DEFAULT_SETTINGS.colorMode;
	return {
		segments: clampInt(s.segments, 3, 24),
		colorMode: mode,
		mirror: Boolean(s.mirror),
		stroke: clamp(s.stroke, .6, 8),
		fade: clamp(s.fade, .004, .28),
		harmonics: clampInt(s.harmonics, 1, 5),
		response: clamp(s.response, 1, 16),
		smoothing: clamp(s.smoothing, .02, .8),
		hue: (Math.round(s.hue) % 360 + 360) % 360,
		saturation: clamp(s.saturation, 0, 100),
		inner: clamp(s.inner, 0, .45)
	};
}
function clamp(n, min, max) {
	if (!Number.isFinite(n)) return min;
	return Math.min(max, Math.max(min, n));
}
function clampInt(n, min, max) {
	return Math.round(clamp(n, min, max));
}
function shuffleSettings() {
	const pick = (items) => items[Math.floor(Math.random() * items.length)];
	return sanitizeSettings({
		segments: pick([
			6,
			8,
			10,
			12,
			14,
			16,
			18,
			24
		]),
		colorMode: pick(COLOR_MODES),
		mirror: Math.random() > .15,
		stroke: .9 + Math.random() * 4.2,
		fade: .012 + Math.random() * .09,
		harmonics: pick([
			2,
			3,
			4,
			5
		]),
		response: 4 + Math.random() * 10,
		smoothing: .04 + Math.random() * .22,
		hue: Math.floor(Math.random() * 360),
		saturation: 28 + Math.floor(Math.random() * 55),
		inner: Math.random() * .22
	});
}
function slot(unit) {
	return {
		state: "idle",
		reason: "Not checked yet",
		x: null,
		y: null,
		z: null,
		scalar: null,
		quaternion: null,
		unit
	};
}
function createClientSnapshot() {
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
		deviceMemoryGb: nav ? nav.deviceMemory ?? null : null,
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
			orientation: slot("quat")
		}
	};
}
var GENERIC_NAMES = [
	["Accelerometer", "accelerometer"],
	["LinearAccelerationSensor", "linear"],
	["Gyroscope", "gyro"],
	["GravitySensor", "gravity"],
	["Magnetometer", "magnetometer"],
	["AmbientLightSensor", "light"],
	["RelativeOrientationSensor", "orientation"]
];
function attachSensors(client, canvas, onPointer) {
	const stops = [];
	let motionTimer = 0;
	let orientTimer = 0;
	let prevNx = 0;
	let prevNy = 0;
	let prevT = 0;
	const onPointerEvent = (event) => {
		const rect = canvas.getBoundingClientRect();
		const x = event.clientX - rect.left - rect.width / 2;
		const y = event.clientY - rect.top - rect.height / 2;
		const nx = rect.width > 0 ? x / (rect.width / 2) : 0;
		const ny = rect.height > 0 ? y / (rect.height / 2) : 0;
		const now = performance.now();
		const dt = prevT ? Math.max(.008, (now - prevT) / 1e3) : .016;
		const speed = Math.hypot(nx - prevNx, ny - prevNy) / dt;
		prevNx = nx;
		prevNy = ny;
		prevT = now;
		const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
		client.pointer = {
			x,
			y,
			nx,
			ny,
			pressure: Number.isFinite(event.pressure) ? event.pressure : 0,
			pointerType: event.pointerType || "mouse",
			inside,
			speed,
			rate: Math.min(1, speed / 3.5)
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
	const motionEvents = window;
	const needsGesture = typeof motionEvents.DeviceMotionEvent?.requestPermission === "function" || typeof motionEvents.DeviceOrientationEvent?.requestPermission === "function";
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
		const onMotion = (event) => {
			const linear = event.acceleration;
			const gravity = event.accelerationIncludingGravity;
			const source = linear && linear.x != null ? linear : null;
			const fallback = gravity && gravity.x != null ? gravity : null;
			const reading = source ?? fallback;
			if (!reading || reading.x == null || reading.y == null || reading.z == null) return;
			const intensity = source ? Math.hypot(reading.x, reading.y, reading.z) : Math.abs(Math.hypot(reading.x, reading.y, reading.z) - 9.81);
			client.motion = {
				x: reading.x,
				y: reading.y,
				z: reading.z,
				intensity,
				withoutGravity: Boolean(source)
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
		const onOrient = (event) => {
			if (event.beta == null || event.gamma == null) return;
			client.orientation = {
				alpha: event.alpha ?? NaN,
				beta: event.beta,
				gamma: event.gamma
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
			const askers = [motionEvents.DeviceMotionEvent?.requestPermission, motionEvents.DeviceOrientationEvent?.requestPermission].filter((fn) => typeof fn === "function");
			if ((await Promise.all(askers.map((ask) => ask()))).some((result) => result !== "granted")) {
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
		requestMotion
	};
}
function probeBattery(client, stops) {
	const nav = navigator;
	if (typeof nav.getBattery !== "function") {
		client.batteryState = "unavailable";
		client.batteryReason = "Battery Status API is not implemented in this browser.";
		return;
	}
	client.batteryState = "waiting";
	client.batteryReason = "Requesting the battery manager.";
	nav.getBattery().then((battery) => {
		const read = () => {
			client.battery = {
				level: battery.level,
				charging: battery.charging,
				chargingTime: Number.isFinite(battery.chargingTime) ? battery.chargingTime : null,
				dischargingTime: Number.isFinite(battery.dischargingTime) ? battery.dischargingTime : null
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
	}).catch((err) => {
		client.batteryState = "unavailable";
		client.batteryReason = err instanceof Error ? err.message : "Battery reading failed.";
	});
}
function probeNetwork(client, stops) {
	const connection = navigator.connection;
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
			saveData: Boolean(connection.saveData)
		};
		client.networkState = "live";
		client.networkReason = "";
	};
	read();
	const onChange = () => read();
	connection.addEventListener?.("change", onChange);
	stops.push(() => connection.removeEventListener?.("change", onChange));
}
function probeHeap(client) {
	const memory = performance.memory;
	if (!memory) {
		client.heapState = "unavailable";
		client.heapReason = "performance.memory is not exposed. Chromium sometimes reports it; this browser does not.";
		return;
	}
	client.heap = {
		used: memory.usedJSHeapSize,
		total: memory.totalJSHeapSize,
		limit: memory.jsHeapSizeLimit
	};
	client.heapState = "live";
	client.heapReason = "";
}
function probeGpu(client) {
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
	const gpu = navigator.gpu;
	if (!gpu) return;
	gpu.requestAdapter().then(async (adapter) => {
		if (!adapter) return;
		const info = adapter.info ?? await adapter.requestAdapterInfo?.();
		if (!info) return;
		const bits = [
			info.vendor,
			info.architecture,
			info.device,
			info.description
		].filter(Boolean).join(" · ");
		if (!bits) return;
		client.gpuReason = client.gpuRenderer ? `${client.gpuReason} WebGPU: ${bits}` : `WebGPU: ${bits}`;
	}).catch(() => {});
}
function probePressure(client, stops) {
	const Ctor = window.PressureObserver;
	if (!Ctor) {
		client.pressureState = "unavailable";
		client.pressureReason = "Compute Pressure API is not implemented. This browser will not report device CPU pressure, and it does not provide a CPU percentage.";
		client.gpuPressureState = "unavailable";
		client.gpuPressureReason = "No PressureObserver, so GPU pressure cannot be requested either.";
		return;
	}
	const watch = (source, assign) => {
		try {
			const observer = new Ctor((records) => {
				const last = records[records.length - 1];
				if (!last?.state) return;
				assign({
					state: last.state,
					source: last.source || source
				}, "live", "");
			});
			Promise.resolve(observer.observe(source, { sampleInterval: 1e3 })).catch((err) => {
				assign(null, "unavailable", err instanceof Error ? `${err.name}: ${err.message}` : String(err));
			});
			stops.push(() => observer.disconnect());
			assign(null, "waiting", `Waiting for ${source} pressure.`);
		} catch (err) {
			assign(null, "unavailable", err instanceof Error ? `${err.name}: ${err.message}` : String(err));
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
function probeGeneric(client, stops) {
	const win = window;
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
			const onError = (ev) => {
				const error = ev.error;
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
				} catch {}
			});
		} catch (err) {
			target.state = "unavailable";
			target.reason = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
		}
	}
}
function refreshHeap(client) {
	const memory = performance.memory;
	if (!memory) return;
	client.heap = {
		used: memory.usedJSHeapSize,
		total: memory.totalJSHeapSize,
		limit: memory.jsHeapSizeLimit
	};
	client.heapState = "live";
}
var live = {
	client: createClientSnapshot(),
	host: null,
	hostError: null,
	hostReceivedAt: 0,
	drive: null,
	history: [],
	requestMotion: null,
	exportImage: null,
	clear: null
};
function isInput(value) {
	return INPUTS.some((item) => item.id === value);
}
var useFacet = create()(persist((set, get) => ({
	settings: DEFAULT_SETTINGS,
	input: "pointer",
	frozen: false,
	studio: false,
	readings: false,
	notice: "",
	setInput: (input) => set({ input }),
	patch: (partial) => set({ settings: sanitizeSettings({
		...get().settings,
		...partial
	}) }),
	toggleFrozen: () => set({ frozen: !get().frozen }),
	setStudio: (studio) => set({ studio }),
	setReadings: (readings) => set({ readings }),
	shuffle: () => set({ settings: shuffleSettings() }),
	resetLook: () => set({ settings: DEFAULT_SETTINGS }),
	setNotice: (notice) => set({ notice })
}), {
	name: "facet-settings-v1",
	skipHydration: true,
	partialize: (state) => ({
		settings: state.settings,
		input: state.input
	}),
	merge: (persisted, current) => {
		const saved = persisted ?? {};
		return {
			...current,
			input: isInput(saved.input) ? saved.input : current.input,
			settings: sanitizeSettings(saved.settings)
		};
	}
}));
function FacetHud() {
	const [snap, setSnap] = (0, import_react.useState)(null);
	const [formats, setFormats] = (0, import_react.useState)(false);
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
	(0, import_react.useEffect)(() => {
		useFacet.persist.rehydrate();
	}, []);
	(0, import_react.useEffect)(() => {
		const pull = () => {
			setSnap({
				drive: live.drive,
				history: live.history.slice(),
				client: structuredClone(live.client),
				host: live.host,
				hostError: live.hostError,
				hostReceivedAt: live.hostReceivedAt
			});
		};
		pull();
		const id = window.setInterval(pull, 400);
		return () => window.clearInterval(id);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!notice) return;
		const id = window.setTimeout(() => setNotice(""), 3200);
		return () => window.clearTimeout(id);
	}, [notice, setNotice]);
	const meta = inputMeta(input);
	const drive = snap?.drive;
	const status = frozen ? "Held" : drive?.status === "live" ? "Live" : drive?.status === "waiting" || !drive ? "Waiting" : "No signal";
	const showHint = (snap?.history.length ?? 0) === 0;
	async function save(format) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "safe-frame pointer-events-none absolute inset-0 flex flex-col justify-between",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "panel pointer-events-auto flex items-start justify-between gap-4 rounded-xl p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-xl leading-none tracking-tight text-fg",
						children: "Facet"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted",
						children: meta.label
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 text-right",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center justify-end gap-2 text-xs text-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `size-2 rounded-full ${status === "Live" ? "bg-accent" : "bg-muted"}`,
							"aria-hidden": true
						}), status]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xl leading-none font-medium tabular-nums text-fg",
						children: [drive?.value ?? "—", drive?.unit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-1 text-sm font-normal text-muted",
							children: drive.unit
						}) : null]
					})]
				})]
			}),
			showHint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "pointer-events-none mx-auto max-w-sm text-center text-sm text-muted",
				children: drive?.detail || meta.blurb
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel pointer-events-auto rounded-3xl p-4",
				children: [
					(studio || readings || formats) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 max-h-[48dvh] overflow-y-auto pr-1",
						children: [
							readings && snap ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Readings, { snap }) : null,
							studio ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Studio, {
								settings,
								onPatch: patch,
								onReset: resetLook,
								onClear: () => live.clear?.(),
								onSave: (format) => void save(format)
							}) : null,
							formats && !studio ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-3 flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextButton, {
										onClick: () => void save("png"),
										children: "PNG"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextButton, {
										onClick: () => void save("jpeg"),
										children: "JPEG"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextButton, {
										onClick: () => void save("webp"),
										children: "WebP"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextButton, {
										onClick: () => void save("copy"),
										children: "Copy"
									})
								]
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: "Input"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "h-11 w-full rounded-lg border border-fg/15 bg-bg px-3 text-sm text-fg",
							value: input,
							onChange: (event) => setInput(event.target.value),
							children: groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
								label: group,
								children: INPUTS.filter((item) => item.group === group).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: item.id,
									children: item.label
								}, item.id))
							}, group))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-muted",
						children: drive?.status === "live" ? drive.detail : meta.blurb
					}),
					drive?.secondary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted tabular-nums",
						children: drive.secondary
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spark, { values: snap?.history ?? [] }),
					notice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-accent",
						children: notice
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: "Fewer segments",
								onClick: () => patch({ segments: settings.segments - 1 }),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "min-w-8 text-center text-sm tabular-nums text-fg",
								children: settings.segments
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: "More segments",
								onClick: () => patch({ segments: settings.segments + 1 }),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-11 rounded-lg border border-fg/15 px-3 text-sm text-fg",
								onClick: () => {
									const next = COLOR_MODES[(COLOR_MODES.indexOf(settings.colorMode) + 1) % COLOR_MODES.length] ?? "spectrum";
									patch({ colorMode: next });
								},
								children: labelMode(settings.colorMode)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: frozen ? "Resume" : "Freeze frame",
								pressed: frozen,
								onClick: toggleFrozen,
								children: frozen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: "Shuffle look",
								onClick: shuffle,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shuffle, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: "Export formats",
								pressed: formats,
								onClick: () => setFormats((open) => !open),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: readings ? "Hide readings" : "Show readings",
								pressed: readings,
								onClick: () => setReadings(!readings),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: studio ? "Hide controls" : "More controls",
								pressed: studio,
								onClick: () => setStudio(!studio),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "size-4" })
							})
						]
					})
				]
			})
		]
	});
}
function Studio({ settings, onPatch, onReset, onClear, onSave }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4 grid gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: COLOR_MODES.map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": settings.colorMode === mode,
					className: `h-11 rounded-lg px-3 text-sm ${settings.colorMode === mode ? "bg-accent text-bg" : "border border-fg/15 text-fg"}`,
					onClick: () => onPatch({ colorMode: mode }),
					children: labelMode(mode)
				}, mode))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [[
					6,
					8,
					12,
					16,
					24
				].map((count) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": settings.segments === count,
					className: `h-11 min-w-11 rounded-lg px-3 text-sm tabular-nums ${settings.segments === count ? "bg-accent text-bg" : "border border-fg/15 text-fg"}`,
					onClick: () => onPatch({ segments: count }),
					children: count
				}, count)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": settings.mirror,
					className: `h-11 rounded-lg px-3 text-sm ${settings.mirror ? "bg-accent text-bg" : "border border-fg/15 text-fg"}`,
					onClick: () => onPatch({ mirror: !settings.mirror }),
					children: settings.mirror ? "Mirror on" : "Mirror off"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Stroke",
				min: .6,
				max: 8,
				step: .1,
				value: settings.stroke,
				display: settings.stroke.toFixed(1),
				onChange: (stroke) => onPatch({ stroke })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Fade",
				min: .004,
				max: .28,
				step: .002,
				value: settings.fade,
				display: settings.fade.toFixed(3),
				onChange: (fade) => onPatch({ fade })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Harmonics",
				min: 1,
				max: 5,
				step: 1,
				value: settings.harmonics,
				display: String(settings.harmonics),
				onChange: (harmonics) => onPatch({ harmonics })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Response",
				min: 1,
				max: 16,
				step: .1,
				value: settings.response,
				display: settings.response.toFixed(1),
				onChange: (response) => onPatch({ response })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Response scales how far a reading moves the pattern. The number above stays the raw sample."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Smoothing",
				min: .02,
				max: .8,
				step: .01,
				value: settings.smoothing,
				display: `${settings.smoothing.toFixed(2)} s`,
				onChange: (smoothing) => onPatch({ smoothing })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Hue",
				min: 0,
				max: 359,
				step: 1,
				value: settings.hue,
				display: `${Math.round(settings.hue)}°`,
				onChange: (hue) => onPatch({ hue })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Saturation",
				min: 0,
				max: 100,
				step: 1,
				value: settings.saturation,
				display: String(Math.round(settings.saturation)),
				onChange: (saturation) => onPatch({ saturation })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Inner radius",
				min: 0,
				max: .45,
				step: .01,
				value: settings.inner,
				display: settings.inner.toFixed(2),
				onChange: (inner) => onPatch({ inner })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextButton, {
						onClick: () => onSave("png"),
						children: "PNG"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextButton, {
						onClick: () => onSave("jpeg"),
						children: "JPEG"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextButton, {
						onClick: () => onSave("webp"),
						children: "WebP"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextButton, {
						onClick: () => onSave("copy"),
						children: "Copy PNG"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "inline-flex h-11 items-center gap-2 rounded-lg border border-fg/15 px-3 text-sm text-fg",
						onClick: onClear,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eraser, { className: "size-4" }), "Clear"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "inline-flex h-11 items-center gap-2 rounded-lg border border-fg/15 px-3 text-sm text-fg",
						onClick: onReset,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-4" }), "Reset look"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Keys: F freezes, S shuffles the look, brackets change segments. Shuffle does not invent sensor data."
			})
		]
	});
}
function Readings({ snap }) {
	const client = snap.client;
	const host = snap.host;
	const age = snap.hostReceivedAt ? `${((Date.now() - snap.hostReceivedAt) / 1e3).toFixed(1)}s ago` : "not yet";
	const motionNeeded = client.motionState === "needs-gesture" || client.orientationState === "needs-gesture";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-medium text-fg",
				children: "This device"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: "Readings from this browser. Missing APIs stay empty."
			}),
			motionNeeded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-3 h-11 rounded-lg bg-accent px-3 text-sm font-medium text-bg",
				onClick: () => void live.requestMotion?.(),
				children: "Allow motion"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Pointer",
						value: client.pointer ? `${Math.round(client.pointer.x)}, ${Math.round(client.pointer.y)} px` : "No sample yet",
						note: client.pointer ? `${client.pointer.pointerType} · speed ${formatFixed(client.pointer.speed, 2)} /s` : "Move on the field"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Motion",
						value: sensorValue(client.motionState, client.motion ? `${formatFixed(client.motion.intensity, 2)} m/s²` : "—"),
						note: client.motionReason || (client.motion ? `x ${formatFixed(client.motion.x, 2)} y ${formatFixed(client.motion.y, 2)} z ${formatFixed(client.motion.z, 2)}` : "")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Tilt",
						value: sensorValue(client.orientationState, client.orientation ? `${formatFixed(client.orientation.beta, 0)}°, ${formatFixed(client.orientation.gamma, 0)}°` : "—"),
						note: client.orientationReason
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GenericRow, {
						label: "Accelerometer",
						slot: client.generic.accelerometer
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GenericRow, {
						label: "Linear accel",
						slot: client.generic.linear
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GenericRow, {
						label: "Gyroscope",
						slot: client.generic.gyro
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GenericRow, {
						label: "Gravity",
						slot: client.generic.gravity
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GenericRow, {
						label: "Magnetometer",
						slot: client.generic.magnetometer
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GenericRow, {
						label: "Ambient light",
						slot: client.generic.light
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GenericRow, {
						label: "Orientation",
						slot: client.generic.orientation
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Battery",
						value: sensorValue(client.batteryState, client.battery ? `${formatPct(client.battery.level * 100)}%${client.battery.charging ? " charging" : ""}` : "—"),
						note: client.batteryReason
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Network",
						value: sensorValue(client.networkState, networkValue(client)),
						note: client.networkReason || networkNote(client)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Frame time",
						value: client.frameMs == null ? "Waiting" : `${formatFixed(client.frameMs, 1)} ms`,
						note: client.fps == null ? "" : `${Math.round(client.fps)} fps`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "CPU pressure",
						value: sensorValue(client.pressureState, client.pressure?.state ?? "—"),
						note: client.pressureReason || (client.pressure ? `Source ${client.pressure.source}` : "")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "GPU pressure",
						value: sensorValue(client.gpuPressureState, client.gpuPressure?.state ?? "—"),
						note: client.gpuPressureReason || "Separate from utilization. Most browsers reject this source."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "JS heap",
						value: sensorValue(client.heapState, client.heap ? formatBytes(client.heap.used) : "—"),
						note: client.heapReason || (client.heap ? `Limit ${formatBytes(client.heap.limit)}` : "")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "GPU name",
						value: client.gpuRenderer || sensorValue(client.gpuState, "—"),
						note: [client.gpuVendor, client.gpuReason].filter(Boolean).join(" · ")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Cores",
						value: client.cores == null ? "—" : String(client.cores),
						note: client.deviceMemoryGb == null ? "deviceMemory not reported" : `About ${client.deviceMemoryGb} GB RAM`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Screen",
						value: client.screenW && client.screenH ? `${client.screenW}×${client.screenH}` : "—",
						note: client.dpr ? `Pixel ratio ${formatFixed(client.dpr, 2)}` : ""
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-4 text-sm font-medium text-fg",
				children: "App server"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-xs text-muted",
				children: [
					"The machine running Facet, not this phone or laptop. Last sample ",
					age,
					"."
				]
			}),
			snap.hostError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-fg",
				children: snap.hostError
			}) : null,
			!host && !snap.hostError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Waiting for the first sample."
			}) : null,
			host ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "System CPU",
						value: host.cpuPercent == null ? "—" : `${formatPct(host.cpuPercent)}%`,
						note: host.note
					}),
					host.cores.map((core, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-b border-fg/10 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-baseline justify-between gap-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted",
								children: ["Core ", index]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums text-fg",
								children: core.percent == null ? "—" : `${formatPct(core.percent)}%`
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "meter mt-2",
							"aria-hidden": true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${Math.max(0, Math.min(100, core.percent ?? 0))}%` } })
						})]
					}, `${core.model}-${index}`)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "CPU model",
						value: host.cpuModel,
						note: host.cores[0]?.speedMHz ? `${host.cores[0].speedMHz} MHz reported` : "Clock speed not reported by the host"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Process CPU",
						value: host.processCpuPercentOfMachine == null ? "—" : `${formatPct(host.processCpuPercentOfMachine)}% of machine`,
						note: host.processCpuPercentOfOneCore == null ? "" : `${formatPct(host.processCpuPercentOfOneCore)}% of one core`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Load",
						value: host.loadavg.map((n) => formatFixed(n, 2)).join("  "),
						note: "1, 5, and 15 minute load"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Memory",
						value: host.memPercent == null ? "—" : `${formatPct(host.memPercent)}%`,
						note: `${formatBytes(host.memUsedBytes)} of ${formatBytes(host.memTotalBytes)}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Process RSS",
						value: formatBytes(host.processRss),
						note: `Heap ${formatBytes(host.processHeapUsed)} / ${formatBytes(host.processHeapTotal)}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Uptime",
						value: formatDuration$1(host.uptimeSec),
						note: `${host.platform} ${host.arch} · ${host.release}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Host",
						value: host.hostname,
						note: `${host.logicalCpus} logical CPUs · window ${Math.round(host.sampleWindowMs)} ms`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "GPU util",
						value: host.gpu.available ? `${formatPct(host.gpu.utilPercent)}%` : "Unavailable",
						note: host.gpu.available ? `${host.gpu.name} · ${host.gpu.source}` : host.gpu.reason
					}),
					host.thermal.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Thermal",
						value: "Unavailable",
						note: "No thermal zone files on this server."
					}) : host.thermal.map((zone) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: zone.type,
						value: `${formatFixed(zone.celsius, 1)}°C`,
						note: zone.zone
					}, zone.zone))
				]
			}) : null
		]
	});
}
function GenericRow({ label, slot }) {
	const value = slot.state === "live" ? slot.scalar != null ? `${formatFixed(slot.scalar, 1)} ${slot.unit}` : slot.quaternion ? slot.quaternion.map((n) => formatFixed(n, 2)).join(" ") : slot.x != null ? `${formatFixed(Math.hypot(slot.x, slot.y ?? 0, slot.z ?? 0), 2)} ${slot.unit}` : "Live" : sensorValue(slot.state, "—");
	const note = slot.state === "live" && slot.x != null ? `x ${formatFixed(slot.x, 2)} y ${formatFixed(slot.y ?? 0, 2)} z ${formatFixed(slot.z ?? 0, 2)}` : slot.reason;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
		label,
		value,
		note
	});
}
function Row({ label, value, note }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "border-b border-fg/10 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-baseline justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
				className: "text-sm text-muted",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
				className: "max-w-[60%] text-right text-sm font-medium break-words tabular-nums text-fg",
				children: value
			})]
		}), note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted",
			children: note
		}) : null]
	});
}
function Slider({ label, min, max, step, value, display, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "grid gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex items-baseline justify-between text-sm text-fg",
			children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-muted tabular-nums",
				children: display
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: "field-range",
			type: "range",
			min,
			max,
			step,
			value,
			onChange: (event) => onChange(Number(event.target.value))
		})]
	});
}
function IconButton({ label, onClick, pressed, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": label,
		title: label,
		"aria-pressed": pressed,
		onClick,
		className: `grid size-11 place-items-center rounded-lg border text-fg ${pressed ? "border-accent bg-accent text-bg" : "border-fg/15"}`,
		children
	});
}
function TextButton({ children, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "h-11 rounded-lg bg-accent px-3 text-sm font-medium text-bg",
		onClick,
		children
	});
}
function Spark({ values }) {
	if (values.length < 2) return null;
	const d = values.map((value, index) => {
		const x = index / (values.length - 1) * 100;
		const y = 26 - Math.min(1, Math.max(0, value)) * 22;
		return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
	}).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 100 28",
		className: "mt-3 h-7 w-full",
		"aria-hidden": true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d,
			fill: "none",
			stroke: "var(--color-accent)",
			strokeWidth: "1.5"
		})
	});
}
function labelMode(mode) {
	if (mode === "spectrum") return "Spectrum";
	if (mode === "tide") return "Tide";
	if (mode === "ink") return "Ink";
	if (mode === "split") return "Split";
	return "Heat";
}
function sensorValue(state, liveText) {
	if (state === "live") return liveText;
	if (state === "waiting" || state === "idle") return "Waiting";
	if (state === "needs-gesture") return "Needs allow";
	if (state === "denied") return "Denied";
	return "Unavailable";
}
function networkValue(client) {
	if (client.networkState !== "live" || !client.network) return "—";
	if (client.network.downlink != null) return `${formatFixed(client.network.downlink, 1)} Mb/s`;
	return client.network.effectiveType ?? "—";
}
function networkNote(client) {
	if (!client.network) return "";
	const parts = [];
	if (client.network.effectiveType) parts.push(client.network.effectiveType);
	if (client.network.rtt != null) parts.push(`RTT ${Math.round(client.network.rtt)} ms`);
	if (client.network.saveData) parts.push("data saver");
	return parts.join(" · ");
}
function formatDuration$1(seconds) {
	const whole = Math.max(0, Math.round(seconds));
	const h = Math.floor(whole / 3600);
	const m = Math.floor(whole % 3600 / 60);
	if (h > 0) return `${h}h ${m}m`;
	return `${m}m ${whole % 60}s`;
}
var PRESSURE_SCALE = {
	nominal: .12,
	fair: .4,
	serious: .72,
	critical: 1
};
function clamp01$1(n) {
	if (!Number.isFinite(n)) return 0;
	return Math.min(1, Math.max(0, n));
}
function hypot3(x, y, z) {
	if (x == null || y == null || z == null) return null;
	if (![
		x,
		y,
		z
	].every(Number.isFinite)) return null;
	return Math.hypot(x, y, z);
}
function computeDrive(input, client, host, hostError, response) {
	const meta = inputMeta(input);
	const waiting = (detail, secondary = "") => ({
		status: "waiting",
		value: "—",
		unit: "",
		detail,
		secondary,
		draw: null
	});
	const blocked = (detail) => ({
		status: "unavailable",
		value: "—",
		unit: "",
		detail,
		secondary: "",
		draw: null
	});
	const spin = (primary, alt, value, unit, detail, secondary = "") => ({
		status: "live",
		value,
		unit,
		detail,
		secondary,
		draw: {
			motion: "spin",
			theta: 0,
			mag: primary,
			primary: clamp01$1(primary),
			alt: clamp01$1(alt),
			rate: clamp01$1(primary),
			history: clamp01$1(primary)
		}
	});
	const aim = (theta, mag, rate, value, unit, detail, secondary = "", history = mag) => ({
		status: "live",
		value,
		unit,
		detail,
		secondary,
		draw: {
			motion: "aim",
			theta,
			mag: clamp01$1(mag * (response / 8)),
			primary: clamp01$1(mag),
			alt: clamp01$1(mag),
			rate: clamp01$1(rate),
			history: clamp01$1(history)
		}
	});
	switch (input) {
		case "pointer": {
			const p = client.pointer;
			if (!p) return waiting("Move across the field. Nothing has been drawn yet.");
			const theta = Math.atan2(p.ny, p.nx);
			const mag = Math.min(1, Math.hypot(p.nx, p.ny));
			const where = p.inside ? "Inside the field" : "Last point, pointer is outside";
			return aim(theta, mag, p.rate, `${Math.round(p.x)}, ${Math.round(p.y)}`, "px", `${where}. ${p.pointerType}.`, p.pointerType === "pen" ? `Pressure ${formatFixed(p.pressure, 2)}` : `Speed ${formatFixed(p.speed, 2)} /s`, mag);
		}
		case "motion": {
			if (client.motionState === "needs-gesture") return waiting("This browser needs permission before it will send motion.");
			if (client.motionState === "denied") return blocked(client.motionReason || "Motion permission was denied.");
			if (client.motionState !== "live" || !client.motion) return blocked(client.motionReason || "No motion events from this device.");
			const m = client.motion;
			const primary = clamp01$1(m.intensity / 12);
			return spin(primary, primary, formatFixed(m.intensity, 2), "m/s²", m.withoutGravity ? "User acceleration, gravity removed." : "Change from gravity, because linear acceleration was null.", `x ${formatFixed(m.x, 2)}  y ${formatFixed(m.y, 2)}  z ${formatFixed(m.z, 2)}`);
		}
		case "tilt": {
			if (client.orientationState === "needs-gesture") return waiting("This browser needs permission before it will send tilt.");
			if (client.orientationState === "denied") return blocked(client.orientationReason || "Orientation permission was denied.");
			if (client.orientationState !== "live" || !client.orientation) return blocked(client.orientationReason || "No orientation events from this device.");
			const o = client.orientation;
			const nx = clamp11(o.gamma / 40);
			const ny = clamp11(o.beta / 40);
			const mag = Math.min(1, Math.hypot(nx, ny));
			return aim(Math.atan2(ny, nx), mag, mag, `${formatFixed(o.beta, 0)}°, ${formatFixed(o.gamma, 0)}°`, "pitch, roll", "Beta is pitch, gamma is roll.", Number.isFinite(o.alpha) ? `Compass ${formatFixed(o.alpha, 0)}°` : "No compass heading", mag);
		}
		case "accel": return vectorSpin(client.generic.accelerometer, "Accelerometer", 20);
		case "linear": return vectorSpin(client.generic.linear, "Linear acceleration", 12);
		case "gyro": return vectorSpin(client.generic.gyro, "Gyroscope", 6);
		case "gravity": return vectorAim(client.generic.gravity, "Gravity");
		case "magnet": return vectorSpin(client.generic.magnetometer, "Magnetometer", 100);
		case "light": {
			const s = client.generic.light;
			if (s.state !== "live" || s.scalar == null) return sensorBlock(s.state, s.reason, "Ambient light");
			const lux = s.scalar;
			return spin(clamp01$1(lux / 1e3), clamp01$1(lux / 1e3), formatFixed(lux, lux >= 100 ? 0 : 1), "lux", "Drive uses lux / 1000, capped at 1. The number is the raw reading.", s.reason);
		}
		case "orient": {
			const s = client.generic.orientation;
			if (s.state !== "live" || !s.quaternion) return sensorBlock(s.state, s.reason, "Relative orientation");
			const tilt = quatTilt(s.quaternion);
			const nx = clamp11(tilt.roll / .8);
			const ny = clamp11(tilt.pitch / .8);
			const mag = Math.min(1, Math.hypot(nx, ny));
			return aim(Math.atan2(ny, nx), mag, mag, `${formatFixed(tilt.pitch * 180 / Math.PI, 0)}°, ${formatFixed(tilt.roll * 180 / Math.PI, 0)}°`, "pitch, roll", "From the relative orientation quaternion.", s.reason, mag);
		}
		case "battery": {
			if (client.batteryState !== "live" || !client.battery) return blocked(client.batteryReason || "Battery Status API is not available in this browser.");
			const b = client.battery;
			const level = clamp01$1(b.level);
			return spin(level, b.charging ? .92 : .38, formatPct(level * 100), "%", b.charging ? "Charging. Level sets spin, charging lifts the radius." : "On battery. Level sets spin.", chargingLabel(b));
		}
		case "network": {
			if (client.networkState !== "live" || !client.network) return blocked(client.networkReason || "Network Information API is not available.");
			const n = client.network;
			if (n.downlink == null && !n.effectiveType) return blocked("The browser exposed the network API but no downlink or type.");
			const primary = n.downlink != null ? clamp01$1(n.downlink / 10) : typeScale(n.effectiveType);
			return spin(primary, n.rtt != null ? clamp01$1(1 - n.rtt / 400) : primary, n.downlink != null ? formatFixed(n.downlink, 1) : n.effectiveType ?? "—", n.downlink != null ? "Mb/s" : "", n.downlink != null ? "Downlink sets spin. Lower latency draws a larger radius." : "Only the connection type is available, so spin follows that category.", n.rtt != null ? `RTT ${Math.round(n.rtt)} ms${n.saveData ? " · data saver" : ""}` : n.saveData ? "Data saver on" : "");
		}
		case "frame": {
			if (client.frameMs == null) return waiting("Waiting for the first animation frame.");
			const ms = client.frameMs;
			const primary = clamp01$1((ms - 14) / 36);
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
			return spin(clamp01$1(ratio), clamp01$1(ratio), formatBytes(h.used), "used", `Of a ${formatBytes(h.limit)} limit.`, `Total ${formatBytes(h.total)}`);
		}
		case "cpu":
		case "process":
		case "memory":
		case "load":
		case "thermal":
		case "gpu": return hostDrive(input, host, hostError, meta.label);
		default: return blocked("That input is not wired.");
	}
}
function hostDrive(input, host, hostError, label) {
	if (hostError) return {
		status: "unavailable",
		value: "—",
		unit: "",
		detail: hostError,
		secondary: "",
		draw: null
	};
	if (!host) return {
		status: "waiting",
		value: "—",
		unit: "",
		detail: `Reading ${label.toLowerCase()} from the app server.`,
		secondary: "",
		draw: null
	};
	const mem = host.memPercent;
	const memAlt = mem == null ? .5 : clamp01$1(mem / 100);
	const windowNote = `Sampled over ${Math.round(host.sampleWindowMs)} ms. ${host.note}`;
	if (input === "cpu") {
		if (host.cpuPercent == null) return {
			status: "unavailable",
			value: "—",
			unit: "",
			detail: "CPU counters did not advance between reads.",
			secondary: "",
			draw: null
		};
		const primary = clamp01$1(host.cpuPercent / 100);
		return {
			status: "live",
			value: formatPct(host.cpuPercent),
			unit: "%",
			detail: "System CPU sets spin speed. Server memory sets radius.",
			secondary: mem == null ? windowNote : `Memory ${formatPct(mem)}% · ${windowNote}`,
			draw: {
				motion: "spin",
				theta: 0,
				mag: primary,
				primary,
				alt: memAlt,
				rate: primary,
				history: primary
			}
		};
	}
	if (input === "process") {
		const pct = host.processCpuPercentOfMachine;
		if (pct == null) return {
			status: "unavailable",
			value: "—",
			unit: "",
			detail: "Process CPU time was not available.",
			secondary: "",
			draw: null
		};
		const primary = clamp01$1(pct / 100);
		const one = host.processCpuPercentOfOneCore;
		return {
			status: "live",
			value: formatPct(pct),
			unit: "% of machine",
			detail: "Share of the whole machine used by this server process.",
			secondary: one == null ? windowNote : `${formatPct(one)}% of one core · ${windowNote}`,
			draw: {
				motion: "spin",
				theta: 0,
				mag: primary,
				primary,
				alt: memAlt,
				rate: primary,
				history: primary
			}
		};
	}
	if (input === "memory") {
		if (mem == null) return {
			status: "unavailable",
			value: "—",
			unit: "",
			detail: "Memory totals were not reported.",
			secondary: "",
			draw: null
		};
		const primary = clamp01$1(mem / 100);
		return {
			status: "live",
			value: formatPct(mem),
			unit: "%",
			detail: "RAM in use on the app server.",
			secondary: `${formatBytes(host.memUsedBytes)} of ${formatBytes(host.memTotalBytes)}`,
			draw: {
				motion: "spin",
				theta: 0,
				mag: primary,
				primary,
				alt: primary,
				rate: primary,
				history: primary
			}
		};
	}
	if (input === "load") {
		const [one, five, fifteen] = host.loadavg;
		const denom = Math.max(1, host.logicalCpus);
		const primary = clamp01$1(one / denom);
		return {
			status: "live",
			value: formatFixed(one, 2),
			unit: "1 min",
			detail: `Drive uses 1-minute load / ${denom} CPUs, capped at 1.`,
			secondary: `5 min ${formatFixed(five, 2)} · 15 min ${formatFixed(fifteen, 2)}`,
			draw: {
				motion: "spin",
				theta: 0,
				mag: primary,
				primary,
				alt: memAlt,
				rate: primary,
				history: primary
			}
		};
	}
	if (input === "thermal") {
		const zone = host.thermal[0];
		if (!zone) return {
			status: "unavailable",
			value: "—",
			unit: "",
			detail: "No thermal zone files on this server.",
			secondary: "",
			draw: null
		};
		const primary = clamp01$1((zone.celsius - 20) / 70);
		return {
			status: "live",
			value: formatFixed(zone.celsius, 1),
			unit: "°C",
			detail: `${zone.type} (${zone.zone}). Drive maps 20–90°C onto the pattern. The number is the raw temperature.`,
			secondary: host.thermal.length > 1 ? `${host.thermal.length} zones` : "",
			draw: {
				motion: "spin",
				theta: 0,
				mag: primary,
				primary,
				alt: primary,
				rate: primary,
				history: primary
			}
		};
	}
	if (!host.gpu.available) return {
		status: "unavailable",
		value: "—",
		unit: "",
		detail: host.gpu.reason,
		secondary: "",
		draw: null
	};
	const primary = clamp01$1(host.gpu.utilPercent / 100);
	return {
		status: "live",
		value: formatPct(host.gpu.utilPercent),
		unit: "%",
		detail: `${host.gpu.name}. Source ${host.gpu.source}.`,
		secondary: host.gpu.tempC == null ? "" : `${formatFixed(host.gpu.tempC, 0)}°C`,
		draw: {
			motion: "spin",
			theta: 0,
			mag: primary,
			primary,
			alt: memAlt,
			rate: primary,
			history: primary
		}
	};
}
function sensorBlock(state, reason, label) {
	if (state === "waiting" || state === "needs-gesture") return {
		status: "waiting",
		value: "—",
		unit: "",
		detail: reason || `Waiting for ${label}.`,
		secondary: "",
		draw: null
	};
	return {
		status: "unavailable",
		value: "—",
		unit: "",
		detail: reason || `${label} is not available in this browser.`,
		secondary: "",
		draw: null
	};
}
function vectorSpin(slot, label, scale) {
	if (slot.state !== "live") return sensorBlock(slot.state, slot.reason, label);
	const mag = hypot3(slot.x, slot.y, slot.z);
	if (mag == null) return sensorBlock("unavailable", slot.reason || `${label} did not include x, y, z.`, label);
	const primary = clamp01$1(mag / scale);
	return {
		status: "live",
		value: formatFixed(mag, 2),
		unit: slot.unit,
		detail: `Drive uses the vector length / ${scale}, capped at 1. The number is the raw length.`,
		secondary: `x ${formatFixed(slot.x ?? 0, 2)}  y ${formatFixed(slot.y ?? 0, 2)}  z ${formatFixed(slot.z ?? 0, 2)}`,
		draw: {
			motion: "spin",
			theta: 0,
			mag: primary,
			primary,
			alt: primary,
			rate: primary,
			history: primary
		}
	};
}
function vectorAim(slot, label) {
	if (slot.state !== "live") return sensorBlock(slot.state, slot.reason, label);
	if (slot.x == null || slot.y == null || slot.z == null) return sensorBlock("unavailable", `${label} did not include a vector.`, label);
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
			history: mag
		}
	};
}
function quatTilt(q) {
	const [x, y, z, w] = q;
	const sinr = 2 * (w * x + y * z);
	const cosr = 1 - 2 * (x * x + y * y);
	const roll = Math.atan2(sinr, cosr);
	const sinp = 2 * (w * y - z * x);
	return {
		pitch: Math.abs(sinp) >= 1 ? Math.sign(sinp) * (Math.PI / 2) : Math.asin(sinp),
		roll
	};
}
function clamp11(n) {
	if (!Number.isFinite(n)) return 0;
	return Math.min(1, Math.max(-1, n));
}
function typeScale(type) {
	if (type === "slow-2g") return .12;
	if (type === "2g") return .28;
	if (type === "3g") return .5;
	if (type === "4g") return .82;
	return .4;
}
function chargingLabel(b) {
	if (b.chargingTime != null && Number.isFinite(b.chargingTime)) return `Full in ${formatDuration(b.chargingTime)}`;
	if (b.dischargingTime != null && Number.isFinite(b.dischargingTime)) return `Empty in ${formatDuration(b.dischargingTime)}`;
	return "";
}
function formatDuration(seconds) {
	const m = Math.round(seconds / 60);
	if (m < 60) return `${m} min`;
	return `${Math.floor(m / 60)} h ${m % 60} min`;
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var readHostMetrics = createServerFn({ method: "GET" }).handler(createSsrRpc("600150850b3c8698353f850217785705fb19b1c817a8de56494878d7c38ea63c"));
function foldAngle(theta, segments, mirror) {
	const slice = Math.PI * 2 / Math.max(3, segments);
	let a = theta % (Math.PI * 2);
	if (a < 0) a += Math.PI * 2;
	if (!mirror) return a % slice - slice / 2;
	const doubled = slice * 2;
	const m = a % doubled;
	return (m <= slice ? m : doubled - m) - slice / 2;
}
function colorFor(mode, settings, segment, harmonic, mag, theta) {
	const satBase = mode === "ink" ? settings.saturation * .22 : settings.saturation;
	let hue = settings.hue;
	if (mode === "spectrum") hue = (settings.hue + theta * 180 / Math.PI + segment * 8 + harmonic * 16) % 360;
	else if (mode === "tide") hue = (settings.hue + mag * 28 + harmonic * 7) % 360;
	else if (mode === "split") hue = (settings.hue + segment % 2 * 180 + harmonic * 10) % 360;
	else if (mode === "heat") hue = (settings.hue + 36 - mag * 150 + harmonic * 6) % 360;
	if (hue < 0) hue += 360;
	const light = mode === "ink" ? 78 - harmonic * 6 : 64 - harmonic * 5;
	const fillA = .34 - harmonic * .04;
	const strokeA = .9 - harmonic * .1;
	return {
		fill: `hsla(${hue} ${satBase}% ${light}% / ${Math.max(.05, fillA)})`,
		stroke: `hsla(${hue} ${satBase}% ${Math.min(92, light + 8)}% / ${Math.max(.35, strokeA)})`
	};
}
var Kaleidoscope = class {
	canvas;
	ctx;
	field = "#0e1218";
	width = 0;
	height = 0;
	dpr = 1;
	prev = [];
	sm = {
		theta: 0,
		mag: 0,
		primary: 0,
		alt: 0,
		rate: 0
	};
	smoothReady = false;
	phase = 0;
	constructor(canvas) {
		this.canvas = canvas;
		const ctx = canvas.getContext("2d", {
			alpha: false,
			desynchronized: true
		});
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
	render(dt, sample, settings, penScale) {
		const smoothed = this.follow(dt, sample, settings.smoothing);
		const ctx = this.ctx;
		const fade = 1 - Math.pow(1 - settings.fade, dt * 60);
		ctx.globalCompositeOperation = "source-over";
		ctx.globalAlpha = fade;
		ctx.fillStyle = this.field;
		ctx.fillRect(0, 0, this.width, this.height);
		ctx.globalAlpha = 1;
		const segments = settings.segments;
		const slice = Math.PI * 2 / segments;
		const maxR = Math.min(this.width, this.height) * .46;
		const gain = settings.response / 8;
		if (smoothed.motion === "spin") {
			const step = smoothed.primary * gain * 6 * dt;
			const steps = Math.min(5, Math.max(1, Math.ceil(Math.abs(step) / .09)));
			const piece = step / steps;
			const radial = clamp01(settings.inner + (1 - settings.inner) * (.22 + .78 * smoothed.alt));
			for (let s = 1; s <= steps; s += 1) {
				this.phase += piece;
				this.stamp(settings, this.phase, radial, smoothed.rate, penScale, slice, maxR, segments);
			}
			return;
		}
		const radial = clamp01(settings.inner + (1 - settings.inner) * smoothed.mag);
		this.stamp(settings, smoothed.theta, radial, smoothed.rate, penScale, slice, maxR, segments);
	}
	follow(dt, sample, tau) {
		const k = 1 - Math.exp(-dt / Math.max(.02, tau));
		if (!this.smoothReady) {
			this.sm = {
				theta: sample.theta,
				mag: sample.mag,
				primary: sample.primary,
				alt: sample.alt,
				rate: sample.rate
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
		return {
			...sample,
			...this.sm
		};
	}
	stamp(settings, theta, radial, rate, penScale, slice, maxR, segments) {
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
				const ang = local + (h - (harmonics - 1) / 2) * slice * .18;
				const hr = r * (1 - h * .12);
				const x = Math.cos(ang) * hr;
				const y = Math.sin(ang) * hr;
				const key = i * 8 + h;
				const prev = this.prev[key];
				const paint = colorFor(settings.colorMode, settings, i, h, radial, theta);
				if (prev) {
					const dx = x - prev.x;
					const dy = y - prev.y;
					const dist = Math.hypot(dx, dy);
					if (dist > maxR * .42) {
						this.prev[key] = {
							x,
							y
						};
						continue;
					}
					if (dist < .35 * this.dpr) continue;
					const mx = (prev.x + x) / 2;
					const my = (prev.y + y) / 2;
					const len = dist || 1;
					const px = -dy / len * dist * .38;
					const py = dx / len * dist * .38;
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
					ctx.lineWidth = settings.stroke * this.dpr * penScale * (1 - h * .12) * (.7 + rate * .6);
					ctx.lineCap = "round";
					ctx.lineJoin = "round";
					ctx.stroke();
				}
				this.prev[key] = {
					x,
					y
				};
			}
			ctx.restore();
		}
		ctx.restore();
	}
};
function clamp01(n) {
	if (!Number.isFinite(n)) return 0;
	return Math.min(1, Math.max(0, n));
}
function FacetStage() {
	const canvasRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const kaleid = new Kaleidoscope(canvas);
		kaleid.readFieldColor();
		kaleid.resize();
		const sensors = attachSensors(live.client, canvas, () => {
			kaleid.breakStroke();
		});
		live.requestMotion = () => sensors.requestMotion();
		live.exportImage = async (format) => {
			const mime = format === "jpeg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";
			const blob = await new Promise((resolve) => {
				canvas.toBlob((result) => resolve(result), mime, .92);
			});
			if (!blob) throw new Error(`${format === "copy" ? "PNG" : format.toUpperCase()} export is not supported in this browser.`);
			if (format === "copy") {
				if (!navigator.clipboard || typeof ClipboardItem === "undefined") throw new Error("This browser cannot copy images to the clipboard.");
				await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
				return "Copied PNG";
			}
			const ext = format === "jpeg" ? "jpg" : format;
			const name = `facet-${(/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-")}.${ext}`;
			const url = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = name;
			link.rel = "noopener";
			document.body.append(link);
			link.click();
			link.remove();
			window.setTimeout(() => URL.revokeObjectURL(url), 2e3);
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
		const loop = (now) => {
			const raw = Math.max(0, (now - last) / 1e3);
			last = now;
			frames += 1;
			const dt = Math.min(.05, raw || .016);
			if (frames > 2) {
				live.client.frameMs = raw * 1e3;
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
				const pen = live.client.pointer?.pointerType === "pen" ? .35 + live.client.pointer.pressure * .9 : 1;
				kaleid.render(dt, drive.draw, state.settings, pen);
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		const unsub = useFacet.subscribe((state, prev) => {
			if (state.input !== prev.input || state.settings.segments !== prev.settings.segments || state.settings.mirror !== prev.settings.mirror) kaleid.breakStroke();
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
			const wait = HOST_INPUTS.has(state.input) ? 750 : state.readings ? 1600 : 4e3;
			if (needed && !document.hidden) try {
				live.host = await readHostMetrics();
				live.hostError = null;
				live.hostReceivedAt = Date.now();
			} catch (err) {
				live.hostError = err instanceof Error ? err.message : "Server reading failed.";
			}
			if (!stopPoll) pollTimer = window.setTimeout(() => void poll(), wait);
		};
		poll();
		const onKey = (event) => {
			const tag = event.target?.tagName;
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref: canvasRef,
		className: "absolute inset-0 h-full w-full touch-none",
		role: "img",
		"aria-label": "Kaleidoscope field. Pointer movement is mirrored into symmetric patterns."
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "relative h-dvh w-full overflow-hidden bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "sr-only",
				children: "Facet kaleidoscope"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FacetStage, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "vignette pointer-events-none absolute inset-0" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FacetHud, {})
		]
	});
}
//#endregion
export { Home as component };
