import crypto from 'node:crypto';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export class TotpHelper {
  static generateBase32Secret(byteLength = 20): string {
    const buf = crypto.randomBytes(byteLength);
    let bits = 0;
    let value = 0;
    let output = '';
    for (let i = 0; i < buf.length; i++) {
      value = (value << 8) | buf[i]!;
      bits += 8;
      while (bits >= 5) {
        output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) {
      output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
    }
    return output;
  }

  static decodeBase32(secret: string): Buffer {
    const clean = (secret || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
    let bits = 0;
    let value = 0;
    const bytes: number[] = [];
    for (let i = 0; i < clean.length; i++) {
      const idx = BASE32_ALPHABET.indexOf(clean[i]!);
      if (idx === -1) continue;
      value = (value << 5) | idx;
      bits += 5;
      if (bits >= 8) {
        bytes.push((value >>> (bits - 8)) & 255);
        bits -= 8;
      }
    }
    return Buffer.from(bytes);
  }

  static generateCodeForStep(secret: string, counter: number): string {
    const key = this.decodeBase32(secret);
    const msg = Buffer.alloc(8);
    msg.writeBigUInt64BE(BigInt(counter));
    const hmac = crypto.createHmac('sha1', key).update(msg).digest();
    const offset = hmac[hmac.length - 1]! & 0x0f;
    const binCode =
      ((hmac[offset]! & 0x7f) << 24) |
      ((hmac[offset + 1]! & 0xff) << 16) |
      ((hmac[offset + 2]! & 0xff) << 8) |
      (hmac[offset + 3]! & 0xff);
    const otp = binCode % 1_000_000;
    return otp.toString().padStart(6, '0');
  }

  static verifyTotpCode(secret: string, token: string, window = 1): boolean {
    const cleanToken = (token || '').replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleanToken) || !secret) return false;
    const currentStep = Math.floor(Date.now() / 1000 / 30);
    for (let offset = -window; offset <= window; offset++) {
      if (this.generateCodeForStep(secret, currentStep + offset) === cleanToken) {
        return true;
      }
    }
    return false;
  }

  static buildOtpAuthUri(email: string, secret: string, issuer = 'AuditAI Enterprise'): string {
    const label = encodeURIComponent(`${issuer}:${email}`);
    const encIssuer = encodeURIComponent(issuer);
    return `otpauth://totp/${label}?secret=${secret}&issuer=${encIssuer}&algorithm=SHA1&digits=6&period=30`;
  }

  static buildQrCodeImageUrl(otpAuthUri: string): string {
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(otpAuthUri)}`;
  }
}
