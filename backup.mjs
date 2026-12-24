import { DatabaseSync, backup } from "node:sqlite";
import { mkdirSync, mkdtempSync } from "node:fs";
import { join, resolve } from "node:path";

export async function backupHotel(source, destination) {
  if (!source || !destination || source === ":memory:")
    throw Error("Uso: npm run backup -- archivo.sqlite carpeta-de-copias");

  const db = new DatabaseSync(resolve(source), { readOnly: true });
  try {
    const mode = db.prepare("SELECT mode FROM runtime WHERE id=1").get()?.mode;
    if (!["demo", "beta", "production"].includes(mode))
      throw Error("La base no corresponde a Hospeda");
    mkdirSync(destination, { recursive: true, mode: 0o700 });
    const stamp = new Date().toISOString().replaceAll(":", "-");
    const dir = mkdtempSync(
      join(resolve(destination), mode + "-" + stamp + "-"),
    );
    const file = join(dir, "hotel.sqlite");
    await backup(db, file);
    const copy = new DatabaseSync(file, { readOnly: true });
    try {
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

if (import.meta.main) {
  const file = await backupHotel(process.argv[2], process.argv[3]);
  console.log("Copia de Hospeda verificada en", file);
}
