import { describe, expect, it } from "vitest";
import { LANGUAGES, parseLanguage } from "@/lib/language";

describe("website language selection", () => {
  it("supports English, French and Kinyarwanda", () => {
    expect(LANGUAGES).toEqual(["en", "fr", "rw"]);
    expect(parseLanguage("en")).toBe("en");
    expect(parseLanguage("fr")).toBe("fr");
    expect(parseLanguage("rw")).toBe("rw");
  });
  it("uses English for missing or unsupported preferences", () => {
    expect(parseLanguage(null)).toBe("en");
    expect(parseLanguage("de")).toBe("en");
  });
});