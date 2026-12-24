import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BedDouble,
  Wallet,
  ReceiptText,
  Package,
  ChartNoAxesCombined,
  Settings,
  UserCog,
  Building2,
  ChevronDown,
  ChevronRight,
  Bell,
  Plus,
  LogIn,
  LogOut,
  Ellipsis,
  Grid2X2,
  List,
  Layers,
  Search,
  X,
  Check,
  Menu,
  ArrowLeft,
  Printer,
  Banknote,
  CalendarCheck,
  DoorOpen,
  Coins,
  Info,
  FileText,
  Clock,
  Hotel,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  Download,
} from "lucide-react";
import "./style.css";
const titles = [
  "Recepción",
  "Reservas",
  "Huéspedes",
  "Habitaciones",
  "Caja",
  "Facturación",
  "Inventario",
  "Reportes",
  "Usuarios",
  "Configuración",
];
const icons = [
  LayoutDashboard,
  CalendarDays,
  Users,
  BedDouble,
  Wallet,
  ReceiptText,
  Package,
  ChartNoAxesCombined,
  UserCog,
  Settings,
];
const states = [
  "Todas",
  "Disponible",
  "Ocupada",
  "Reservada",
  "Limpieza",
  "Mantenimiento",
];
const plural = [
  "Todas",
  "Disponibles",
  "Ocupadas",
  "Reservadas",
  "Limpieza",
  "Mantenimiento",
];
const colors = ["gray", "green", "red", "blue", "purple", "yellow"];
const methods = ["Efectivo", "Tarjeta", "Yape", "Plin", "Transferencia"];
const pen = (n) =>
  "S/ " +
  (n / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const sum = (list, key) => list.reduce((a, v) => a + v[key], 0);
const date = (d, long = false) =>
  new Date(d.slice(0, 10) + "T12:00").toLocaleDateString(
    "es-PE",
    long
      ? { weekday: "long", day: "numeric", month: "long", year: "numeric" }
      : { day: "2-digit", month: "short", year: "numeric" },
  );
const next = (d) =>
  new Date(Date.parse(d) + 86400000).toISOString().slice(0, 10);
const stamp = (t) => date(t) + " · " + t.slice(11, 16);
const series = (b) => b.series + "-" + String(b.num).padStart(6, "0");
function Bed({ single }) {
  return (
    <svg className="bed" viewBox="0 0 132 105" fill="none" aria-hidden="true">
      <g transform={single ? "translate(14 2) scale(.83 .96)" : ""}>
        <path
          d="M5 68l57-31 66 31q5 3-1 6L73 102q-5 2-11 0L6 75q-7-4-1-7"
          fill="var(--shade)"
          opacity=".13"
        />
        <g
          stroke="var(--line)"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path
            d="M13 66v8l5 2 4-2v-8M65 87v9l5 2 4-2v-9M113 65v8l5-2v-9"
            fill="var(--shade)"
          />
          <path
            d="M10 55v13l59 27 53-28V28q0-4-4-6L75 3q-5-2-10 1l-3 2v25z"
            fill="var(--mid)"
          />
          <path d="M63 6q3-1 7 1l43 19q4 2 4 7v25L63 35z" fill="var(--pale)" />
          <path
            d="M118 29l4-2m-53 67V81l53-28v14z"
            fill="var(--shade)"
            opacity=".7"
          />
          <path
            d="M10 55q0-4 6-7l43-22q5-3 12 0l41 18q5 2 5 7v6L70 83 10 58z"
            fill="white"
          />
          <path
            d="M41 36l21-11q5-2 10 0l41 19q4 2 4 7L93 64z"
            fill="var(--pale)"
          />
          <path
            d="M48 32q6-4 12-12 2-5 6-3 9 2 18 8 3 1 1 5l-12 13q-1 2-5 0l-19-8q-3-1-1-3z"
            fill="#fff"
          />
          <path d="M49 33q11 2 19 8l10-9m-15-9-3 4" opacity=".4" />
          <path
            d="M72 42q8-6 12-13 2-4 6-2l17 7q6 2 3 6L99 53q-2 3-5 1l-22-9q-2-1 0-3z"
            fill="#fff"
          />
          <path d="M74 43q11 2 20 9l8-8m-15-9-4 4" opacity=".4" />
          <path
            d="M10 62V52q0-4 6-7l28-14q4-2 8 0l46 20q5 2 5 8v10L72 86q-3 2-8 0z"
            fill="var(--mid)"
          />
          <path
            d="M10 52q0-4 6-7l28-14q4-2 8 0l46 20-28 16q-4 2-9 0L15 47"
            fill="var(--bright)"
            stroke="none"
          />
          <path
            d="M11 50q2-4 7-1l44 19q6 3 6 9v9M69 78q0-8 5-10l24-13"
            opacity=".55"
          />
          <path
            d="M72 85V74q0-4 5-7l25-13 1 15z"
            fill="var(--shade)"
            stroke="none"
            opacity=".35"
          />
          <path
            d="M34 36l12-6q3-2 8 0l46 20q6 3 6 9v11l-10 5V64q0-5-5-7L37 39q-5-1-3-3z"
            fill="var(--soft)"
          />
          <path
            d="M36 38l54 24q4 2 4 7v6m-61-21v5m-4-7v3m56 13-1 5"
            opacity=".5"
          />
          <path d="M18 46l16-8M40 40l43 19" stroke="#fff" opacity=".74" />
        </g>
      </g>
    </svg>
  );
}
function Logo() {
  return (
    <div className="brand">
      <svg viewBox="0 0 40 40" width="38">
        <rect width="40" height="40" rx="12" fill="var(--accent)" />
        <path
          fill="#fff"
          d="M9 29V12l6-3v12q4-5 10-5v-4l6-3v20h-6v-8q-8 1-10 8z"
        />
      </svg>
      Hospeda
    </div>
  );
}
function Pill({ s }) {
  let color =
    colors[states.indexOf(s)] ||
    {
      Aceptado: "green",
      Pendiente: "yellow",
      Rechazado: "red",
      Revisar: "red",
      Finalizada: "blue",
    }[s] ||
    "gray";
  return (
    <span className={"pill " + color}>
      <i />
      {s}
    </span>
  );
}
function Field({ label, options, children, wide, ...p }) {
  return (
    <label className={wide ? "wide" : ""}>
      {label}
      {options ? (
        <select required {...p}>
          {options.map((item) => {
            let [v, l] = Array.isArray(item) ? item : [item, item];
            return (
              <option key={v} value={v}>
                {l}
              </option>
            );
          })}
        </select>
      ) : (
        children || <input required maxLength={250} {...p} />
      )}
    </label>
  );
}
const Amount = ({ label = "Importe (S/)", name = "amount", ...p }) => (
  <Field {...{ name, label }} type="number" min=".01" step=".01" {...p} />
);
const Method = () => (
  <Field label="Método de pago" name="method" options={methods} />
);
function Table({ cols, rows, empty = "Sin registros" }) {
  return (
    <div className="table">
      <table>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, i) => (
            <tr key={i}>
              {cells.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <div className="empty">{empty}</div>}
    </div>
  );
}
function GuestFields({ g = {} }) {
  return (
    <>
      <Field label="Nombre completo" name="name" defaultValue={g.name} wide />
      <Field
        label="Tipo de documento"
        name="docType"
        options={["DNI", "Pasaporte", "CE"]}
        defaultValue={g.docType}
      />
      <Field label="Documento" name="doc" defaultValue={g.doc} />
      <Field
        label="Teléfono"
        name="phone"
        defaultValue={g.phone}
        required={false}
      />
      <Field
        label="Nacionalidad"
        name="country"
        defaultValue={g.country || "Perú"}
        required={false}
      />
      <Field
        label="Correo electrónico"
        name="email"
        type="email"
        defaultValue={g.email}
        required={false}
        wide
      />
    </>
  );
}
function SearchBox({ q, setQ, placeholder = "Buscar…" }) {
  return (
    <div className="search">
      <Search />
      <input
        placeholder={placeholder}
        aria-label={placeholder}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
    </div>
  );
}
function Booking({ data: d, room, entry, act }) {
  const [start, setStart] = useState(d.today),
    [end, setEnd] = useState(next(d.today)),
    [guest, setGuest] = useState(""),
    [id, setId] = useState(room?.id || "");
  const rooms = d.rooms.filter(
    (r) =>
      r.status !== "Mantenimiento" &&
      (!entry || r.status === "Disponible") &&
      !d.stays.some(
        (s) =>
          s.room === r.id &&
          ((entry && s.state === "Ocupada") ||
            (["Ocupada", "Reservada"].includes(s.state) &&
              s.start < end &&
              s.end > start)),
      ),
  );
  const r = rooms.find((r) => r.id == id),
    n = (Date.parse(end) - Date.parse(start)) / 86400000;
  return (
    <form
      className="fields"
      onSubmit={(e) => {
        e.preventDefault();
        let p = Object.fromEntries(new FormData(e.target));
        act("reserve", {
          ...p,
          entry,
          guest,
          shiftId: d.shift?.id,
          newGuest: { ...p, notes: "" },
        });
      }}
    >
      <Field
        label="Llegada"
        name="start"
        type="date"
        min={d.today}
        readOnly={entry}
        value={start}
        onChange={(e) => {
          let v = e.target.value;
          setStart(v);
          if (v && end <= v) setEnd(next(v));
        }}
      />
      <Field
        label="Salida"
        name="end"
        type="date"
        min={start && next(start)}
        value={end}
        onChange={(e) => setEnd(e.target.value)}
      />
      <Field
        label="Habitación"
        name="room"
        value={r?.id || ""}
        onChange={(e) => setId(e.target.value)}
        options={[
          ["", rooms.length ? "Seleccionar" : "Sin disponibilidad"],
          ...rooms.map((r) => [r.id, r.num + " · " + r.type]),
        ]}
      />
      <Field
        label="Personas"
        name="people"
        type="number"
        min="1"
        max={r?.cap || 50}
        defaultValue="1"
      />
      {r && n > 0 && (
        <div className="line wide panel">
          <span>
            {n} noche{n === 1 ? "" : "s"} × {pen(r.rate)}
          </span>
          <b>{pen(n * r.rate)}</b>
        </div>
      )}
      <Field
        label="Huésped"
        name="guest"
        wide
        value={guest}
        onChange={(e) => setGuest(e.target.value)}
        required={false}
        options={[
          ["", "+ Registrar nuevo huésped"],
          ...d.guests
            .filter((g) => !g.blocked)
            .map((g) => [g.id, g.name + " · " + g.doc]),
        ]}
      />
      {!guest && <GuestFields />}
      <Field label="Notas" name="notes" required={false} wide />
      {d.shift && (
        <>
          <Amount
            label="Adelanto (S/)"
            min="0"
            max={r && n > 0 ? (n * r.rate) / 100 : undefined}
            defaultValue="0"
          />
          <Method />
        </>
      )}
      {!d.shift && (
        <p className="wide">Caja cerrada. Puedes guardar sin adelanto.</p>
      )}
      <button className="primary wide" disabled={!r}>
        {entry ? "Registrar entrada" : "Crear reserva"}
      </button>
    </form>
  );
}
function ExtendStay({ stay, today, act, after }) {
  const min = stay.end < today ? today : next(stay.end);
  const [end, setEnd] = useState(min);
  const nights = (Date.parse(end) - Date.parse(stay.end)) / 86400000;
  const extra = nights * stay.rate;
  return (
    <form
      className="fields"
      onSubmit={(event) => {
        event.preventDefault();
        act("extend", { stay: stay.id, expectedEnd: stay.end, end }, after);
      }}
    >
      <Field
        wide
        label="Nueva fecha de salida"
        type="date"
        min={min}
        value={end}
        onChange={(event) => setEnd(event.target.value)}
      />
      {end >= min && (
        <div className="panel wide">
          <div className="line">
            <span>
              {nights} noche{nights === 1 ? "" : "s"} × {pen(stay.rate)}
            </span>
            <b>{pen(extra)}</b>
          </div>
          <div className="line">
            <span>Nuevo total</span>
            <b>{pen(stay.total + extra)}</b>
          </div>
          <div className="line">
            <span>Saldo pendiente</span>
            <b>{pen(stay.total + extra - stay.paid)}</b>
          </div>
        </div>
      )}
      <button className="primary wide" disabled={end < min}>
        Confirmar ampliación
      </button>
    </form>
  );
}
function App() {
  const [d, update] = useState(),
    [page, setPage] = useState(0),
    [modal, setModal] = useState(),
    [error, err] = useState(""),
    [busy, wait] = useState(false),
    [q, setQ] = useState(""),
    [filter, setFilter] = useState(0),
    [floor, setFloor] = useState(""),
    [list, toggle] = useState(false),
    [menu, show] = useState(false),
    [toast, notify] = useState(""),
    [billType, setType] = useState("03"),
    [range, setRange] = useState("");
  const open = (kind, obj, extra) => {
    if (kind && busy) return;
    setModal(kind ? { kind, obj, extra } : null);
    err("");
    setType("03");
    show(false);
  };
  const go = (i) => {
    setPage(i);
    setFilter(0);
    setQ("");
    setFloor("");
    open();
    window.scrollTo(0, 0);
  };
  async function act(a, p = {}, after) {
    if (busy) return;
    wait(true);
    err("");
    if (a !== "state") notify("");
    try {
      const res = await fetch(
        "/api/" + a,
        a === "state"
          ? {}
          : {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(p),
            },
      );
      let data = await res.json();
      if (res.status === 409) {
        const fresh = await fetch("/api/state");
        if (!fresh.ok)
          throw Error("Actualiza la página para revisar los cambios.");
        data = { ...(await fresh.json()), conflict: data.error };
      } else if (res.status !== 401 && (!res.ok || data.error)) {
        throw Error(data.error || "No se pudo completar la operación.");
      }
      if (!data.user) {
        update({ user: null });
        go(0);
        notify("");
        if (a !== "logout" && (d?.user || res.status === 401))
          err(
            "Sesión vencida. Inicia sesión de nuevo y verifica los registros antes de repetir la operación.",
          );
        return;
      }
      update(data);
      if (a === "state") return;
      open();
      if (data.conflict) {
        err(data.conflict);
        return;
      }
      if (after) after(data);
      if (!["state", "logout", "login", "send"].includes(a)) {
        notify(
          {
            reserve: "Registro guardado",
            checkout: "Salida registrada",
            extend: "Estadía ampliada",
            bill: "Comprobante preparado",
            pay: "Pago registrado",
          }[a] || "Cambios guardados",
        );
        setTimeout(() => notify(""), 2700);
      }
    } catch (e) {
      err(
        e instanceof TypeError || e instanceof SyntaxError
          ? "No se recibió confirmación. Revisa la conexión y actualiza la página antes de reintentar."
          : e.message,
      );
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    act("state");
  }, []);
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape" && !busy) open();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  useEffect(() => {
    if (!d?.user || busy || modal) return;
    const timer = setInterval(() => act("state"), 60000);
    return () => clearInterval(timer);
  }, [d, busy, modal]);
  const form = (action, fields, label = "Guardar", props = {}, after) => (
    <form
      className="fields"
      onSubmit={(e) => {
        e.preventDefault();
        act(
          action,
          { ...Object.fromEntries(new FormData(e.target)), ...props },
          after,
        );
      }}
    >
      {fields}
      <button className="primary wide">{label}</button>
    </form>
  );
  if (!d)
    return (
      <div className="empty">
        {error || "Cargando…"}
        {error && (
          <button disabled={busy} onClick={() => act("state")}>
            Reintentar
          </button>
        )}
      </div>
    );
  if (!d.user)
    return (
      <div className="login">
        <Logo />
        {form(
          "login",
          <>
            <Field wide label="Correo" name="email" type="email" />
            <Field wide label="Contraseña" name="password" type="password" />
          </>,
          "Iniciar sesión",
        )}
        <p role="alert">{error}</p>
      </div>
    );
  const {
      rooms,
      stays,
      guests,
      products,
      charges,
      shift,
      movements,
      bills,
      today,
      user,
      fiscal,
    } = d,
    admin = user.role === "Administrador";
  const status = (r) => {
    const matches = stays.filter((s) => s.room === r.id);
    const stay =
      matches.find((s) => s.state === "Ocupada") ||
      (r.status === "Disponible" &&
        matches.find(
          (s) => s.state === "Reservada" && s.start <= today && s.end > today,
        ));
    return { ...r, stay, status: stay ? stay.state : r.status };
  };
  const all = rooms.map(status),
    subset = all.filter((r) => !floor || r.floor == floor);
  const count = (i) =>
    subset.filter((r) => !i || r.status === states[i]).length;
  const visible = subset.filter((r) => !filter || r.status === states[filter]);
  const occupied = all.filter((r) => r.status === "Ocupada"),
    pct = Math.round((100 * occupied.length) / (all.length || 1));
  const arrivals = stays.filter(
      (s) => s.state === "Reservada" && s.start <= today && s.end > today,
    ),
    leaving = stays.filter((s) => s.state === "Ocupada" && s.end <= today);
  const income = movements.filter(
    (m) => m.time.startsWith(today) && m.amount > 0,
  );
  const low = products.filter((p) => p.stock <= p.minimum);
  const metrics = [
    [
      "Ocupación",
      pct + "%",
      BedDouble,
      "red",
      () => {
        setFloor("");
        setFilter(2);
      },
    ],
    ["Llegadas hoy", arrivals.length, LogIn, "green", () => open("arrivals")],
    ["Salidas", leaving.length, LogOut, "blue", () => open("leaving")],
    ["Ingresos hoy", pen(sum(income, "amount")), Wallet, "purple", () => go(4)],
  ];
  const matches = (...parts) =>
    parts.join(" ").toLowerCase().includes(q.toLowerCase());
  const detail = (s) => open("stay", s);
  const action = (name, fn) => (
    <button className="primary" onClick={fn}>
      <Plus />
      {name}
    </button>
  );
  const editRoom = (r) => open("editRoom", r);
  const guest = (g) => open("guest", g);
  const roomRows = (rs) => (
    <Table
      cols={[
        "Habitación",
        "Piso",
        "Tipo",
        "Capacidad",
        "Tarifa",
        "Estado",
        "Acciones",
      ]}
      rows={rs.map((r) => [
        <b>{r.num}</b>,
        r.floor,
        r.type,
        r.cap,
        pen(r.rate),
        <Pill s={r.status} />,
        <>
          <button onClick={() => open("room", r)}>Ver</button>
          {admin && <button onClick={() => editRoom(r)}>Editar</button>}
        </>,
      ])}
    />
  );
  const stayRows = (ss) => (
    <Table
      cols={[
        "Reserva",
        "Huésped",
        "Hab.",
        "Llegada",
        "Salida",
        "Estado",
        "Saldo",
        "Detalle",
      ]}
      rows={ss.map((s) => [
        "#" + s.id,
        s.name,
        s.num,
        date(s.start),
        date(s.end),
        <Pill s={s.state} />,
        s.state === "Cancelada" ? "—" : pen(s.total - s.paid),
        <button onClick={() => detail(s)}>Ver</button>,
      ])}
    />
  );
  const moves = (ms) => (
    <Table
      cols={["Fecha", "Concepto", "Método", "Monto"]}
      rows={ms.map((m) => [stamp(m.time), m.note, m.method, pen(m.amount)])}
    />
  );
  const payable = stays.filter(
    (s) => s.state === "Finalizada" && !bills.some((b) => b.stay === s.id),
  );
  const billView = (b) => open("billView", b);
  const actions = [
    action("Nueva reserva", () => open("reserve")),
    action("Nueva reserva", () => open("reserve")),
    action("Nuevo huésped", () => guest()),
    admin && action("Nueva habitación", () => editRoom()),
    <button className="primary" onClick={() => open(shift ? "close" : "open")}>
      {shift ? "Cerrar" : "Abrir"} caja
    </button>,
    action("Nuevo comprobante", () => open("selectStay")),
    admin && action("Nuevo producto", () => open("product")),
    <button onClick={() => window.print()}>
      <Printer /> Imprimir
    </button>,
    action("Nuevo usuario", () => open("user")),
  ];
  const search = <SearchBox {...{ q, setQ }} />;
  const stats = (items) => (
    <div className="stats">
      {items.map(([l, v]) => (
        <div className="panel" key={l}>
          {l}
          <h2>{v}</h2>
        </div>
      ))}
    </div>
  );
  const totals = (ms) =>
    stats([
      [
        "Ingresos",
        pen(
          sum(
            ms.filter((m) => m.amount > 0),
            "amount",
          ),
        ),
      ],
      [
        "Egresos",
        pen(
          -sum(
            ms.filter((m) => m.amount < 0),
            "amount",
          ),
        ),
      ],
      ["Neto", pen(sum(ms, "amount"))],
    ]);
  function content() {
    switch (page) {
      case 0:
        return (
          <>
            <div className="metrics">
              {metrics.map(([label, num, Icon, color, fn], i) => (
                <button key={label} className={"metric " + color} onClick={fn}>
                  <div>
                    <span>{label}</span>
                    <strong>{num}</strong>
                  </div>
                  {!i ? (
                    <div className="donut" style={{ "--value": pct + "%" }}>
                      <BedDouble />
                    </div>
                  ) : (
                    <div className="symbol">
                      <Icon />
                    </div>
                  )}
                </button>
              ))}
            </div>
            <div className="tools">
              <div className="tabs">
                {plural.map((s, i) => (
                  <button
                    key={s}
                    className={(filter === i ? "chosen " : "") + colors[i]}
                    aria-pressed={filter === i}
                    onClick={() => setFilter(i)}
                  >
                    {i > 0 && <i />}
                    {s}
                    <small>{count(i)}</small>
                  </button>
                ))}
              </div>
              <div className="controls">
                <select
                  className="room-filter"
                  aria-label="Filtrar por estado"
                  value={filter}
                  onChange={(e) => setFilter(Number(e.target.value))}
                >
                  {plural.map((label, i) => (
                    <option key={label} value={i}>
                      {label} ({count(i)})
                    </option>
                  ))}
                </select>
                <div className="floor">
                  <Layers />
                  {floor ? "Piso " + floor : "Pisos"} <ChevronDown />
                  <select
                    aria-label="Filtrar por piso"
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                  >
                    <option value="">Todos los pisos</option>
                    {[...new Set(rooms.map((r) => r.floor))].map((n) => (
                      <option value={n} key={n}>
                        Piso {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="switch">
                  <button
                    className={!list ? "selected" : ""}
                    aria-label="Cuadrícula"
                    aria-pressed={!list}
                    onClick={() => toggle(false)}
                  >
                    <Grid2X2 />
                  </button>
                  <button
                    className={list ? "selected" : ""}
                    aria-label="Lista"
                    aria-pressed={list}
                    onClick={() => toggle(true)}
                  >
                    <List />
                  </button>
                </div>
              </div>
            </div>
            {list ? (
              roomRows(visible)
            ) : (
              <div className="grid">
                {visible.map((r) => (
                  <button
                    key={r.id}
                    className={"room " + colors[states.indexOf(r.status)]}
                    onClick={() => open("room", r)}
                  >
                    <div className="top">
                      <div>
                        <strong>{r.num}</strong>
                        <span>{r.type}</span>
                      </div>
                      <Bed single={r.type === "Simple"} />
                    </div>
                    <div className="foot">
                      <span>
                        <i />
                        {r.status}
                      </span>
                      <Ellipsis />
                    </div>
                  </button>
                ))}
              </div>
            )}
            {!visible.length && !list && (
              <div className="empty">
                No hay habitaciones para mostrar.{" "}
                {!rooms.length && admin && (
                  <button onClick={() => editRoom()}>Crear habitación</button>
                )}
              </div>
            )}
          </>
        );
      case 1:
        return (
          <>
            <div className="toolbar">
              {search}
              <select
                aria-label="Estado de la reserva"
                value={filter}
                onChange={(e) => setFilter(+e.target.value)}
              >
                {[
                  "Todas",
                  "Reservada",
                  "Ocupada",
                  "Finalizada",
                  "Cancelada",
                ].map((s, i) => (
                  <option key={s} value={i}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                type="date"
                aria-label="Fecha de estancia"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
              />
            </div>
            {stayRows(
              stays.filter(
                (s) =>
                  matches(s.name, s.doc, s.num, s.id) &&
                  (!filter ||
                    s.state ===
                      ["", "Reservada", "Ocupada", "Finalizada", "Cancelada"][
                        filter
                      ]) &&
                  (!floor || (s.start <= floor && s.end > floor)),
              ),
            )}
          </>
        );
      case 2:
        return (
          <>
            {search}
            <Table
              cols={[
                "Nombre",
                "Documento",
                "Teléfono",
                "Nacionalidad",
                "Estadías",
                "Ficha",
              ]}
              rows={guests
                .filter((g) => matches(g.name, g.doc, g.phone))
                .map((g) => [
                  g.name + (g.blocked ? " · Bloqueado" : ""),
                  g.docType + " " + g.doc,
                  g.phone,
                  g.country,
                  stays.filter(
                    (s) => s.guest === g.id && s.state !== "Cancelada",
                  ).length,
                  <button onClick={() => guest(g)}>Ver ficha</button>,
                ])}
            />
          </>
        );
      case 3:
        return (
          <>
            {search}
            {roomRows(all.filter((r) => matches(r.num, r.type, r.status)))}
          </>
        );
      case 4:
        return (
          <>
            {shift ? (
              <>
                {stats([
                  ["Apertura", stamp(shift.opened)],
                  ["Fondo inicial", pen(shift.initial)],
                  ["Efectivo esperado", pen(shift.cash)],
                ])}
                <div className="line">
                  <h2>Movimientos del turno</h2>
                  {action("Movimiento", () => open("move"))}
                </div>
                {moves(movements.filter((m) => m.shift === shift.id))}
              </>
            ) : (
              <p>Caja cerrada. Abre un turno para recibir pagos.</p>
            )}
            <h2>Historial de cierres</h2>
            <Table
              cols={["Cierre", "Esperado", "Contado", "Diferencia", "Nota"]}
              rows={d.shifts
                .filter((c) => c.closed)
                .map((c) => [
                  stamp(c.closed),
                  pen(c.expected),
                  pen(c.counted),
                  pen(c.counted - c.expected),
                  c.note,
                ])}
            />
          </>
        );
      case 5:
        return (
          <>
            <div className="panel line">
              <div>
                <b>SUNAT · {fiscal.mode}</b>
                <p>
                  {fiscal.ready
                    ? "Emisor " + fiscal.ruc
                    : "Pendiente de configuración del emisor y firma digital"}
                </p>
              </div>
              <button onClick={() => go(9)}>Configuración</button>
            </div>
            <h2>Comprobantes</h2>
            {search}
            <Table
              cols={[
                "Número",
                "Tipo",
                "Cliente",
                "Fecha",
                "Total",
                "SUNAT",
                "Detalle",
              ]}
              rows={bills
                .filter((b) =>
                  matches(series(b), b.data.client, b.data.doc, b.status),
                )
                .map((b) => [
                  series(b),
                  b.data.type === "01" ? "Factura" : "Boleta",
                  b.data.client,
                  date(b.data.date),
                  pen(b.data.total),
                  <Pill s={b.status} />,
                  <button onClick={() => billView(b)}>Ver</button>,
                ])}
            />
            <h2>Estadías por facturar ({payable.length})</h2>
            {stayRows(payable)}
          </>
        );
      case 6:
        return (
          <>
            <div className="toolbar">
              {search}
              <button onClick={() => open("log")}>Movimientos</button>
            </div>
            <Table
              cols={[
                "Producto",
                "Categoría",
                "Precio",
                "Stock",
                "Mínimo",
                "Acción",
              ]}
              rows={products
                .filter((p) => matches(p.name, p.category))
                .map((p) => [
                  p.name,
                  p.category,
                  pen(p.price),
                  <b style={{ color: p.stock <= p.minimum ? "#df552e" : "" }}>
                    {p.stock}
                  </b>,
                  p.minimum,
                  admin ? (
                    <button onClick={() => open("stock", p)}>Ajustar</button>
                  ) : (
                    "—"
                  ),
                ])}
            />
          </>
        );
      case 7: {
        const ms = movements.filter((m) =>
          m.time.startsWith(range || today.slice(0, 7)),
        );
        return (
          <>
            <div className="toolbar">
              <input
                aria-label="Mes"
                type="month"
                value={range || today.slice(0, 7)}
                onChange={(e) => setRange(e.target.value)}
              />
            </div>
            {totals(ms)}
            <h2>Neto por método de pago</h2>
            {stats(
              methods.map((m) => [
                m,
                pen(
                  sum(
                    ms.filter((v) => v.method === m),
                    "amount",
                  ),
                ),
              ]),
            )}
            <h2>Movimientos del mes</h2>
            {moves(ms)}
          </>
        );
      }
      case 8:
        return (
          <Table
            cols={["Nombre", "Correo", "Rol", "Estado", "Acción"]}
            rows={d.users.map((u) => [
              u.name,
              u.email,
              u.role,
              u.active ? "Activo" : "Inactivo",
              user.id !== u.id && (
                <button onClick={() => act("toggle", { id: u.id })}>
                  {u.active ? "Desactivar" : "Activar"}
                </button>
              ),
            ])}
          />
        );
      case 9:
        return (
          <>
            <div className="panel">
              <h2>Datos del hotel</h2>
              {admin
                ? form(
                    "hotel",
                    <>
                      <Field
                        label="Nombre comercial"
                        defaultValue={d.hotel.name}
                        name="name"
                      />
                      <Field
                        label="Dirección"
                        defaultValue={d.hotel.address}
                        name="address"
                        required={false}
                      />
                    </>,
                  )
                : d.hotel.name}
            </div>
            <div className="panel">
              <h2>Facturación electrónica · SUNAT {fiscal.mode}</h2>
              <p>
                Moneda PEN · Tarifas con IGV del 18 % incluido · F001 / B001
              </p>
              {!fiscal.ready ? (
                <p>
                  Configura los datos fiscales y el certificado en el servidor.
                  Consulta el archivo README.md. Faltan o requieren revisión:{" "}
                  {fiscal.missing.join(", ") || "RUC y UBIGEO"}.
                </p>
              ) : (
                <p>
                  {fiscal.company} · RUC {fiscal.ruc}
                </p>
              )}
              {d.demo && (
                <p>
                  Entorno de demostración con datos ficticios y acceso abierto.
                  No ingreses datos reales.
                </p>
              )}
            </div>
          </>
        );
    }
  }
  function dialog() {
    if (!modal) return null;
    let { kind: k, obj: o, extra } = modal,
      title,
      body;
    let s = o,
      stay = s?.id,
      back;
    const info = (name, v) => (
      <div className="line">
        <span>{name}</span>
        <b>{v}</b>
      </div>
    );
    const stayCard = (s) => (
      <button className="item" key={s.id} onClick={() => detail(s)}>
        <div>
          <b>
            {s.num} · {s.name}
          </b>
          <p>
            {date(s.start)} — {date(s.end)}
          </p>
        </div>
        <ChevronRight />
      </button>
    );
    const summary = (s) => (
      <>
        <h3>
          {s.name} · Hab. {s.num}
        </h3>
        <p>
          {date(s.start)} — {date(s.end)} · {s.people} pers.
        </p>
      </>
    );
    const hasCash = shift || (
      <button onClick={() => open("open")}>Abrir caja</button>
    );
    switch (k) {
      case "profile":
        title = user.name;
        body = (
          <>
            <p>
              {user.email} · {user.role}
            </p>
            <button onClick={() => go(9)}>Configuración</button>
            {!d.demo && (
              <button onClick={() => act("logout")}>Cerrar sesión</button>
            )}
          </>
        );
        break;
      case "bell":
        title = "Notificaciones";
        body = (
          <>
            <button className="item" onClick={() => open("arrivals")}>
              Llegadas de hoy ({arrivals.length})<ChevronRight />
            </button>
            <button className="item" onClick={() => open("leaving")}>
              Salidas pendientes ({leaving.length})<ChevronRight />
            </button>
            <button className="item" onClick={() => go(6)}>
              Stock bajo ({low.length})<ChevronRight />
            </button>
            <button className="item" onClick={() => go(5)}>
              Estadías por facturar ({payable.length})<ChevronRight />
            </button>
          </>
        );
        break;
      case "arrivals":
      case "leaving": {
        title = k === "arrivals" ? "Llegadas de hoy" : "Salidas pendientes";
        const rows = k === "arrivals" ? arrivals : leaving;
        body = rows.length ? rows.map(stayCard) : "Sin pendientes";
        break;
      }
      case "room": {
        title = "Habitación " + o.num;
        const upcoming = stays.filter(
          (s) =>
            s.room === o.id && s.state === "Reservada" && s.id !== o.stay?.id,
        );
        body = (
          <>
            <div className="line">
              <Pill s={o.status} />
              <b>{pen(o.rate)} / noche</b>
            </div>
            <p>
              {o.type} · Piso {o.floor} · Capacidad {o.cap}
            </p>
            {o.stay && (
              <>
                <h3>
                  {o.stay.state === "Ocupada"
                    ? "Huésped actual"
                    : "Reserva de hoy"}
                </h3>
                {stayCard(o.stay)}
                <button className="primary full" onClick={() => detail(o.stay)}>
                  Gestionar estadía <ArrowRight />
                </button>
              </>
            )}
            {o.status === "Disponible" && (
              <button className="primary full" onClick={() => open("entry", o)}>
                Registrar entrada
              </button>
            )}
            {o.status !== "Mantenimiento" && (
              <button className="full" onClick={() => open("reserve", o)}>
                Nueva reserva
              </button>
            )}
            {upcoming.length > 0 && (
              <>
                <h3>Otras reservas</h3>
                {upcoming.map(stayCard)}
              </>
            )}
            {o.status !== "Ocupada" && (
              <>
                <h3>Estado de la habitación</h3>
                <div className="toolbar">
                  {["Disponible", "Limpieza", "Mantenimiento"]
                    .filter(
                      (v) => v !== rooms.find((r) => r.id === o.id).status,
                    )
                    .map((v) => (
                      <button
                        key={v}
                        onClick={() => act("status", { room: o.id, status: v })}
                      >
                        {v}
                      </button>
                    ))}
                </div>
              </>
            )}
          </>
        );
        break;
      }
      case "entry":
      case "reserve":
        title = k === "entry" ? "Registrar entrada" : "Nueva reserva";
        body = <Booking data={d} room={o} act={act} entry={k === "entry"} />;
        break;
      case "stay": {
        title = "Reserva #" + s.id;
        const remaining = s.total - s.paid,
          items = charges.filter((c) => c.stay === stay),
          bill = bills.find((b) => b.stay === stay);
        body = (
          <>
            <Pill s={s.state} />
            {summary(s)}
            {s.state === "Ocupada" && s.end < today && (
              <p className="overdue">
                Salida vencida. La cuenta incluye solo las noches contratadas.
                Si el huésped se quedó más tiempo, amplía la estadía antes del
                cobro.
              </p>
            )}
            <p>
              {s.docType} {s.doc} · {s.phone} {s.notes}
            </p>
            <div className="panel">
              {info(
                "Hospedaje",
                pen(s.total - items.reduce((n, c) => n + c.price * c.qty, 0)),
              )}
              {items.map((c) => (
                <div key={c.id}>
                  {info(c.qty + " × " + c.name, pen(c.price * c.qty))}
                </div>
              ))}
              {info("Total", pen(s.total))}
              {info("Pagado", pen(s.paid))}
              {s.state !== "Cancelada" &&
                info("Saldo pendiente", pen(remaining))}
            </div>
            {["Ocupada", "Reservada"].includes(s.state) && (
              <div className="toolbar">
                {remaining > 0 &&
                  (shift ? (
                    <button className="primary" onClick={() => open("pay", s)}>
                      Cobrar
                    </button>
                  ) : (
                    hasCash
                  ))}
                {s.state === "Reservada" ? (
                  <>
                    <button onClick={() => act("checkin", { stay })}>
                      Registrar entrada
                    </button>
                    <button onClick={() => open("cancel", s)}>
                      Cancelar reserva
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => open("charge", s)}>
                      Añadir consumo
                    </button>
                    <button onClick={() => open("extend", s)}>
                      Ampliar estadía
                    </button>
                    <button
                      disabled={remaining !== 0}
                      onClick={() => open("checkout", s)}
                    >
                      Registrar salida
                    </button>
                  </>
                )}
              </div>
            )}
            {s.state === "Finalizada" && (
              <button
                className="primary"
                onClick={() => (bill ? billView(bill) : open("bill", s))}
              >
                {bill ? "Ver comprobante" : "Crear comprobante"}
              </button>
            )}
          </>
        );
        break;
      }
      case "extend":
        title = "Ampliar estadía";
        back = () => detail(s);
        body = (
          <>
            {summary(s)}
            <ExtendStay
              stay={s}
              today={today}
              act={act}
              after={(nd) => detail(nd.stays.find((row) => row.id === stay))}
            />
          </>
        );
        break;
      case "cancel":
      case "pay":
      case "checkout":
      case "charge": {
        back = () => detail(s);
        const choices = products
          .filter((p) => p.stock > 0)
          .map((p) => [
            p.id,
            p.name + " · " + pen(p.price) + " (" + p.stock + ")",
          ]);
        const data = {
          cancel: [
            "Cancelar reserva",
            s.paid ? (
              <>
                <p className="wide">
                  Devolverás {pen(s.paid)}. Comprueba el método de devolución.
                </p>
                <Method />
              </>
            ) : null,
            "Confirmar cancelación",
          ],
          pay: [
            "Registrar pago",
            <>
              <Amount
                max={(s.total - s.paid) / 100}
                defaultValue={(s.total - s.paid) / 100}
              />
              <Method />
            </>,
            "Cobrar",
          ],
          checkout: [
            "Registrar salida",
            <p className="wide">
              Se cerrará la estadía por {pen(s.total)} y la habitación pasará a
              limpieza. Se cobraron las noches reservadas.
            </p>,
            "Finalizar estadía",
          ],
          charge: [
            "Añadir consumo",
            <>
              <Field label="Producto" name="product" options={choices} wide />
              <Field
                label="Cantidad"
                name="qty"
                type="number"
                min="1"
                defaultValue="1"
              />
            </>,
            "Agregar a la cuenta",
          ],
        }[k];
        title = data[0];
        body = (
          <>
            {summary(s)}
            {k === "charge" && !choices.length
              ? "Sin productos con stock"
              : form(
                  k,
                  data[1],
                  data[2],
                  {
                    stay,
                    shiftId: shift?.id,
                    expectedPaid: s.paid,
                    expectedTotal: s.total,
                  },
                  (nd) => detail(nd.stays.find((row) => row.id === stay)),
                )}
          </>
        );
        break;
      }
      case "editRoom":
        title = o ? "Editar habitación" : "Nueva habitación";
        body = form(
          "room",
          <>
            <Field
              name="num"
              maxLength={10}
              label="Número"
              defaultValue={o?.num}
            />
            <Field
              name="floor"
              label="Piso"
              type="number"
              min="0"
              defaultValue={o?.floor ?? 1}
            />
            <Field
              name="type"
              label="Tipo"
              defaultValue={o?.type || "Simple"}
            />
            <Field
              name="cap"
              label="Capacidad"
              type="number"
              min="1"
              defaultValue={o?.cap || 1}
            />
            <Amount
              name="rate"
              label="Tarifa por noche (S/)"
              defaultValue={o ? o.rate / 100 : ""}
              wide
            />
          </>,
          "Guardar habitación",
          { id: o?.id },
        );
        break;
      case "guest":
        title = o ? "Ficha de huésped" : "Nuevo huésped";
        body = (
          <>
            {form(
              "guest",
              <>
                <GuestFields g={o} />
                <Field
                  label="Notas"
                  name="notes"
                  defaultValue={o?.notes}
                  required={false}
                  wide
                />
              </>,
              "Guardar huésped",
              { id: o?.id },
            )}
            {o && admin && (
              <button
                className="full"
                onClick={() => act("block", { id: o.id })}
              >
                {o.blocked ? "Desbloquear" : "Bloquear"} huésped
              </button>
            )}
            {o && stays.filter((s) => s.guest === o.id).map(stayCard)}
          </>
        );
        break;
      case "open":
        title = "Abrir caja";
        body = form(
          k,
          <Amount label="Fondo inicial (S/)" min="0" defaultValue="0" wide />,
          title,
        );
        break;
      case "move":
        title = "Registrar movimiento";
        body = form(
          k,
          <>
            <Field label="Tipo" name="kind" options={["Ingreso", "Egreso"]} />
            <Method />
            <Amount />
            <Field name="note" label="Concepto" />
          </>,
          "Registrar",
          { shiftId: shift.id },
        );
        break;
      case "close":
        title = "Cerrar caja";
        body = form(
          k,
          <>
            <div className="wide">
              {info("Efectivo esperado", pen(shift.cash))}
            </div>
            <Amount label="Efectivo contado (S/)" min="0" wide />
            <Field name="note" label="Nota del cierre" required={false} wide />
          </>,
          "Confirmar cierre",
          { shiftId: shift.id, expectedCash: shift.cash },
        );
        break;
      case "product":
        title = "Nuevo producto";
        body = form(
          k,
          <>
            <Field name="name" label="Nombre" />
            <Field name="category" label="Categoría" />
            <Amount name="price" label="Precio (S/)" />
            <Field type="number" min="0" name="stock" label="Stock inicial" />
            <Field type="number" min="0" name="minimum" label="Stock mínimo" />
          </>,
        );
        break;
      case "stock":
        title = "Ajustar stock · " + o.name;
        body = form(
          k,
          <>
            <Field
              name="qty"
              label="Unidades (+ / −)"
              type="number"
              min={-o.stock}
            />
            <Field name="note" label="Motivo" />
          </>,
          "Guardar",
          { product: o.id },
        );
        break;
      case "log":
        title = "Movimientos de inventario";
        body = (
          <Table
            cols={["Producto", "Cantidad", "Motivo", "Fecha"]}
            rows={d.stocklog.map((l) => [
              products.find((p) => l.product === p.id)?.name,
              l.qty,
              l.note,
              stamp(l.time),
            ])}
          />
        );
        break;
      case "user":
        title = "Nuevo usuario";
        body = form(
          k,
          <>
            <Field name="name" label="Nombre" />
            <Field
              name="role"
              label="Rol"
              options={["Recepción", "Administrador"]}
            />
            <Field name="email" label="Correo electrónico" type="email" wide />
            <Field
              name="password"
              label="Contraseña (12 caracteres mínimo)"
              type="password"
              minLength={12}
              wide
            />
          </>,
        );
        break;
      case "selectStay":
        title = "Estadías por facturar";
        body = payable.length
          ? payable.map((s) => (
              <button
                key={s.id}
                className="item"
                onClick={() => open("bill", s)}
              >
                {s.num} · {s.name} · {pen(s.total)}
                <ChevronRight />
              </button>
            ))
          : "Finaliza una estadía pagada para crear el comprobante.";
        break;
      case "bill": {
        title = "Nuevo comprobante";
        const fac = billType === "01";
        body = form(
          "bill",
          <>
            <div className="wide">
              {summary(s)}
              {info("Total con IGV", pen(s.total))}
              <p>
                Entorno {fiscal.mode} · Se asignará un correlativo. El envío a
                SUNAT es un paso separado.
              </p>
            </div>
            <Field
              label="Tipo de comprobante"
              name="type"
              options={[
                ["03", "Boleta"],
                ["01", "Factura"],
              ]}
              wide
              value={billType}
              onChange={(e) => setType(e.target.value)}
            />
            {!fac && (
              <Field
                label="Documento"
                name="docType"
                defaultValue={{ DNI: "1", CE: "4", Pasaporte: "7" }[s.docType]}
                options={[
                  ["1", "DNI"],
                  ["4", "CE"],
                  ["7", "Pasaporte"],
                ]}
              />
            )}
            <Field
              label={fac ? "RUC" : "Número"}
              name="doc"
              key={"doc" + billType}
              defaultValue={fac ? "" : s.doc}
              wide={fac}
            />
            <Field
              label={fac ? "Razón social" : "Cliente"}
              name="client"
              key={billType}
              defaultValue={fac ? "" : s.name}
              wide
            />
          </>,
          "Preparar comprobante",
          { stay },
          (nd) => billView(nd.bills.find((b) => b.stay === stay)),
        );
        break;
      }
      case "billView": {
        const b = o,
          v = b.data;
        title = (v.type === "01" ? "Factura " : "Boleta ") + series(b);
        body = (
          <>
            <h3>{v.company || d.hotel.name}</h3>
            <p>
              {v.address || d.hotel.address} · RUC {v.ruc || "sin configurar"}
            </p>
            <Pill s={b.status} />
            <p>
              SUNAT {v.mode} · {date(v.date)}
            </p>
            {(b.status !== "Aceptado" || v.mode !== "Producción") && (
              <b>Sin validez fiscal</b>
            )}
            <h3>
              {v.client} · {v.doc}
            </h3>
            {v.items.map((i, j) => (
              <div key={j}>
                {info(i.qty + " × " + i.name, pen(i.price * i.qty))}
              </div>
            ))}
            <hr />
            {info("Gravada", pen(v.base))}
            {info("IGV (18 %)", pen(v.total - v.base))}
            {info("Total", pen(v.total))}
            <p>{b.message}</p>
            {!!b.signed && (
              <img
                alt="QR del comprobante"
                width="144"
                height="144"
                src={"/files/" + b.id + "/qr"}
              />
            )}
            <div className="toolbar">
              <button onClick={() => window.print()}>
                <Printer />
                Imprimir
              </button>
              {!!b.signed && <a href={"/files/" + b.id + "/xml"}>XML</a>}
              {!!b.receipt && <a href={"/files/" + b.id + "/cdr"}>CDR</a>}
              {["Pendiente", "Error"].includes(b.status) &&
                (fiscal.ready ? (
                  <button className="primary" onClick={() => open("send", b)}>
                    Enviar a SUNAT
                  </button>
                ) : (
                  <button onClick={() => go(9)}>Configurar SUNAT</button>
                ))}
            </div>
          </>
        );
        break;
      }
      case "send":
        title = "Enviar a SUNAT · " + fiscal.mode;
        body = form(
          "send",
          <p className="wide">
            Confirma la firma y envío de {series(o)} por {pen(o.data.total)} al
            entorno de {fiscal.mode}.
          </p>,
          "Firmar y enviar",
          { id: o.id },
          (nd) => billView(nd.bills.find((b) => b.id === o.id)),
        );
        break;
    }
    return (
      <div
        className="overlay"
        onMouseDown={(e) => {
          if (!busy && e.target === e.currentTarget) open();
        }}
      >
        <section
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="dialog"
          key={k}
        >
          <div className="line title">
            {back && (
              <button aria-label="Volver" onClick={back}>
                <ArrowLeft />
              </button>
            )}
            <h2>{title}</h2>
            <button
              autoFocus
              aria-label="Cerrar"
              onClick={() => open()}
              disabled={busy}
            >
              <X />
            </button>
          </div>
          <fieldset disabled={busy}>{body}</fieldset>
          {busy && <p>Procesando…</p>}
          {error && (
            <div role="alert" className="error">
              {error}
            </div>
          )}
        </section>
      </div>
    );
  }
  const nav = (i) => {
    let Icon = icons[i];
    return (
      <button
        key={i}
        className={page === i ? "active" : ""}
        aria-current={page === i ? "page" : undefined}
        onClick={() => go(i)}
      >
        <Icon />
        {titles[i]}
      </button>
    );
  };
  return (
    <>
      {menu && <div className="scrim" onClick={() => show(false)} />}
      <aside inert={!!modal} className={menu ? "show" : ""}>
        <Logo />
        <nav>
          <h5>Operación</h5>
          {[0, 1, 2, 3].map(nav)}
          <h5>Administración</h5>
          {[4, 5, 6, 7].map(nav)}
          <div className="spacer" />
          {admin && nav(8)}
          {nav(9)}
        </nav>
        <button className="profile" onClick={() => open("profile")}>
          <div className="avatar">
            {user.name
              .split(" ")
              .slice(0, 2)
              .map((n) => n[0])
              .join("")}
          </div>
          <div>
            <b>{user.name}</b>
            <span>{user.role}</span>
          </div>
          <ChevronDown />
        </button>
      </aside>
      <main inert={!!modal}>
        <header>
          <button
            className="mobile"
            aria-label="Menú"
            onClick={() => show(true)}
          >
            <Menu />
          </button>
          <button className="property" onClick={() => go(9)}>
            <Building2 />
            {d.hotel.name}
            <ChevronDown />
          </button>
          <div className="spacer" />
          {d.demo && (
            <span
              className="demo"
              title="Acceso abierto. Usa solo datos ficticios."
            >
              Demo
            </span>
          )}
          <button className="cash" onClick={() => go(4)}>
            <i style={{ background: shift ? "#21b47a" : "#aaa" }} />
            Caja {shift ? "abierta" : "cerrada"}
          </button>
          <div className="divider" />
          <button
            className="bell"
            aria-label="Notificaciones"
            onClick={() => open("bell")}
          >
            <Bell />
            {!!(
              low.length +
              arrivals.length +
              leaving.length +
              payable.length
            ) && <i />}
          </button>
        </header>
        <article>
          <div className="heading">
            <div>
              <h1>{titles[page]}</h1>
              <span>{date(today, true)}</span>
            </div>
            {actions[page]}
          </div>
          {!modal && error && (
            <div role="alert" className="error">
              {error}
            </div>
          )}
          {content()}
        </article>
      </main>
      {dialog()}
      {toast && (
        <div role="status" className="toast">
          <Check />
          {toast}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
