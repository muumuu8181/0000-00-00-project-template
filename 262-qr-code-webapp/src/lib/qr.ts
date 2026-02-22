import QRCode from "qrcode";
import { QRSettings, QRData } from "@/types";

export async function generateQRCode(
  text: string,
  settings: QRSettings
): Promise<string> {
  try {
    const options: QRCode.QRCodeToDataURLOptions = {
      width: settings.size,
      margin: settings.margin,
      color: {
        dark: settings.fgColor,
        light: settings.bgColor,
      },
      errorCorrectionLevel: settings.errorLevel,
    };
    return await QRCode.toDataURL(text, options);
  } catch (err) {
    console.error(err);
    throw new Error("Failed to generate QR code");
  }
}

export async function generateQRCodeSVG(
  text: string,
  settings: QRSettings
): Promise<string> {
  try {
    const options: QRCode.QRCodeToStringOptions = {
      margin: settings.margin,
      color: {
        dark: settings.fgColor,
        light: settings.bgColor,
      },
      errorCorrectionLevel: settings.errorLevel,
      type: "svg"
    };
    return await QRCode.toString(text, options);
  } catch (err) {
    console.error(err);
    throw new Error("Failed to generate QR code SVG");
  }
}

export function formatWiFiString(ssid: string, password?: string, encryption: string = "WPA", hidden: boolean = false): string {
  // WIFI:T:WPA;S:mynetwork;P:mypass;;
  let s = `WIFI:T:${encryption};S:${ssid};`;
  if (password) {
    s += `P:${password};`;
  }
  if (hidden) {
    s += `H:true;`;
  }
  s += `;`;
  return s;
}

export function formatVCard(firstName: string, lastName: string, email?: string, phone?: string, org?: string, title?: string, url?: string): string {
  let s = "BEGIN:VCARD\nVERSION:3.0\n";
  s += `N:${lastName};${firstName};;;\n`;
  s += `FN:${firstName} ${lastName}\n`;
  if (org) s += `ORG:${org}\n`;
  if (title) s += `TITLE:${title}\n`;
  if (phone) s += `TEL:${phone}\n`;
  if (email) s += `EMAIL:${email}\n`;
  if (url) s += `URL:${url}\n`;
  s += "END:VCARD";
  return s;
}

export function getRawTextFromData(data: QRData): string {
  if (data.type === "text") {
    return data.text || "";
  } else if (data.type === "url") {
    return data.url || "";
  } else if (data.type === "wifi" && data.wifi) {
    return formatWiFiString(data.wifi.ssid, data.wifi.password, data.wifi.encryption, data.wifi.hidden);
  } else if (data.type === "vcard" && data.vcard) {
    return formatVCard(
      data.vcard.firstName,
      data.vcard.lastName,
      data.vcard.email,
      data.vcard.phone,
      data.vcard.org,
      data.vcard.title,
      data.vcard.url
    );
  }
  return "";
}
