import { legend } from "./soles.mjs";
import { SignedXml } from "xml-crypto";
import { XMLParser } from "fast-xml-parser";
import { zipSync, unzipSync, strToU8, strFromU8 } from "fflate";
import forge from "node-forge";
import { readFileSync } from "node:fs";
import { check, demo } from "./db.mjs";
const env = process.env;
export const production = env.SUNAT_MODE === "production" && !demo;
const fields = [
  "RUC",
  "RAZON_SOCIAL",
  "UBIGEO",
  "DEPARTAMENTO",
  "PROVINCIA",
  "DISTRITO",
  "DOMICILIO",
  "SOL_USER",
  "SOL_PASS",
  "PFX_PATH",
  "PFX_PASSWORD",
];
export function fiscal() {
  const missing = fields.filter((k) => !env[k]);
  return {
    mode: production ? "Producción" : "Beta",
    missing,
    ready:
      !demo &&
      !missing.length &&
      /^\d{11}$/.test(env.RUC) &&
      /^\d{6}$/.test(env.UBIGEO),
    ruc: env.RUC,
    company: env.RAZON_SOCIAL,
    address: env.DOMICILIO,
  };
}
const x = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const amount = (n) => (n / 100).toFixed(2);
const money = (tag, n) =>
  `<cbc:${tag} currencyID="PEN">${amount(n)}</cbc:${tag}>`;
const scheme =
  "<cac:TaxScheme><cbc:ID>1000</cbc:ID><cbc:Name>IGV</cbc:Name><cbc:TaxTypeCode>VAT</cbc:TaxTypeCode></cac:TaxScheme>";
function tax(base, vat, line = false) {
  return `<cac:TaxTotal>${money("TaxAmount", vat)}<cac:TaxSubtotal>${money("TaxableAmount", base)}${money("TaxAmount", vat)}<cac:TaxCategory>${line ? "<cbc:Percent>18.00</cbc:Percent><cbc:TaxExemptionReasonCode>10</cbc:TaxExemptionReasonCode>" : ""}${scheme}</cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal>`;
}
export function ubl(b) {
  const d = b.data,
    id = b.series + "-" + b.num;
  const party = (doc, type, name, address = "") =>
    `<cac:Party><cac:PartyIdentification><cbc:ID schemeID="${type}">${x(doc)}</cbc:ID></cac:PartyIdentification><cac:PartyLegalEntity><cbc:RegistrationName>${x(name)}</cbc:RegistrationName>${address}</cac:PartyLegalEntity></cac:Party>`;
  const addr = `<cac:RegistrationAddress><cbc:ID>${d.UBIGEO}</cbc:ID><cbc:AddressTypeCode>0000</cbc:AddressTypeCode><cbc:CityName>${x(d.PROVINCIA)}</cbc:CityName><cbc:CountrySubentity>${x(d.DEPARTAMENTO)}</cbc:CountrySubentity><cbc:District>${x(d.DISTRITO)}</cbc:District><cac:AddressLine><cbc:Line>${x(d.address)}</cbc:Line></cac:AddressLine><cac:Country><cbc:IdentificationCode>PE</cbc:IdentificationCode></cac:Country></cac:RegistrationAddress>`;
  return `<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2" xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2" xmlns:ds="http://www.w3.org/2000/09/xmldsig#">
<ext:UBLExtensions><ext:UBLExtension><ext:ExtensionContent/></ext:UBLExtension></ext:UBLExtensions>
<cbc:UBLVersionID>2.1</cbc:UBLVersionID><cbc:CustomizationID>2.0</cbc:CustomizationID><cbc:ID>${id}</cbc:ID><cbc:IssueDate>${d.date}</cbc:IssueDate><cbc:IssueTime>${d.time}</cbc:IssueTime><cbc:InvoiceTypeCode listID="0101">${d.type}</cbc:InvoiceTypeCode><cbc:Note languageLocaleID="1000">${legend(d.total)}</cbc:Note><cbc:DocumentCurrencyCode>PEN</cbc:DocumentCurrencyCode>
<cac:Signature><cbc:ID>SignatureSP</cbc:ID><cac:SignatoryParty><cac:PartyIdentification><cbc:ID>${d.ruc}</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>${x(d.company)}</cbc:Name></cac:PartyName></cac:SignatoryParty><cac:DigitalSignatureAttachment><cac:ExternalReference><cbc:URI>#SignatureSP</cbc:URI></cac:ExternalReference></cac:DigitalSignatureAttachment></cac:Signature>
<cac:AccountingSupplierParty>${party(d.ruc, 6, d.company, addr)}</cac:AccountingSupplierParty><cac:AccountingCustomerParty>${party(d.doc, d.docType, d.client)}</cac:AccountingCustomerParty>
${d.type === "01" ? "<cac:PaymentTerms><cbc:ID>FormaPago</cbc:ID><cbc:PaymentMeansID>Contado</cbc:PaymentMeansID></cac:PaymentTerms>" : ""}
${tax(d.base, d.total - d.base)}<cac:LegalMonetaryTotal>${money("LineExtensionAmount", d.base)}${money("TaxInclusiveAmount", d.total)}${money("PayableAmount", d.total)}</cac:LegalMonetaryTotal>
${d.items.map((item, i) => `<cac:InvoiceLine><cbc:ID>${i + 1}</cbc:ID><cbc:InvoicedQuantity unitCode="${i ? "NIU" : "ZZ"}">${item.qty}</cbc:InvoicedQuantity>${money("LineExtensionAmount", item.base)}<cac:PricingReference><cac:AlternativeConditionPrice>${money("PriceAmount", item.price)}<cbc:PriceTypeCode>01</cbc:PriceTypeCode></cac:AlternativeConditionPrice></cac:PricingReference>${tax(item.base, item.qty * item.price - item.base, true)}<cac:Item><cbc:Description>${x(item.name)}</cbc:Description></cac:Item><cac:Price><cbc:PriceAmount currencyID="PEN">${(item.price / 118).toFixed(8)}</cbc:PriceAmount></cac:Price></cac:InvoiceLine>`).join("")}
</Invoice>`;
}
export function sign(xml) {
  const p = forge.pkcs12.pkcs12FromAsn1(
    forge.asn1.fromDer(readFileSync(env.PFX_PATH).toString("binary")),
    false,
    env.PFX_PASSWORD,
  );
  const bags = (t) => p.getBags({ bagType: t })[t];
  const key =
    bags(forge.pki.oids.pkcs8ShroudedKeyBag)[0]?.key ||
    bags(forge.pki.oids.keyBag)[0]?.key;
  const cert = bags(forge.pki.oids.certBag).find((b) =>
    b.cert?.publicKey.n?.equals(key.n),
  )?.cert;
  check(
    cert &&
      cert.validity.notAfter > new Date() &&
      cert.validity.notBefore <= new Date(),
    "Certificado RSA no válido o vencido",
  );
  const alg = "http://www.w3.org/TR/2001/REC-xml-c14n-20010315";
  const sig = new SignedXml({
    privateKey: forge.pki.privateKeyToPem(key),
    publicCert: forge.pki.certificateToPem(cert),
    canonicalizationAlgorithm: alg,
    signatureAlgorithm: "http://www.w3.org/2001/04/xmldsig-more#rsa-sha256",
  });
  sig.addReference({
    xpath: "/*",
    isEmptyUri: true,
    transforms: ["http://www.w3.org/2000/09/xmldsig#enveloped-signature", alg],
    digestAlgorithm: "http://www.w3.org/2001/04/xmlenc#sha256",
  });
  sig.computeSignature(xml, {
    prefix: "ds",
    attrs: { Id: "SignatureSP" },
    location: {
      reference: "//*[local-name()='ExtensionContent']",
      action: "append",
    },
  });
  return sig.getSignedXml();
}
export const filename = (b) =>
  [b.data.ruc, b.data.type, b.series, b.num].join("-");
