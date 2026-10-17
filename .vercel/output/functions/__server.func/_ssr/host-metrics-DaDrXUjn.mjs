import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/host-metrics-DaDrXUjn.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var readHostMetrics_createServerFn_handler = createServerRpc({
	id: "600150850b3c8698353f850217785705fb19b1c817a8de56494878d7c38ea63c",
	name: "readHostMetrics",
	filename: "src/lib/host-metrics.ts"
}, (opts) => readHostMetrics.__executeServer(opts));
var readHostMetrics = createServerFn({ method: "GET" }).handler(readHostMetrics_createServerFn_handler, async () => {
	const { sampleHostMetrics } = await import("./host-sample.server-223LquDB.mjs");
	return sampleHostMetrics();
});
//#endregion
export { readHostMetrics_createServerFn_handler };
