import { describe, it, expect } from "@jest/globals";
import { generateInviteCode, isValidInviteCode } from "../inviteCode";

describe("generateInviteCode", () => {
  it("should generate code with default length of 7", () => {
    const code = generateInviteCode();
    expect(code).toHaveLength(7);
  });

  it("should generate code with specified length", () => {
    const code = generateInviteCode(8);
    expect(code).toHaveLength(8);
  });

  it("should only contain base58 characters", () => {
    const code = generateInviteCode(10);
    const base58Regex =
      /^[123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz]+$/;
    expect(code).toMatch(base58Regex);
  });

  it("should not contain confusing characters (0, O, I, l)", () => {
    const code = generateInviteCode(10);
    expect(code).not.toContain("0");
    expect(code).not.toContain("O");
    expect(code).not.toContain("I");
    expect(code).not.toContain("l");
  });

  it("should generate unique codes", () => {
    const codes = new Set<string>();
    for (let i = 0; i < 100; i++) {
      codes.add(generateInviteCode());
    }
    // All 100 codes should be unique
    expect(codes.size).toBe(100);
  });

  it("should throw error for invalid length (too short)", () => {
    expect(() => generateInviteCode(3)).toThrow();
  });

  it("should throw error for invalid length (too long)", () => {
    expect(() => generateInviteCode(13)).toThrow();
  });

  it("should generate codes with length 4", () => {
    const code = generateInviteCode(4);
    expect(code).toHaveLength(4);
  });

  it("should generate codes with length 12", () => {
    const code = generateInviteCode(12);
    expect(code).toHaveLength(12);
  });
});

describe("isValidInviteCode", () => {
  it("should return true for valid codes", () => {
    expect(isValidInviteCode("ABC123")).toBe(true);
    expect(isValidInviteCode("abcDEF")).toBe(true);
    expect(isValidInviteCode("123xyz")).toBe(true);
  });

  it("should return false for codes with invalid characters", () => {
    expect(isValidInviteCode("ABC0DEF")).toBe(false); // contains 0
    expect(isValidInviteCode("ABCODEF")).toBe(false); // contains O
    expect(isValidInviteCode("ABCIDEF")).toBe(false); // contains I
    expect(isValidInviteCode("ABClDEF")).toBe(false); // contains l (lowercase L)
    expect(isValidInviteCode("ABC-DEF")).toBe(false); // contains hyphen
    expect(isValidInviteCode("ABC DEF")).toBe(false); // contains space
  });

  it("should return false for codes that are too short", () => {
    expect(isValidInviteCode("ABC")).toBe(false);
  });

  it("should return false for codes that are too long", () => {
    expect(isValidInviteCode("ABCDEFGHIJKLM")).toBe(false);
  });

  it("should return false for non-string input", () => {
    expect(isValidInviteCode(123 as any)).toBe(false);
    expect(isValidInviteCode(null as any)).toBe(false);
    expect(isValidInviteCode(undefined as any)).toBe(false);
  });

  it("should return true for codes at boundary lengths", () => {
    expect(isValidInviteCode("ABCD")).toBe(true); // length 4
    expect(isValidInviteCode("ABCDEFGHJKMN")).toBe(true); // length 12 (sin I, L, O)
  });
});
