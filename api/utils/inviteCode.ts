import crypto from "crypto";

/**
 * Base58 alphabet - excludes 0, O, I, l to avoid confusion
 */
const BASE58_ALPHABET =
  "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

/**
 * Generates a random base58 encoded invite code
 * @param length - Length of the code (6-8 characters recommended)
 * @returns Base58 encoded string
 */
export function generateInviteCode(length: number = 7): string {
  if (length < 4 || length > 12) {
    throw new Error("Invite code length must be between 4 and 12 characters");
  }

  // Generate random bytes (more bytes than needed for better distribution)
  const numBytes = Math.ceil(length * 1.5);
  const randomBytes = crypto.randomBytes(numBytes);

  // Convert to base58
  let result = "";
  let num = BigInt("0x" + randomBytes.toString("hex"));

  const base = BigInt(BASE58_ALPHABET.length);

  while (num > 0 && result.length < length) {
    const remainder = Number(num % base);
    result = BASE58_ALPHABET[remainder] + result;
    num = num / base;
  }

  // Pad with random characters if needed
  while (result.length < length) {
    const randomIndex = crypto.randomInt(0, BASE58_ALPHABET.length);
    result = BASE58_ALPHABET[randomIndex] + result;
  }

  return result.slice(0, length);
}

/**
 * Validates an invite code format
 * @param code - The invite code to validate
 * @returns true if valid, false otherwise
 */
export function isValidInviteCode(code: string): boolean {
  if (typeof code !== "string") return false;
  if (code.length < 4 || code.length > 12) return false;

  // Check all characters are in BASE58_ALPHABET (case-insensitive)
  const upperCode = code.toUpperCase();
  const upperAlphabet = BASE58_ALPHABET.toUpperCase();

  for (const char of upperCode) {
    if (!upperAlphabet.includes(char)) {
      return false;
    }
  }

  return true;
}
