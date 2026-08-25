import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./utils/password";
import { messages } from "../shared/i18n/messages";

describe("foundation security", () => {
  it("hashes passwords without storing the plaintext and verifies valid credentials", async () => {
    const password = "demo-password-123";
    const hash = await hashPassword(password);
    expect(hash).not.toContain(password);
    expect(await verifyPassword(password, hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });
});

describe("foundation translations", () => {
  it("keeps English and Tamil translation keys aligned", () => {
    const flatten = (value: unknown, prefix = ""): string[] => {
      if (typeof value !== "object" || value === null) return [prefix];
      return Object.entries(value).flatMap(([key, child]) => flatten(child, prefix ? `${prefix}.${key}` : key));
    };
    expect(flatten(messages.en)).toEqual(flatten(messages.ta));
  });
});
