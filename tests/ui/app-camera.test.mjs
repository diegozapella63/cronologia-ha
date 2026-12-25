// tests/ui: a câmera do próprio app (o Tirar foto e o Digitalizar com IA), no app inteiro com a MockApi da prévia e uma
// câmera de mentira: sem câmera no navegador (http ou não deixa), aberta (a lanterna quando há), recusada ou quebrada,
// fechada enquanto abria; a lanterna liga e, recusada, some; fechar solta a câmera e as fotos; o Pronto leva as fotos para
// a Conversa, para o Trazer eventos ou para a revisão; o Escolher foto da câmera volta à escolha de arquivos.
import { registerHooks } from "node:module";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

registerHooks({ load: (url, ctx, next) => (url.endsWith(".woff2") ? { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true } : next(url, ctx)) });
globalThis.__APP_VERSION__ = "0.0.0";
const defs = {};
globalThis.customElements = { define: (n, c) => (defs[n] = c), get: (n) => defs[n] };
globalThis.location = new URL("http://localhost:8099/");
const guardado = {};
globalThis.localStorage = { getItem: (k) => (k in guardado ? guardado[k] : null), setItem: (k, v) => (guardado[k] = String(v)), removeItem: (k) => delete guardado[k] };
const { installDom } = await import("../_dom.mjs");
installDom();
for (const [nome, fn] of Object.entries({ pushState: (s) => (history.state = s), replaceState: (s) => (history.state = s), back() {}, forward() {}, go() {} }))
  if (typeof history[nome] !== "function") history[nome] = fn;
const { render, text } = await import("../_lit.mjs");
await import("../../frontend/src/cronologia-app.js");
const { MockApi } = await import("../../frontend/preview/mock-api.js");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function abrir() {
  const app = new defs["cronologia-app"]();
  if (!app.renderRoot) Object.defineProperty(app, "renderRoot", { value: { querySelector: () => null, querySelectorAll: () => [] }, configurable: true });
  app.api = new MockApi();
  await app._start();
  for (let i = 0; i < 100 && !app._ready; i++) await espera(10);
  assert.equal(app._ready, true, app._bootError || "the app opened");
  return app;
}

/** A camera: its tracks stop, the torch (when it has one) obeys or refuses. */
function camera({ torch = false, recusaLuz = false } = {}) {
  const track = { parado: false, luz: null, stop() { this.parado = true; }, getCapabilities: () => (torch ? { torch: true } : {}), applyConstraints: async (c) => { if (recusaLuz) throw new Error("não"); track.luz = c.advanced[0].torch; } };
  return { track, stream: { getTracks: () => [track], getVideoTracks: () => [track] } };
}
const video = { srcObject: null, tocou: 0, play() { this.tocou++; return Promise.resolve(); } };
async function comCamera(md) {
  Object.defineProperty(globalThis, "navigator", { value: { mediaDevices: md }, configurable: true, writable: true });
  const app = await abrir();
  Object.defineProperty(app, "renderRoot", { value: { querySelector: (s) => (s === ".cam video" ? video : null), querySelectorAll: () => [] }, configurable: true });
  Object.defineProperty(app, "updateComplete", { get: () => Promise.resolve(true), configurable: true });
  app._popEntry = () => Promise.resolve();
  return app;
}