export async function send(b) {
  const file = filename(b);
  const payload = Buffer.from(
    zipSync({ [file + ".xml"]: strToU8(b.xml) }),
  ).toString("base64");
  const body = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ser="http://service.sunat.gob.pe" xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd"><soapenv:Header><wsse:Security><wsse:UsernameToken><wsse:Username>${env.RUC}${x(env.SOL_USER)}</wsse:Username><wsse:Password>${x(env.SOL_PASS)}</wsse:Password></wsse:UsernameToken></wsse:Security></soapenv:Header><soapenv:Body><ser:sendBill><fileName>${file}.zip</fileName><contentFile>${payload}</contentFile></ser:sendBill></soapenv:Body></soapenv:Envelope>`;
  const response = await fetch(
    "https://" +
      (production ? "e-factura" : "e-beta") +
      ".sunat.gob.pe/ol-ti-itcpfegem/billService",
    {
      method: "POST",
      headers: { "Content-Type": "text/xml;charset=UTF-8", SOAPAction: '""' },
      body,
      signal: AbortSignal.timeout(25000),
      redirect: "error",
    },
  );
  const parser = new XMLParser({
    removeNSPrefix: true,
    parseTagValue: false,
    processEntities: false,
  });
  const msg = parser.parse(await response.text()).Envelope?.Body;
  const cdr = msg?.sendBillResponse?.applicationResponse;
  if (msg?.Fault && /\b0(10[0-9]|11[0-9])\b/.test(msg.Fault.faultcode))
    return {
      cdr: null,
      status: "Error",
      message:
        "Revisa el acceso SOL y vuelve a enviar. " +
        String(msg.Fault.faultcode).slice(0, 60),
    };
  check(
    cdr,
    String(
      msg?.Fault?.faultstring || "Sin CDR. Comprueba el estado en SUNAT.",
    ).slice(0, 400),
  );
  const xml = unzipSync(Buffer.from(cdr, "base64"), {
    filter: (f) => f.originalSize < 5000000,
  })["R-" + file + ".xml"];
  check(xml, "CDR inesperada");
  const result = parser.parse(strFromU8(xml)).ApplicationResponse
    .DocumentResponse.Response;
  check(/^\d+$/.test(result.ResponseCode), "Código de respuesta inválido");
  return {
    cdr,
    status: result.ResponseCode === "0" ? "Aceptado" : "Rechazado",
    message: result.ResponseCode + " · " + result.Description,
  };
}
