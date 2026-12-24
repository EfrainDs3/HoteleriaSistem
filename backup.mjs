import { DatabaseSync, backup } from "node:sqlite";
import { existsSync, linkSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export async function backupHotel(source, destination, expectedMode) {
  if (!source || !destination || source === ":memory:")
    throw Error("Indica una base de Hospeda y una carpeta de destino");

  const db = new DatabaseSync(resolve(source), { readOnly: true });
  try {
    const mode = db.prepare("SELECT mode FROM runtime WHERE id=1").get()?.mode;
    if (!["demo", "beta", "production"].includes(mode))
      throw Error("La base no corresponde a Hospeda");
    if (expectedMode && expectedMode !== mode)
      throw Error("El entorno de la copia no coincide con el de Hospeda");
    mkdirSync(destination, { recursive: true, mode: 0o700 });
    const stamp = new Date().toISOString().replaceAll(":", "-");
    const dir = mkdtempSync(
      join(resolve(destination), mode + "-" + stamp + "-"),
    );
    const file = join(dir, "hotel.sqlite");
    await backup(db, file);
    const copy = new DatabaseSync(file);
    try {
      // La copia debe abrirse por sí sola en un montaje de solo lectura.
      copy.exec("PRAGMA journal_mode=DELETE");
      if (
        copy.prepare("PRAGMA integrity_check").get().integrity_check !== "ok" ||
        copy.prepare("PRAGMA foreign_key_check").get() ||
        !copy.prepare("SELECT id FROM hotel WHERE id=1").get()
      )
        throw Error("Falló la verificación de la copia en " + dir);
    } finally {
      copy.close();
    }
    return file;
  } finally {
    db.close();
  }
}

export async function restoreHotel(source, target, mode) {
  if (
    ["", "-wal", "-shm", "-journal"].some((suffix) =>
      existsSync(target + suffix),
    )
  )
    throw Error("Ya existe una base en este entorno. Usa un volumen nuevo.");
  const staging = mkdtempSync(join(dirname(target), "restore-"));
  try {
    const verified = await backupHotel(source, staging, mode);
    // Un enlace en el mismo volumen publica la copia sin sustituir otro archivo.
    linkSync(verified, target);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const { dockerDatabase, mode } = await import("./storage.mjs");
  const db = dockerDatabase();
  if (process.argv[2] === "restore") {
    await restoreHotel(process.argv[3], db, mode);
    console.log("Base recuperada y verificada en", db);
  } else {
    const file = await backupHotel(db, "/backups", mode);
    console.log("Copia de Hospeda verificada en", file);
  }
}
