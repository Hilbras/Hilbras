import { describe, expect, it } from "vitest";
import { areas, products, productsInArea, productsInStage, areaById } from "./areas";
import { productsLede, ecosystemNote, counts, sentence, spell } from "./site";
import { stageIds } from "./stages";

describe("content model", () => {
  it("ships the five planned products and three areas", () => {
    expect(products.map((product) => product.id)).toEqual([
      "sdk",
      "remembera",
      "omnihilbras",
      "omnicode",
      "omnicloud",
    ]);
    expect(areas.map((area) => area.id)).toEqual(["ai", "developer-infrastructure", "platforms"]);
    expect(counts.products).toBe(5);
    expect(counts.areas).toBe(3);
  });

  it("keeps ids unique", () => {
    expect(new Set(products.map((product) => product.id)).size).toBe(products.length);
    expect(new Set(areas.map((area) => area.id)).size).toBe(areas.length);
  });

  it("has no broken area-to-product references", () => {
    for (const area of areas) {
      expect(area.products.length).toBeGreaterThan(0);
      for (const id of area.products) {
        expect(
          products.some((product) => product.id === id),
          `${area.id} -> ${id}`,
        ).toBe(true);
      }
      expect(productsInArea(area.id).length).toBe(area.products.length);
    }
  });

  it("lists every product in its primary area", () => {
    for (const product of products) {
      const primary = areaById.get(product.area);
      expect(primary, product.id).toBeDefined();
      expect(primary?.products).toContain(product.id);
    }
  });

  it("has no empty connection stage", () => {
    for (const stage of stageIds) {
      expect(productsInStage(stage).length, stage).toBeGreaterThan(0);
    }
  });

  it("derives counts and grammar from the data", () => {
    expect(counts.public).toBe(5);
    expect(counts.multiArea).toBe(1);
    expect(productsLede).toContain("Five projects");
    expect(productsLede).toContain("All five are public today");
    expect(ecosystemNote).toContain("one of these products sits in more than one");
    expect(sentence(3)).toBe("Three");
    expect(spell(5)).toBe("five");
  });

  it("rejects invalid spelling input instead of guessing", () => {
    expect(() => spell(-1)).toThrow(RangeError);
    expect(() => spell(1.5)).toThrow(RangeError);
  });
});
