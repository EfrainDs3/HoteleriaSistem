import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, readFileSync } from "node:fs";
import { SignedXml } from "xml-crypto";
import { DOMParser } from "@xmldom/xmldom";
import { strToU8, zipSync } from "fflate";
import { backup, DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { backupHotel, restoreHotel } from "./backup.mjs";
Object.assign(process.env, {
  DB: ":memory:",
  DEMO: "1",
  SUNAT_MODE: "beta",
  INICIO_F001: "1",
  RUC: "20123456789",
  PFX_PASSWORD: "prueba",
  SOL_USER: "PRUEBA",
  SOL_PASS: "prueba",
  RAZON_SOCIAL: "Hotel & Prueba",
  DOMICILIO: "Av. Prueba 123",
  UBIGEO: "150122",
  DEPARTAMENTO: "Lima",
  DISTRITO: "Miraflores",
  PROVINCIA: "Lima",
});
const { db, tx, day, one, staysSQL, shift, verify, hash } =
  await import("./db.mjs");
const { operate } = await import("./operations.mjs");
const { ubl, sign, send, filename, fiscal } = await import("./sunat.mjs");
const admin = { id: 1, role: "Administrador" };
const act = (a, p) => tx(() => operate(admin, a, p));
const reserve = {
  shiftId: shift().id,
  room: 1,
  guest: 2,
  start: day(),
  end: day(1),
  people: 1,
  method: "Efectivo",
  amount: "10",
};
test("Acceso y permisos", () => {
  const saved = hash("password");
  assert(verify("password", saved));
  assert(!verify("otro", saved));
  assert.throws(
    () => operate({ role: "Recepción" }, "user", {}),
    /administradores/,
  );
  assert(!fiscal().ready);
});
test("Disponibilidad, cobros, inventario y salida", () => {
  const original = shift().cash;
  const stay = act("reserve", reserve);
  assert.throws(() => act("reserve", reserve), /periodo/);
  assert.throws(
    () => act("reserve", { ...reserve, room: 4, people: 12 }),
    /rango/,
  );
  act("checkin", { stay });
  const stock = one("select stock from products where id=1").stock;
  act("charge", { stay, product: 1, qty: 1 });
  assert.throws(() => act("charge", { stay, product: 1, qty: stock }), /stock/);
  assert.equal(one("select stock from products where id=1").stock, stock - 1);
  assert.throws(() => act("checkout", { stay }), /pagada/);
  act("pay", {
    stay,
    amount: "90.00",
    method: "Efectivo",
    shiftId: shift().id,
    expectedPaid: 1000,
  });
  assert.throws(
    () =>
      act("pay", {
        stay,
        amount: "90",
        method: "Efectivo",
        shiftId: shift().id,
        expectedPaid: 10000,
      }),
    /saldo/,
  );
  assert.equal(shift().cash, original + 10000);
  act("checkout", { stay, expectedTotal: 10000 });
  assert.equal(one("select status from rooms where id=1").status, "Limpieza");
  const bill = { stay, type: "01", doc: "20123456789", client: "José & María" };
  act("bill", bill);
  assert.throws(() => act("bill", bill), /UNIQUE/);
  const data = JSON.parse(one("SELECT data FROM bills").data);
  assert.equal(data.total, 10000);
  assert.equal(data.base, 8475);
});
test("Cancelación con devolución y cierre", () => {
  const original = shift().cash;
  const stay = act("reserve", { ...reserve, room: 4 });
  act("cancel", {
    stay,
    method: "Efectivo",
    expectedPaid: 1000,
    shiftId: shift().id,
  });
  assert.equal(shift().cash, original);
  act("close", { amount: "100", shiftId: shift().id, expectedCash: original });
  assert(!shift());
  assert.throws(() => act("reserve", { ...reserve, room: 4 }), /caja/);
  act("open", { amount: "50" });
  assert.equal(shift().cash, 5000);
});
test("Dos recepcionistas no pueden duplicar un cobro ni cerrar un turno desactualizado", () => {
  const { id: shiftId, cash: expectedCash } = shift();
  const stale = { ...reserve, room: 4, shiftId: shiftId - 1 };
  assert.throws(() => act("reserve", stale), /turno/);
  const stay = act("reserve", { ...stale, shiftId });
  const pay = {
    stay,
    amount: "10",
    shiftId,
    expectedPaid: 1000,
    method: "Efectivo",
  };
  act("pay", pay);
  assert.throws(() => act("pay", pay), /saldo/);
  assert.throws(() => act("cancel", pay), /devolver/);
  assert.throws(
    () => act("close", { amount: "50", shiftId, expectedCash }),
    /efectivo esperado/,
  );
  assert.equal(shift().cash, expectedCash + 2000);
  act("cancel", { ...pay, expectedPaid: 2000 });
  assert.equal(shift().cash, expectedCash);
});
test("Datos inválidos no crean movimientos ni alteran fichas de otros huéspedes", () => {
  const shiftId = shift().id;
  const before = shift().cash;
  assert.throws(
    () =>
      act("move", {
        shiftId,
        method: "Efectivo",
        amount: "10",
        note: "Prueba",
        kind: "Otro",
      }),
    /Selección/,
  );
  const booking = { ...reserve, room: 4, shiftId };
  for (const amount of ["abc", "0.001", false, []])
    assert.throws(() => act("reserve", { ...booking, amount }), /Monto/);
  assert.equal(shift().cash, before);
  const newGuest = { id: 2, name: "Prueba", doc: "55555555", docType: "DNI" };
  const stay = act("reserve", { ...booking, guest: "", newGuest });
  assert.notEqual(one("SELECT guest FROM stays WHERE id=?", stay).guest, 2);
  assert.notEqual(one("SELECT doc FROM guests WHERE id=2").doc, newGuest.doc);
});
test("Ampliar la estadía conserva la tarifa y respeta la siguiente reserva", () => {
  const room = 14;
  const booking = { ...reserve, room, amount: 0 };
  const stay = act("reserve", { ...booking, entry: true });
  act("reserve", { ...booking, start: day(3), end: day(5) });
  const extend = (end) => act("extend", { stay, expectedEnd: day(1), end });
  assert.throws(() => extend(day(4)), /periodo/);
  assert.throws(() => extend(day()), /fecha/);
  act("room", {
    id: room,
    num: "206",
    floor: 2,
    type: "Simple",
    cap: 1,
    rate: "120",
  });
  extend(day(3));
  const current = one(staysSQL + " WHERE s.id=?", stay);
  assert.equal(current.total, 28500);
  assert.equal(current.end, day(3));
  assert.throws(() => extend(day(3)), /cambió/);
});
test("El respaldo incluye los cambios del WAL y conserva copias anteriores", async (t) => {
  const dir = mkdtempSync("testcert-backup-");
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const source = join(dir, "origen.sqlite");
  const destination = join(dir, "copias");
  await backup(db, source);
  const active = new DatabaseSync(source);
  try {
    active.exec(
      "PRAGMA journal_mode=WAL; UPDATE hotel SET name='Primer nombre'",
    );
    const first = await backupHotel(source, destination);
    assert(!existsSync(first + "-shm"));
    assert(!existsSync(first + "-wal"));
    active.exec("UPDATE hotel SET name='Segundo nombre'");
    const second = await backupHotel(source, destination);
    assert.notEqual(first, second);
    const recovery = join(dir, "recuperada.sqlite");
    await assert.rejects(
      restoreHotel(first, recovery, "production"),
      /entorno/,
    );
    assert(!existsSync(recovery));
    await restoreHotel(first, recovery, "demo");
    await assert.rejects(restoreHotel(second, recovery, "demo"), /Ya existe/);
    for (const [path, name] of [
      [first, "Primer nombre"],
      [second, "Segundo nombre"],
      [recovery, "Primer nombre"],
    ]) {
      const restored = new DatabaseSync(path, { readOnly: true });
      try {
        assert.equal(
          restored.prepare("SELECT name FROM hotel").get().name,
          name,
        );
        assert.equal(
          restored.prepare("SELECT count(*) n FROM rooms").get().n,
          24,
        );
      } finally {
        restored.close();
      }
    }
  } finally {
    active.close();
  }
});
test("Verificación independiente del XML firmado y recepción SOAP simulada", async (t) => {
  const dir = mkdtempSync("testcert-");
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const gitOpenSSL = process.env.ProgramFiles + "/Git/usr/bin/openssl.exe";
  const executable =
    process.env.OPENSSL_PATH ||
    (process.platform === "win32" && existsSync(gitOpenSSL)
      ? gitOpenSSL
      : "openssl");
  const openssl = (...args) =>
    execFileSync(executable, args, { cwd: dir, stdio: "ignore" });
  openssl(
    "req",
    "-x509",
    "-newkey",
    "rsa:2048",
    "-nodes",
    "-subj",
    "/CN=Prueba",
    "-days",
    "1",
    "-keyout",
    "test.key",
    "-out",
    "test.crt",
  );
  openssl(
    "pkcs12",
    "-export",
    "-inkey",
    "test.key",
    "-in",
    "test.crt",
    "-out",
    "test.pfx",
    "-passout",
    "pass:prueba",
  );
  process.env.PFX_PATH = dir + "/test.pfx";
  const stay = act("reserve", {
    ...reserve,
    room: 8,
    entry: true,
    amount: 165,
    shiftId: shift().id,
  });
  act("checkout", { stay, expectedTotal: 16500 });
  act("bill", { stay, type: "01", doc: "20123456789", client: "José & María" });
  const bill = one("SELECT * FROM bills WHERE stay=?", stay);
  bill.data = JSON.parse(bill.data);
  const xml = sign(ubl(bill));
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const verifier = new SignedXml({
    publicCert: readFileSync(dir + "/test.crt"),
  });
  verifier.loadSignature(doc.getElementsByTagName("ds:Signature")[0]);
  assert.equal(verifier.checkSignature(xml), true);
  assert.match(xml, /CIENTO SESENTA Y CINCO CON 00\/100 SOLES/);
  const name = filename(bill);
  const cdr = Buffer.from(
    zipSync({
      ["R-" + name + ".xml"]: strToU8(
        "<ApplicationResponse><cac:DocumentResponse><cac:Response><cbc:ResponseCode>0</cbc:ResponseCode><cbc:Description>Conforme</cbc:Description></cac:Response></cac:DocumentResponse></ApplicationResponse>",
      ),
    }),
  ).toString("base64");
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.match(url, /e-beta/);
    assert(opts.body.includes(name + ".zip"));
    return new Response(
      "<soap:Envelope><soap:Body><sendBillResponse><applicationResponse>" +
        cdr +
        "</applicationResponse></sendBillResponse></soap:Body></soap:Envelope>",
    );
  });
  assert.equal((await send({ ...bill, xml })).status, "Aceptado");
});
