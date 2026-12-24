import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { existsSync, mkdirSync } from "node:fs";
import { once } from "node:events";
Object.assign(process.env, { DB: ":memory:", DEMO: "1", SUNAT_MODE: "beta" });
const { server } = await import("./server.mjs");
const executablePath = [
  process.env.CHROMIUM_PATH,
  chromium.executablePath(),
  process.env["ProgramFiles(x86)"] + "/Microsoft/Edge/Application/msedge.exe",
  process.env.ProgramFiles + "/Google/Chrome/Application/chrome.exe",
  "/usr/bin/chromium",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((path) => path && existsSync(path));
assert(executablePath, "Define CHROMIUM_PATH con la ruta del navegador");
mkdirSync("scratch", { recursive: true });
const b = await chromium.launch({
  ...(executablePath.endsWith("msedge.exe") && !process.env.CHROMIUM_PATH
    ? { channel: "msedge" }
    : { executablePath }),
  chromiumSandbox: process.platform === "win32",
});
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const p = await b.newPage();
  const errors = [];
  const expectedErrors = new Map();
  p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (msg) => {
    if (msg.type() === "error" && !expectedErrors.has(msg.location().url))
      errors.push(msg.text());
  });
  p.on("response", (res) => {
    if (res.status() >= 400 && expectedErrors.get(res.url()) !== res.status())
      errors.push(res.status() + " " + res.url());
  });
  await p.goto("http://127.0.0.1:" + server.address().port);
  await p.waitForSelector(".room");
  for (const width of [1440, 1280, 1024, 768, 390, 375, 320]) {
    await p.setViewportSize({ width, height: 900 });
    await p.evaluate(() => document.fonts.ready);
    assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    await p.screenshot({ path: "scratch/" + width + ".png" });
  }
  const filter = p.getByLabel("Filtrar por estado");
  await filter.selectOption("5");
  assert.equal(await p.locator(".room").count(), 1);
  await filter.selectOption("0");
  assert.equal(await p.locator(".room").count(), 24);
  await p.setViewportSize({ width: 1280, height: 800 });
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).last().click();
  const choose = async (name, value) =>
    p.locator('[name="' + name + '"]').selectOption(value);
  const submit = () => p.locator("form button.primary").click();
  await click("Nueva reserva");
  await choose("room", "1");
  await choose("guest", "2");
  await submit();
  await p.locator(".room").first().click();
  await click("Gestionar estadía");
  await click("Registrar entrada");
  await p.locator(".room").first().click();
  await click("Gestionar estadía");
  await click("Ampliar estadía");
  await submit();
  await p.getByText("Confirmar ampliación").waitFor({ state: "hidden" });
  await click("Añadir consumo");
  await submit();
  await click("Cobrar");
  await submit();
  await click("Registrar salida");
  await submit();
  await click("Crear comprobante");
  await submit();
  await p.getByText("Sin validez fiscal").waitFor();
  assert.match(await p.locator(".dialog").innerText(), /S\/ 195\.00/);
  await click("Cerrar");
  for (const label of [
    "Reservas",
    "Huéspedes",
    "Habitaciones",
    "Caja",
    "Facturación",
    "Inventario",
    "Reportes",
    "Usuarios",
    "Configuración",
  ]) {
    await click(label);
    await p.locator("h1").getByText(label).waitFor();
  }
  await click("Caja");
  await click("Cerrar caja");
  const dialog = p.getByRole("dialog");
  const { shift } = await (
    await p.request.get(new URL("/api/state", p.url()).href)
  ).json();
  const change = await p.request.post(new URL("/api/move", p.url()).href, {
    data: {
      kind: "Ingreso",
      method: "Efectivo",
      amount: "1",
      note: "Segundo terminal",
      shiftId: shift.id,
    },
  });
  assert.equal(change.status(), 200);
  await dialog.locator('[name="amount"]').fill(String(shift.cash / 100));
  expectedErrors.set(new URL("/api/close", p.url()).href, 409);
  await submit();
  await p
    .getByRole("alert")
    .filter({ hasText: /Cambió el efectivo/ })
    .waitFor();
  await p.getByText("Segundo terminal").waitFor();
  assert.equal(await dialog.count(), 0);
  await click("Cerrar caja");
  await dialog.locator('[name="amount"]').fill(String(shift.cash / 100 + 1));
  expectedErrors.set(new URL("/api/close", p.url()).href, 401);
  await p.route("**/api/close", (route) =>
    route.fulfill({
      status: 401,
      json: { user: null, error: "Sesión vencida" },
    }),
  );
  await submit();
  await p
    .getByRole("alert")
    .filter({ hasText: /Sesión vencida/ })
    .waitFor();
  assert.equal(await p.locator(".toast, .dialog, main").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "OK · Recepción, reserva, consumo, cobro, salida, comprobante y navegación",
  );
} finally {
  server.close();
  await b.close();
}
