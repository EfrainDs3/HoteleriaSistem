import { existsSync, readFileSync } from "node:fs";

if (!["0", "1", undefined].includes(process.env.DEMO))
  throw Error("DEMO debe ser 0 o 1");
if (!["beta", "production", undefined].includes(process.env.SUNAT_MODE))
  throw Error("SUNAT_MODE debe ser beta o production");
export const demo = process.env.DEMO !== "0";
if (demo && process.env.SUNAT_MODE === "production")
  throw Error("Producción requiere DEMO=0");
export const mode = demo ? "demo" : process.env.SUNAT_MODE || "beta";

export function dockerDatabase() {
  if (
    !existsSync("/.dockerenv") ||
    !readFileSync("/proc/self/mountinfo", "utf8")
      .split("\n")
      .some((line) => line.split(" ")[4] === "/data")
  )
    throw Error(
      "Hospeda requiere el volumen /data de Docker. Ejecuta npm start.",
    );
  return "/data/" + mode + ".sqlite";
}
