// Runs Python (Pyodide) off the screen thread: the page sends {id, fn, args}, gets {id, ok, value|error}.
import { loadPyodide } from "./pyodide/pyodide.mjs";
let A = null;
const ready = (async () => {
  postMessage({ progress: "python" });
  const py = await loadPyodide({ indexURL: new URL("./pyodide/", import.meta.url).href });
  postMessage({ progress: "code" });
  const r = await fetch("py.zip");
  py.unpackArchive(new Uint8Array(await r.arrayBuffer()), "zip", { extractDir: "/home/pyodide/app" });
  py.runPython("import sys; sys.path.insert(0, '/home/pyodide/app'); import mobile_api as A");
  A = py.globals.get("A");
  postMessage({ progress: "ready" });
})().catch(e => postMessage({ fatal: String(e && e.message || e) }));

onmessage = async (ev) => {
  const { id, fn, args } = ev.data;
  try {
    await ready;
    const v = A[fn](...(args || []));
    postMessage({ id, ok: true, value: v });
  } catch (e) {
    postMessage({ id, ok: false, error: String(e && e.message || e) });
  }
};
