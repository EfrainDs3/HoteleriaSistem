const small =
  "cero un dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiún veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve".split(
    " ",
  );
function words(n) {
  if (n < 30) return small[n];
  if (n === 100) return "cien";
  const rest = (k) => (n % k ? " " + words(n % k) : "");
  const group = (k) => Math.floor(n / k);
  if (n < 100)
    return (
      [
        "",
        "",
        "",
        "treinta",
        "cuarenta",
        "cincuenta",
        "sesenta",
        "setenta",
        "ochenta",
        "noventa",
      ][group(10)] + (n % 10 ? " y " + words(n % 10) : "")
    );
  if (n < 1000)
    return (
      [
        "",
        "ciento",
        "doscientos",
        "trescientos",
        "cuatrocientos",
        "quinientos",
        "seiscientos",
        "setecientos",
        "ochocientos",
        "novecientos",
      ][group(100)] + rest(100)
    );
  if (n < 1e6)
    return (n < 2000 ? "" : words(group(1000)) + " ") + "mil" + rest(1000);
  return (n < 2e6 ? "un millón" : words(group(1e6)) + " millones") + rest(1e6);
}
export const legend = (cents) =>
  words(Math.floor(cents / 100)).toUpperCase() +
  " CON " +
  String(cents % 100).padStart(2, "0") +
  "/100 SOLES";
