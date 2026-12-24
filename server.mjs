import QRCode from "qrcode";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { demo, one, run, check, state, tx, verify } from "./db.mjs";
import { operate, transmit } from "./operations.mjs";
import { filename, fiscal } from "./sunat.mjs";
const sessions = new Map(),
  attempts = new Map();
const cookieFlags =
  "; Path=/; HttpOnly; SameSite=Strict" +
  (process.env.SECURE_COOKIE === "1" ? "; Secure" : "");
function revoke(uid) {
  for (const [token, session] of sessions)
    if (session.id === uid) sessions.delete(token);
}
setInterval(() => {
  const now = Date.now();
  for (const [token, session] of sessions)
    if (session.expiry <= now) sessions.delete(token);
  for (const [ip, tries] of attempts)
    if (tries.at(-1) <= now - 60000) attempts.delete(ip);
}, 60000).unref();
run(
  "UPDATE bills SET status='Revisar',message='Envío interrumpido. Verifica el estado en SUNAT.' WHERE status='Enviando'",
);
export const server = createServer(async (req, res) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  );
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const json = (data, status = 200) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  };
  try {
    const url = req.url.split("?")[0];
    if (!["GET", "POST"].includes(req.method)) return json({}, 405);
    if (req.method === "GET" && url === "/health") {
      const ready = one("SELECT 1 FROM hotel WHERE id=1");
      return json({ ready: !!ready }, ready ? 200 : 503);
    }
    if (
      req.method === "GET" &&
      (url === "/" ||
        url === "/icon.svg" ||
        /^\/[a-zA-Z0-9-]+\.(css|js|woff2)$/.test(url))
    ) {
      const file = url === "/" ? "/index.html" : url;
      const body = readFileSync("public" + file);
      res.writeHead(200, {
        "Content-Type": {
          js: "text/javascript",
          css: "text/css",
          html: "text/html",
          woff2: "font/woff2",
          svg: "image/svg+xml",
        }[file.split(".").pop()],
      });
      return res.end(body);
    }
    const token = req.headers.cookie?.match(
      /(?:^|;\s*)hotel=([a-f0-9]{64})(?:;|$)/,
    )?.[1];
    const a = url.slice(5);
    let p = {};
    if (req.method === "POST") {
      if (!url.startsWith("/api/")) return json({}, 404);
      check(
        req.headers["content-type"]?.split(";")[0].trim() ===
          "application/json",
        "Solicitud inválida",
      );
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        check(body.length < 30000, "Solicitud demasiado grande");
      }
      try {
        p = JSON.parse(body);
      } catch {
        return json({ error: "JSON inválido" }, 400);
      }
      check(
        p && typeof p === "object" && !Array.isArray(p),
        "Solicitud inválida",
      );
    }
    const session = sessions.get(token);
    let uid = session?.expiry > Date.now() ? session.id : demo ? 1 : 0;
    if (req.method === "POST") {
      if (a === "login") {
        const ip = req.socket.remoteAddress;
        const tries = (attempts.get(ip) || []).filter(
          (t) => t > Date.now() - 60000,
        );
        check(tries.length < 10, "Espera un minuto antes de reintentar");
        attempts.set(ip, [...tries, Date.now()]);
        const u = one(
          "SELECT * FROM users WHERE email=? COLLATE NOCASE AND active=1",
          String(p.email).trim().toLowerCase(),
        );
        check(
          u && typeof p.password === "string" && verify(p.password, u.password),
          "Credenciales incorrectas",
        );
        attempts.delete(ip);
        sessions.delete(token);
        const key = randomBytes(32).toString("hex");
        sessions.set(key, { id: u.id, expiry: Date.now() + 12 * 3600000 });
        uid = u.id;
        res.setHeader("Set-Cookie", "hotel=" + key + cookieFlags);
      } else if (a === "logout") {
        sessions.delete(token);
        res.setHeader("Set-Cookie", "hotel=; Max-Age=0" + cookieFlags);
        uid = demo ? 1 : 0;
        if (!demo) return json({ user: null });
      }
    }
    const user = one(
      "SELECT id,name,email,role FROM users WHERE id=? AND active=1",
      uid,
    );
    if (!user) {
      if (req.method === "GET" && url === "/api/state")
        return json({ user: null });
      return json(
        { user: null, error: "Sesión vencida. Inicia sesión de nuevo." },
        401,
      );
    }
    if (req.method === "POST") {
      if (a === "send") await transmit(p.id);
      else if (!["login", "logout"].includes(a)) {
        tx(() => operate(user, a, p));
        if (a === "toggle") revoke(Number(p.id));
      }
    } else if (/^\/files\/\d+\/(xml|cdr|qr)$/.test(url)) {
      const [, , id, kind] = url.split("/"),
        b = one("SELECT * FROM bills WHERE id=?", id);
      if (kind === "qr" && b?.xml) {
        const v = JSON.parse(b.data),
          digest = b.xml.match(/<ds:DigestValue>([^<]+)</)?.[1];
        check(digest, "Falta resumen de firma");
        const input = [
          v.ruc,
          v.type,
          b.series,
          b.num,
          ((v.total - v.base) / 100).toFixed(2),
          (v.total / 100).toFixed(2),
          v.date,
          v.docType,
          v.doc,
          digest,
          "",
        ].join("|");
        const buffer = await QRCode.toBuffer(input, { margin: 3, width: 288 });
        res.setHeader("Content-Type", "image/png");
        return res.end(buffer);
      }
      check(b?.[kind], "Archivo inexistente");
      b.data = JSON.parse(b.data);
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="' +
          (kind === "xml"
            ? filename(b) + ".xml"
            : "R-" + filename(b) + ".zip") +
          '"',
      );
      return res.end(kind === "xml" ? b.xml : Buffer.from(b.cdr, "base64"));
    } else if (url !== "/api/state") return json({}, 404);
    json(state(user, fiscal()));
  } catch (e) {
    if (e.code === "ENOENT" && req.method === "GET") return json({}, 404);
    const unique = e.message.includes("UNIQUE constraint");
    if (!e.status && !unique) console.error(e.message);
    json(
      {
        error: unique
          ? "El registro ya existe. Verifica los datos."
          : e.status
            ? e.message
            : "No se pudo procesar la solicitud",
      },
      e.status || (unique ? 400 : 500),
    );
  }
});
if (import.meta.main) {
  if (process.env.DB === ":memory:")
    throw Error(
      "La base en memoria es exclusiva de las pruebas. Ejecuta npm start.",
    );
  const host = "0.0.0.0";
  server.listen(Number(process.env.PORT || 3000), host, () =>
    console.log(
      `Hospeda en http://${host}:${server.address().port}${demo ? " · Demo con datos ficticios" : ""}`,
    ),
  );
}
