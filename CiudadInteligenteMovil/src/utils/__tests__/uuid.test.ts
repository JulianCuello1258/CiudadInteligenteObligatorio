import { describe, expect, it } from "@jest/globals";
import { nuevoUuid } from "../uuid";

describe("nuevoUuid", () => {
  it("genera un UUID v4 válido", () => {
    expect(nuevoUuid()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it("no repite claves", () => {
    const claves = new Set(Array.from({ length: 1000 }, nuevoUuid));
    expect(claves.size).toBe(1000);
  });
});