describe("the camera of the app", () => {
  it("no camera in the browser: on http, says the address; else, says the browser does not let", async () => {
    const app = await comCamera(undefined);
    globalThis.isSecureContext = false;
    await app._openCamera();
    assert.equal(app._cam.status, "error");
    assert.equal(app._cam.error, "A câmera não abre aqui. Escolha uma foto.");
    app._cam = null;
    globalThis.isSecureContext = true;
    await app._openCamera({ chat: true });
    assert.match(app._cam.error, /Este navegador não deixa/);
    assert.equal(app._cam.chat, true);
  });

  it("open: the video plays; the torch only when the camera has one, and it turns on; refused, it goes", async () => {
    const c = camera({ torch: true });
    const app = await comCamera({ getUserMedia: async () => c.stream });
    await app._openCamera();
    assert.deepEqual([app._cam.status, app._cam.torchOk], ["live", true]);
    assert.equal(video.srcObject, c.stream);
    assert.equal(video.tocou, 1);
    await app._toggleTorch();
    assert.equal(c.track.luz, true);
    assert.equal(app._cam.torch, true);
    const r = camera({ torch: true, recusaLuz: true });
    app._stream = r.stream;
    await app._toggleTorch();
    assert.equal(app._cam.torchOk, false);
    app._stream = null;
    await app._toggleTorch();
    app._closeCamera();
    assert.equal(c.track.parado, false, "the stream was swapped: the one in use stops");
    assert.equal(app._cam, null);
    app._closeCamera();
  });

  it("refused, broken, or closed while it opened (the camera is let go)", async () => {
    let app = await comCamera({ getUserMedia: async () => Promise.reject(Object.assign(new Error("x"), { name: "NotAllowedError" })) });
    await app._openCamera();
    assert.match(app._cam.error, /Sem permissão para usar a câmera/);
    app = await comCamera({ getUserMedia: async () => Promise.reject(new Error("quebrou")) });
    await app._openCamera();
    assert.match(app._cam.error, /Não consegui abrir a câmera/);
    const c = camera();
    app = await comCamera({ getUserMedia: async () => ((app._cam = null), c.stream) });
    await app._openCamera();
    assert.equal(c.track.parado, true);
    assert.equal(app._stream, undefined);
    app = await comCamera({ getUserMedia: async () => Promise.reject(new Error("x")).finally(() => (app._cam = null)) });
    await app._openCamera();
    assert.equal(app._cam, null, "closed: nothing to say");
  });

  it("closing lets the photos go, unless they were used; a shot needs the video and fewer than 6", async () => {
    const app = await comCamera({ getUserMedia: async () => camera().stream });
    const soltas = [];
    const revoke = URL.revokeObjectURL;
    URL.revokeObjectURL = (u) => soltas.push(u);
    app._cam = { shots: [{ url: "blob:1" }], used: false };
    app._closeCamera(true);
    app._cam = { shots: [{ url: "blob:2" }], used: true };
    app._closeCamera(true);
    URL.revokeObjectURL = revoke;
    assert.deepEqual(soltas, ["blob:1"]);
    app._cam = { shots: Array(6).fill({}) };
    video.videoWidth = 1000;
    await app._shoot();
    video.videoWidth = 0;
    app._cam = { shots: [] };
    await app._shoot();
    assert.equal(app._cam.shots.length, 0);
    app._cam = null;
    await app._useShots();
  });

  it("Pronto: the photos go to the Conversa, to the Trazer eventos (its step), or to the reading", async () => {
    const app = await comCamera({});
    const foi = [];
    app._chatAddShots = (s) => foi.push(["conversa", s.length]);
    app._readImages = (s, mais) => foi.push(["ler", s.length, mais]);
    app._passoEntra = () => foi.push(["passo"]);
    app._openImport = async (p) => foi.push(["importar", p]);
    app._cam = { shots: [{ url: "a" }], chat: true };
    await app._useShots();
    app._sheet = "import";
    app._parentSheet = null;
    history.state = { rvSheet: true, rvCam: true };
    app._cam = { shots: [{ url: "a" }, { url: "b" }] };
    await app._useShots();
    app._sheet = null;
    history.state = {};
    app._cam = { shots: [{ url: "a" }] };
    await app._useShots();
    assert.deepEqual(foi, [["conversa", 1], ["passo"], ["ler", 2, false], ["importar", "pick"], ["ler", 1, undefined]]);
  });

  it("Escolher foto from the camera: in the Conversa, its clip; in Trazer eventos, the entry stays for the choice; else back to review", async () => {
    const app = await comCamera({});
    const foi = [];
    app._chatAttach = (k) => foi.push(["clipe", k]);
    app._pickFiles = (k) => foi.push(["arquivos", k]);
    app._cam = { shots: [], chat: true };
    app._cameraFallback();
    app._sheet = "import";
    app._parentSheet = null;
    history.state = { rvSheet: true, rvCam: true };
    app._cam = { shots: [] };
    app._cameraFallback();
    assert.equal(app._sobra, true);
    assert.equal(history.state.rvCam, false);
    app._sheet = "import";
    app._form = { step: "pick" };
    app._cam = { shots: [], appending: true };
    app._cameraFallback();
    assert.equal(app._form.step, "review");
    assert.deepEqual(foi, [["clipe", "fotos"], ["arquivos", "scan"], ["arquivos", "scan"]]);
  });
});
