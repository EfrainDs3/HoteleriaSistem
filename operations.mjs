import {
  all,
  one,
  run,
  day,
  now,
  check,
  staysSQL,
  shift,
  hash,
  tx,
} from "./db.mjs";
import { fiscal, ubl, sign, send } from "./sunat.mjs";
function str(value, required = true) {
  const s = String(value ?? "").trim();
  check(
    (!required || s) && s.length <= 300,
    "Completa los campos requeridos (máximo 300 caracteres)",
  );
  return s;
}
function int(n, min = 1, max = 100000) {
  check(
    (typeof n === "number" || (typeof n === "string" && /^-?\d+$/.test(n))) &&
      Number.isSafeInteger(+n) &&
      +n >= min &&
      +n <= max,
    "Cantidad fuera de rango",
  );
  return +n;
}
function money(n, min = 1) {
  check(
    ["string", "number"].includes(typeof n) &&
      /^\d{1,7}(\.\d{1,2})?$/.test(String(n)),
    "Monto inválido",
  );
  return int(Math.round(n * 100), min, 999999999);
}
function date(n) {
  check(
    typeof n === "string" &&
      /^\d{4}-\d\d-\d\d$/.test(n) &&
      Number.isFinite(Date.parse(n)) &&
      new Date(n).toISOString().startsWith(n),
    "Fecha inválida",
  );
  return n;
}
function checkAvailability(room, start, end) {
  check(
    !one(
      "SELECT 1 FROM stays WHERE room=? AND state IN ('Reservada','Ocupada') AND start<? AND end>?",
      room,
      end,
      start,
    ),
    "La habitación ya tiene una reserva en ese periodo",
  );
}
function pick(v, options) {
  check(options.includes(v), "Selección inválida");
  return v;
}
function guest(p, id) {
  check(p && typeof p === "object", "Selecciona o registra un huésped");
  const type = pick(p.docType, ["DNI", "Pasaporte", "CE"]);
  const doc = str(p.doc).toUpperCase();
  check(
    (type === "DNI" ? /^\d{8}$/ : /^[A-Z0-9-]{4,20}$/).test(doc),
    "Verifica el documento del huésped",
  );
  const fields = [
    str(p.name),
    type,
    doc,
    str(p.phone, false),
    str(p.email, false),
    str(p.country, false),
    str(p.notes, false),
  ];
  if (id) {
    check(
      one("SELECT 1 FROM guests WHERE id=?", int(id)),
      "Huésped inexistente",
    );
    run(
      "UPDATE guests SET name=?,docType=?,doc=?,phone=?,email=?,country=?,notes=? WHERE id=?",
      ...fields,
      id,
    );
    return id;
  }
  return run(
    "INSERT INTO guests(name,docType,doc,phone,email,country,notes) VALUES(?,?,?,?,?,?,?)",
    ...fields,
  );
}
function unchanged(ok, message) {
  check(ok, message, 409);
}
function currentShift(p) {
  const caja = shift();
  unchanged(caja, "Caja cerrada. Abre la caja antes de registrar pagos.");
  unchanged(
    caja.id === p.shiftId,
    "Cambió el turno de caja. Revisa los movimientos y vuelve a intentarlo.",
  );
  return caja;
}
function movement(user, p, amount, note, stay = null) {
  const caja = currentShift(p);
  const method = pick(p.method, [
    "Efectivo",
    "Tarjeta",
    "Yape",
    "Plin",
    "Transferencia",
  ]);
  check(
    method !== "Efectivo" || caja.cash + amount >= 0,
    "Efectivo insuficiente en caja",
  );
  run(
    "INSERT INTO movements(shift,stay,user,amount,method,note,time) VALUES(?,?,?,?,?,?,?)",
    caja.id,
    stay,
    user.id,
    amount,
    method,
    note,
    now(),
  );
}
export function operate(user, a, p) {
  const admin = user.role === "Administrador";
  if (
    ["room", "product", "stock", "hotel", "user", "toggle", "block"].includes(a)
  )
    check(admin, "Solo administradores", 403);
  const s = p.stay ? one(staysSQL + " WHERE s.id=?", int(p.stay)) : null;
  const r = p.room ? one("SELECT * FROM rooms WHERE id=?", int(p.room)) : null;
  const current = (id) =>
    one("SELECT * FROM stays WHERE room=? AND state='Ocupada'", id);
  const active = s && ["Reservada", "Ocupada"].includes(s.state);
  const product = p.product
    ? one("SELECT * FROM products WHERE id=?", int(p.product))
    : null;
  switch (a) {
    case "hotel":
      return run(
        "UPDATE hotel SET name=?, address=?",
        str(p.name),
        str(p.address, false),
      );
    case "user": {
      const email = str(p.email).toLowerCase();
      check(
        !one("SELECT 1 FROM users WHERE email=? COLLATE NOCASE", email),
        "El correo ya está registrado",
      );
      check(
        typeof p.password === "string" && p.password.length >= 12,
        "Usa al menos 12 caracteres",
      );
      return run(
        "INSERT INTO users(name,email,role,password) VALUES(?,?,?,?)",
        str(p.name),
        email,
        pick(p.role, ["Administrador", "Recepción"]),
        hash(p.password),
      );
    }
    case "toggle":
      check(user.id !== +p.id, "No puedes desactivar tu cuenta");
      return run("UPDATE users SET active=1-active WHERE id=?", int(p.id));
    case "guest":
      return guest(p, p.id);
    case "block":
      return run("UPDATE guests SET blocked=1-blocked WHERE id=?", int(p.id));
    case "room": {
      const fields = [
        str(p.num),
        int(p.floor, 0, 200),
        str(p.type),
        int(p.cap, 1, 50),
        money(p.rate),
      ];
      if (p.id) {
        check(
          !one(
            "SELECT 1 FROM stays WHERE room=? AND state IN ('Ocupada','Reservada') AND people>?",
            p.id,
            fields[3],
          ),
          "Capacidad menor que una reserva activa",
        );
        return run(
          "UPDATE rooms SET num=?,floor=?,type=?,cap=?,rate=? WHERE id=?",
          ...fields,
          p.id,
        );
      }
      return run(
        "INSERT INTO rooms(num,floor,type,cap,rate) VALUES(?,?,?,?,?)",
        ...fields,
      );
    }
    case "status":
      check(r && !current(r.id), "La habitación está ocupada");
      return run(
        "UPDATE rooms SET status=? WHERE id=?",
        pick(p.status, ["Disponible", "Limpieza", "Mantenimiento"]),
        r.id,
      );
    case "reserve": {
      const start = date(p.start),
        end = date(p.end);
      check(
        r && start >= day() && end > start,
        "Revisa las fechas de la reserva",
      );
      check(r.status !== "Mantenimiento", "Habitación en mantenimiento");
      checkAvailability(r.id, start, end);
      const g = p.guest ? int(p.guest) : guest(p.newGuest);
      check(
        one("SELECT * FROM guests WHERE id=? AND blocked=0", g),
        "Huésped bloqueado o inexistente",
      );
      if (p.entry)
        check(
          !current(r.id) && r.status === "Disponible" && start === day(),
          "No se puede registrar la entrada ahora",
        );
      const id = run(
        "INSERT INTO stays(room,guest,start,end,people,rate,state,notes,entry) VALUES(?,?,?,?,?,?,?,?,?)",
        r.id,
        g,
        start,
        end,
        int(p.people, 1, r.cap),
        r.rate,
        p.entry ? "Ocupada" : "Reservada",
        str(p.notes, false),
        p.entry ? now() : null,
      );
      const amount = p.amount === undefined ? 0 : money(p.amount, 0);
      if (amount) {
        check(
          amount <= one(staysSQL + " WHERE s.id=?", id).total,
          "Adelanto superior al total",
        );
        movement(user, p, amount, "Adelanto", id);
      }
      return id;
    }
    case "checkin":
      check(
        s?.state === "Reservada" && s.start <= day() && s.end > day(),
        "Verifica las fechas de entrada y salida",
      );
      check(
        !current(s.room) &&
          one("SELECT status FROM rooms WHERE id=?", s.room).status ===
            "Disponible",
        "Primero libera y prepara la habitación",
      );
      check(
        !one("SELECT blocked FROM guests WHERE id=?", s.guest).blocked,
        "Huésped bloqueado",
      );
      return run(
        "UPDATE stays SET state='Ocupada',entry=? WHERE id=?",
        now(),
        s.id,
      );
    case "cancel":
      check(s?.state === "Reservada", "Reserva no disponible");
      unchanged(
        p.expectedPaid === s.paid,
        "Cambió el importe a devolver. Revisa la reserva.",
      );
      if (s.paid)
        movement(user, p, -s.paid, "Devolución por cancelación", s.id);
      return run("UPDATE stays SET state='Cancelada' WHERE id=?", s.id);
    case "pay": {
      const amount = money(p.amount);
      unchanged(
        active && p.expectedPaid === s.paid,
        "La estadía cambió. Revisa el saldo pendiente.",
      );
      check(amount <= s.total - s.paid, "El monto supera el saldo pendiente");
      return movement(user, p, amount, "Pago habitación " + s.num, s.id);
    }
    case "extend": {
      const end = date(p.end);
      unchanged(
        s?.state === "Ocupada" && s.end === p.expectedEnd,
        "La estadía cambió. Verifica la fecha de salida.",
      );
      check(end > s.end && end >= day(), "Revisa la nueva fecha de salida");
      checkAvailability(s.room, s.end, end);
      return run("UPDATE stays SET end=? WHERE id=?", end, s.id);
    }
    case "checkout":
      check(
        s?.state === "Ocupada" && s.total === s.paid,
        "Se requiere una estadía pagada",
      );
      unchanged(
        s.total === p.expectedTotal,
        "Cambió el total. Revisa la cuenta antes de registrar la salida.",
      );
      run("UPDATE rooms SET status='Limpieza' WHERE id=?", s.room);
      return run(
        "UPDATE stays SET state='Finalizada',departure=? WHERE id=?",
        now(),
        s.id,
      );
    case "product":
      return run(
        "INSERT INTO products(name,category,price,stock,minimum) VALUES(?,?,?,?,?)",
        str(p.name),
        str(p.category),
        money(p.price),
        int(p.stock, 0),
        int(p.minimum, 0),
      );
    case "charge":
    case "stock": {
      const qty = a === "charge" ? -int(p.qty) : int(p.qty, -100000);
      check(
        qty && product && product.stock + qty >= 0,
        "Revisa la cantidad y el stock disponible",
      );
      const charge = a === "charge";
      if (charge) {
        check(s?.state === "Ocupada", "Se necesita una habitación ocupada");
        run(
          "INSERT INTO charges(stay,product,name,qty,price,time) VALUES(?,?,?,?,?,?)",
          s.id,
          product.id,
          product.name,
          -qty,
          product.price,
          now(),
        );
      }
      run("UPDATE products SET stock=stock+? WHERE id=?", qty, product.id);
      return run(
        "INSERT INTO stocklog(product,qty,note,user,time) VALUES(?,?,?,?,?)",
        product.id,
        qty,
        charge ? "Habitación " + s.num : str(p.note),
        user.id,
        now(),
      );
    }
    case "open":
      check(!shift(), "Ya hay una caja abierta");
      return run(
        "INSERT INTO shifts(user,opened,initial) VALUES(?,?,?)",
        user.id,
        now(),
        money(p.amount, 0),
      );
    case "close": {
      const c = currentShift(p);
      unchanged(
        c.cash === p.expectedCash,
        "Cambió el efectivo esperado. Revisa la caja y vuelve a contar.",
      );
      return run(
        "UPDATE shifts SET closed=?,expected=?,counted=?,note=? WHERE id=?",
        now(),
        c.cash,
        money(p.amount, 0),
        str(p.note, false),
        c.id,
      );
    }
    case "move":
      pick(p.kind, ["Ingreso", "Egreso"]);
      return movement(
        user,
        p,
        money(p.amount) * (p.kind === "Egreso" ? -1 : 1),
        str(p.note),
      );
    case "bill": {
      check(s?.state === "Finalizada", "Finaliza la estadía antes de facturar");
      const f = fiscal(),
        type = pick(p.type, ["01", "03"]),
        series = type === "01" ? "F001" : "B001",
        doc = str(p.doc);
      const docType = type === "01" ? "6" : pick(p.docType, ["1", "4", "7"]);
      check(
        (docType === "6"
          ? /^(10|15|16|17|20)\d{9}$/
          : docType === "1"
            ? /^\d{8}$/
            : /^[A-Z0-9-]{4,20}$/i
        ).test(doc),
        "Documento de cliente inválido",
      );
      const num =
        one("SELECT max(num)+1 n FROM bills WHERE series=?", series).n ??
        int(process.env["INICIO_" + series] || 1, 1, 99999999);
      const items = [
        {
          name:
            "Hospedaje habitación " + s.num + " · " + s.start + " / " + s.end,
          qty: (Date.parse(s.end) - Date.parse(s.start)) / 86400000,
          price: s.rate,
        },
        ...all("SELECT name,qty,price FROM charges WHERE stay=?", s.id),
      ];
      items.forEach((i) => (i.base = Math.round((i.qty * i.price) / 1.18)));
      const data = {
        type,
        client: str(p.client),
        doc,
        docType,
        date: day(),
        time: now().slice(11),
        items,
        total: s.total,
        base: items.reduce((n, i) => n + i.base, 0),
        mode: f.mode,
        ruc: f.ruc,
        company: f.company,
        address: f.address,
        UBIGEO: process.env.UBIGEO,
        PROVINCIA: process.env.PROVINCIA,
        DISTRITO: process.env.DISTRITO,
        DEPARTAMENTO: process.env.DEPARTAMENTO,
      };
      if (f.mode === "Producción") {
        check(f.ready, "Configura el emisor antes de numerar");
        check(
          !one(
            "SELECT 1 FROM bills WHERE json_extract(data,'$.mode')!=?",
            f.mode,
          ),
          "Usa una base de datos exclusiva para producción",
        );
      }
      return run(
        "INSERT INTO bills(stay,series,num,data,status) VALUES(?,?,?,?,'Pendiente')",
        s.id,
        series,
        num,
        JSON.stringify(data),
      );
    }
    default:
      check(false, "Acción inválida");
  }
}
export async function transmit(id) {
  const b = one("SELECT * FROM bills WHERE id=?", int(id)),
    f = fiscal();
  check(f.ready, "Falta configurar SUNAT en el servidor");
  check(
    b && ["Pendiente", "Error"].includes(b.status),
    "Verifica el estado del comprobante",
  );
  b.data = JSON.parse(b.data);
  check(
    f.mode === b.data.mode && (!b.data.ruc || b.data.ruc === f.ruc),
    "El emisor o el entorno no coincide",
  );
  if (!b.xml) {
    Object.assign(b.data, {
      ruc: f.ruc,
      company: f.company,
      address: f.address,
      UBIGEO: process.env.UBIGEO,
      PROVINCIA: process.env.PROVINCIA,
      DISTRITO: process.env.DISTRITO,
      DEPARTAMENTO: process.env.DEPARTAMENTO,
    });
    try {
      b.xml = sign(ubl(b));
    } catch {
      check(
        false,
        "No se pudo firmar. Verifica el certificado y la contraseña.",
      );
    }
  }
  run(
    "UPDATE bills SET xml=?,data=?,status='Enviando' WHERE id=?",
    b.xml,
    JSON.stringify(b.data),
    id,
  );
  try {
    const result = await send(b);
    run(
      "UPDATE bills SET status=?,message=?,cdr=? WHERE id=?",
      result.status,
      result.message,
      result.cdr,
      id,
    );
  } catch (e) {
    run(
      "UPDATE bills SET status='Revisar',message=? WHERE id=?",
      e.status
        ? e.message
        : "Envío sin confirmación. Consulta SUNAT antes de volver a enviar.",
      id,
    );
  }
}
