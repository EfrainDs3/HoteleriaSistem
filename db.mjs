import { DatabaseSync } from "node:sqlite";
import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";
if (!["0", "1", undefined].includes(process.env.DEMO))
  throw Error("DEMO debe ser 0 o 1");
export const demo = process.env.DEMO !== "0";
if (demo && process.env.SUNAT_MODE === "production")
  throw Error("Producción requiere DEMO=0");
export const db = new DatabaseSync(
  process.env.DB || (demo ? "demo.sqlite" : "hotel.sqlite"),
);
export const all = (sql, ...p) => db.prepare(sql).all(...p),
  one = (sql, ...p) => db.prepare(sql).get(...p),
  run = (sql, ...p) => db.prepare(sql).run(...p).lastInsertRowid;
export function tx(fn) {
  db.exec("BEGIN IMMEDIATE");
  try {
    let result = fn();
    db.exec("COMMIT");
    return result;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
export function check(ok, msg, status = 400) {
  if (!ok) throw Object.assign(new Error(msg), { status });
}
export const now = () =>
  new Date(Date.now() - 18000000).toISOString().slice(0, 19);
export const day = (n = 0) =>
  new Date(Date.now() - 18000000 + n * 86400000).toISOString().slice(0, 10);
export function hash(pass, salt = randomBytes(16).toString("hex")) {
  return salt + ":" + scryptSync(pass, salt, 64).toString("hex");
}
export function verify(pass, saved) {
  return timingSafeEqual(
    Buffer.from(saved),
    Buffer.from(hash(pass, saved.split(":")[0])),
  );
}
db.exec(`
PRAGMA foreign_keys=ON;
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS hotel(id INTEGER PRIMARY KEY, name TEXT,address TEXT);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT,email TEXT UNIQUE,role TEXT,password TEXT,active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS rooms(id INTEGER PRIMARY KEY,num TEXT UNIQUE, floor INTEGER,type TEXT,cap INTEGER,rate INTEGER,status TEXT DEFAULT 'Disponible');
CREATE TABLE IF NOT EXISTS guests(id INTEGER PRIMARY KEY,name TEXT,docType TEXT,doc TEXT UNIQUE,phone TEXT,email TEXT, country TEXT,notes TEXT,blocked INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS stays(id INTEGER PRIMARY KEY,room INTEGER REFERENCES rooms,guest INTEGER REFERENCES guests,start TEXT,end TEXT,people INTEGER,rate INTEGER,state TEXT,notes TEXT,entry TEXT,departure TEXT);
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY,name TEXT UNIQUE,category TEXT,price INTEGER,stock INTEGER,minimum INTEGER);
CREATE TABLE IF NOT EXISTS stocklog(id INTEGER PRIMARY KEY,product INTEGER REFERENCES products,qty INTEGER,note TEXT,user INTEGER REFERENCES users,time TEXT);
CREATE TABLE IF NOT EXISTS charges(id INTEGER PRIMARY KEY,stay INTEGER REFERENCES stays,product INTEGER REFERENCES products,name TEXT,qty INTEGER,price INTEGER,time TEXT);
CREATE TABLE IF NOT EXISTS shifts(id INTEGER PRIMARY KEY,user INTEGER REFERENCES users,opened TEXT,initial INTEGER,closed TEXT,expected INTEGER,counted INTEGER,note TEXT);
CREATE TABLE IF NOT EXISTS movements(id INTEGER PRIMARY KEY,shift INTEGER REFERENCES shifts,stay INTEGER REFERENCES stays,user INTEGER REFERENCES users,amount INTEGER,method TEXT,note TEXT,time TEXT);
CREATE TABLE IF NOT EXISTS bills(id INTEGER PRIMARY KEY,stay INTEGER UNIQUE REFERENCES stays,series TEXT,num INTEGER,data TEXT,status TEXT,message TEXT,xml TEXT,cdr TEXT, UNIQUE(series,num));
CREATE INDEX IF NOT EXISTS stays_room_dates ON stays(room,state,start,end);
CREATE INDEX IF NOT EXISTS charges_stay ON charges(stay);
CREATE INDEX IF NOT EXISTS movements_stay ON movements(stay);
CREATE INDEX IF NOT EXISTS movements_shift ON movements(shift,method);
`);
db.exec(
  "CREATE TABLE IF NOT EXISTS runtime (id INTEGER PRIMARY KEY, mode TEXT)",
);
const mode = demo
  ? "demo"
  : process.env.SUNAT_MODE === "production"
    ? "production"
    : "beta";
run("INSERT OR IGNORE INTO runtime VALUES (1,?)", mode);
if (one("SELECT mode FROM runtime").mode !== mode)
  throw Error("Usa una base DB separada para cada entorno");
if (!one("SELECT * FROM hotel"))
  tx(() => {
    const pw = demo ? undefined : process.env.ADMIN_PASSWORD;
    const email = demo
      ? undefined
      : process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (!demo && (!pw || pw.length < 12 || !email))
      throw Error(
        "Define ADMIN_EMAIL y ADMIN_PASSWORD de al menos 12 caracteres",
      );
    run(
      "INSERT INTO hotel VALUES(1,?,?)",
      demo ? "Hotel Miraflores" : "Mi hotel",
      demo ? "Av. Larco 840, Miraflores, Lima" : "",
    );
    run(
      "INSERT INTO users(name,email,role,password) VALUES(?,?,?,?)",
      demo ? "Valeria Torres" : "Administrador",
      email || "admin@hotel.test",
      "Administrador",
      hash(pw || randomBytes(24).toString("hex")),
    );
    if (!demo) return;
    run(
      "INSERT INTO shifts(user,opened,initial) VALUES(1,?,30000)",
      day() + "T00:00:00",
    );
    const states = "DORDOOLDORDODDOOMDORDOLD";
    const names = [
      "Camila Vargas",
      "Mateo Flores",
      "Rosa Pérez",
      "Luis Núñez",
      "Andrea Mendoza",
      "Daniel Ortiz",
      "Pedro Castro",
      "María Rojas",
      "Carolina López",
      "Carlos Ramos",
      "Jorge Soto",
      "Juliana Sánchez",
      "Bruno Silva",
      "Alonso Díaz",
      "Valentina León",
      "Arturo Vega",
    ];
    let guest = 0;
    for (let i = 0; i < states.length; i++) {
      const floor = 1 + Math.floor(i / 8),
        t = [0, 1, 2, 3, 1, 0, 1, 2][i % 8],
        price = [9500, 14500, 16500, 24000][t];
      const room = run(
        "INSERT INTO rooms(num,floor,type,cap,rate,status) VALUES(?,?,?,?,?,?)",
        String(floor * 100 + (i % 8) + 1),
        floor,
        ["Simple", "Doble", "Matrimonial", "Suite"][t],
        [1, 2, 2, 3][t],
        price,
        { L: "Limpieza", M: "Mantenimiento" }[states[i]] || "Disponible",
      );
      if (!"OR".includes(states[i])) continue;
      guest++;
      run(
        "INSERT INTO guests(name,docType,doc,phone,country) VALUES(?,?,?,?,?)",
        names[guest - 1],
        "DNI",
        String(10000000 + guest),
        "",
        "Perú",
      );
      const occ = states[i] === "O",
        start = occ ? day(-1) : day(),
        end = occ && guest % 2 ? day() : day(2);
      const stay = run(
        "INSERT INTO stays(room,guest,start,end,people,rate,state,entry) VALUES(?,?,?,?,?,?,?,?)",
        room,
        guest,
        start,
        end,
        t ? 2 : 1,
        price,
        occ ? "Ocupada" : "Reservada",
        occ ? start + "T14:00:00" : null,
      );
      if (occ)
        run(
          "INSERT INTO movements(shift,stay,user,amount,method,note,time) VALUES(1,?,1,?,?,?,?)",
          stay,
          price,
          guest % 2 ? "Efectivo" : "Tarjeta",
          "Adelanto",
          day() + "T00:00:00",
        );
    }
    for (let p of [
      ["Agua mineral", "Bebidas", 500, 32, 5],
      ["Gaseosa", "Bebidas", 750, 18, 4],
      ["Desayuno", "Alimentos", 2200, 20, 4],
      ["Chocolates", "Minibar", 850, 4, 5],
      ["Kit de higiene", "Artículos", 1200, 14, 3],
    ])
      run(
        "INSERT INTO products(name,category,price,stock,minimum) VALUES(?,?,?,?,?)",
        ...p,
      );
  });
export const staysSQL = `SELECT s.*,r.num,g.name,g.doc,g.docType,g.phone,
 CAST(julianday(s.end)-julianday(s.start) AS INTEGER)*s.rate+coalesce((SELECT sum(qty*price) FROM charges WHERE stay=s.id),0) total,
 coalesce((SELECT sum(amount) FROM movements WHERE stay=s.id),0) paid FROM stays s JOIN guests g ON g.id=s.guest JOIN rooms r ON r.id=s.room`;
export const shift = () =>
  one(
    "SELECT s.*,initial+coalesce((SELECT sum(amount) FROM movements WHERE shift=s.id AND method='Efectivo'),0) cash FROM shifts s WHERE closed IS NULL",
  );
export function state(user, fiscal) {
  return {
    today: day(),
    demo,
    user,
    fiscal,
    hotel: one("SELECT * FROM hotel"),
    rooms: all("SELECT * FROM rooms ORDER BY floor,CAST(num AS INTEGER),num"),
    guests: all("SELECT * FROM guests ORDER BY id DESC"),
    stays: all(staysSQL + " ORDER BY s.id DESC"),
    charges: all("SELECT * FROM charges"),
    products: all("SELECT * FROM products ORDER BY name"),
    stocklog: all("SELECT * FROM stocklog ORDER BY id DESC"),
    shift: shift(),
    shifts: all("SELECT * FROM shifts ORDER BY id DESC"),
    movements: all("SELECT * FROM movements ORDER BY id DESC"),
    bills: all(
      "SELECT id,stay,series,num,data,status,message,xml IS NOT NULL signed,cdr IS NOT NULL receipt FROM bills ORDER BY id DESC",
    ).map((b) => ({ ...b, data: JSON.parse(b.data) })),
    users:
      user.role === "Administrador"
        ? all("SELECT id,name,email,role,active FROM users")
        : [],
  };
}
