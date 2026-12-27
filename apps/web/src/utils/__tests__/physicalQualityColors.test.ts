import { describe, expect, it } from "vitest";
import { getPhysicalQualityColor } from "@nexia/shared/utils/physicalQualityColors";

const CATALOG_SLUGS = [
  "fuerza_maxima",
  "hipertrofia",
  "fuerza_resistencia",
  "potencia",
  "resistencia_aerobica",
  "resistencia_anaerobica",
  "cardio_extensivo",
  "cardio_intensivo",
  "movilidad",
  "velocidad",
  "estabilidad",
  "equilibrio",
  "coordinacion",
];

describe("getPhysicalQualityColor", () => {
  it("da a cada cualidad del catálogo un color propio, distinto del neutro", () => {
    const neutral = getPhysicalQualityColor("general");
    const colors = CATALOG_SLUGS.map(getPhysicalQualityColor);
    expect(new Set([...colors, neutral]).size).toBe(CATALOG_SLUGS.length + 1);
  });

  it("no depende de mayúsculas", () => {
    expect(getPhysicalQualityColor("Hipertrofia")).toBe(getPhysicalQualityColor("hipertrofia"));
  });

  it("una cualidad desconocida usa el neutro y no el color de otra", () => {
    expect(getPhysicalQualityColor("desconocida")).toBe(getPhysicalQualityColor("general"));
  });
});
