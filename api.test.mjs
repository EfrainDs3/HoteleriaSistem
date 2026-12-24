import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomUUID } from "node:crypto";

const password = randomUUID();
Object.assign(process.env, {
  DB: ":memory:",
  DEMO: "0",
  ADMIN_EMAIL: " ADMIN@hotel.test ",
  ADMIN_PASSWORD: password,
  SUNAT_MODE: "beta",
  SECURE_COOKIE: "1",
});
const { server } = await import("./server.mjs");

test("La API protege el acceso, los roles y las sesiones revocadas", async (t) => {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.address().port;
  const request = (path, cookie = "", body) =>
    fetch(base + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { cookie, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const login = async (email) => {
    const response = await request("/api/login", "", { email, password });
    assert.equal(response.status, 200);
    const cookie = response.headers.get("set-cookie");
    assert.match(cookie, /HttpOnly; SameSite=Strict; Secure/);
    return cookie.split(";")[0];
  };
  assert.deepEqual(await (await request("/api/state")).json(), { user: null });
  assert.deepEqual(await (await request("/health")).json(), { ready: true });
  assert.equal((await request("/files/1/xml")).status, 401);
  assert.equal((await request("/api/pay", "", {})).status, 401);
  assert.equal(
    (await request("/bad/login", "", { email: "admin@hotel.test", password }))
      .status,
    404,
  );
  const admin = await login("admin@hotel.test");
  const email = "recepcion@hotel.test";
  const user = { name: "Recepción", email, role: "Recepción", password };
  const created = await (await request("/api/user", admin, user)).json();
  const { id } = created.users.find((u) => u.email === email);
  assert(!JSON.stringify(created).includes("password"));
  const desk = await login(email);
  assert.deepEqual(
    (await (await request("/api/state", desk)).json()).users,
    [],
  );
  assert.equal(
    (await request("/api/hotel", desk, { name: "Otro" })).status,
    403,
  );
  assert.equal((await request("/api/open", desk, { amount: 100 })).status, 200);
  const stale = await request("/api/close", desk, {
    shiftId: 1,
    expectedCash: 0,
    amount: 100,
  });
  assert.equal(stale.status, 409);
  for (const active of [0, 1]) {
    const state = await (await request("/api/toggle", admin, { id })).json();
    assert.equal(state.users.find((u) => u.id === id).active, active);
    assert.equal(state.shift.cash, 10000);
    assert.equal((await request("/api/pay", desk, {})).status, 401);
  }
  const logout = await request("/api/logout", admin, {});
  assert.match(logout.headers.get("set-cookie"), /Max-Age=0/);
  assert.equal((await request("/api/user", admin, user)).status, 401);
});
