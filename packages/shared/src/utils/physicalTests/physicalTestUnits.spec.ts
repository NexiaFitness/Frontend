/**
 * physicalTestUnits.spec.ts — metros y seg se leen como m y s.
 */

import { describe, expect, it } from "vitest";
import { canonicalPhysicalTestUnit } from "./physicalTestUnits";

describe("canonicalPhysicalTestUnit", () => {
    it("unifica distancia y tiempo", () => {
        expect(canonicalPhysicalTestUnit("metros")).toBe("m");
        expect(canonicalPhysicalTestUnit("m")).toBe("m");
        expect(canonicalPhysicalTestUnit("seg")).toBe("s");
        expect(canonicalPhysicalTestUnit("s")).toBe("s");
    });

    it("deja kg y cm como están", () => {
        expect(canonicalPhysicalTestUnit("kg")).toBe("kg");
        expect(canonicalPhysicalTestUnit("cm")).toBe("cm");
    });
});
