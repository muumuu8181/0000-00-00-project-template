import { validate as validateUuid, version as uuidVersion } from 'uuid';
import { decodeTime } from 'ulid';

export type ValidationResult = {
  isValid: boolean;
  type?: string;
  timestamp?: string | null;
  error?: string;
};

function getUuidV1Time(uuid: string): number {
    const parts = uuid.split('-');
    const timeLow = parseInt(parts[0], 16);
    const timeMid = parseInt(parts[1], 16);
    const timeHi = parseInt(parts[2], 16) & 0x0fff;

    const ts = (BigInt(timeHi) << 48n) | (BigInt(timeMid) << 32n) | BigInt(timeLow);
    const unixTsNs100 = ts - 122192928000000000n;
    const unixTsMs = unixTsNs100 / 10000n;

    return Number(unixTsMs);
}

function getUuidV7Time(uuid: string): number {
    const clean = uuid.replace(/-/g, '');
    const tsHex = clean.substring(0, 12);
    return parseInt(tsHex, 16);
}

export function validateId(id: string): ValidationResult {
  if (!id) return { isValid: false, error: 'Empty ID' };

  const cleanId = id.trim();

  // UUID Check
  if (validateUuid(cleanId)) {
    const v = uuidVersion(cleanId);
    let timestamp: string | null = null;

    try {
        if (v === 1) {
            const ts = getUuidV1Time(cleanId);
            timestamp = new Date(ts).toISOString();
        } else if (v === 7) {
            const ts = getUuidV7Time(cleanId);
            timestamp = new Date(ts).toISOString();
        }
    } catch (e) {
        // Ignore timestamp error
    }

    return { isValid: true, type: `UUID v${v}`, timestamp };
  }

  // ULID Check
  if (/^[0-9A-HJKMNP-TV-Z]{26}$/i.test(cleanId)) {
      try {
          const ts = decodeTime(cleanId);
          return { isValid: true, type: 'ULID', timestamp: new Date(ts).toISOString() };
      } catch (e) {
          // If decodeTime fails, it might be invalid range but valid format
      }
  }

  // NanoID Check
  if (/^[A-Za-z0-9_-]{21}$/.test(cleanId)) {
      return { isValid: true, type: 'NanoID (Standard)', timestamp: null };
  }

  return { isValid: false, error: 'Unknown format or invalid ID' };
}
