import { QRCodeErrorCorrectionLevel } from "qrcode";

export interface QRSettings {
  size: number;
  margin: number;
  bgColor: string;
  fgColor: string;
  errorLevel: QRCodeErrorCorrectionLevel;
}

export type QRType = "text" | "url" | "vcard" | "wifi";

export interface QRData {
  type: QRType;
  text?: string;
  url?: string;
  wifi?: {
    ssid: string;
    password?: string;
    encryption: "WPA" | "WEP" | "nopass";
    hidden: boolean;
  };
  vcard?: {
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    org?: string;
    title?: string;
    url?: string;
  };
}
