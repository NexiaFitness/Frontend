import { describe, expect, it } from "vitest";
import { fatigueRiskLabel } from "./fatigueRiskLabel";

describe("fatigueRiskLabel", () => {
    it("traduce los niveles del backend", () => {
        expect(fatigueRiskLabel("low")).toBe("Bajo");
        expect(fatigueRiskLabel("medium")).toBe("Medio");
        expect(fatigueRiskLabel("high")).toBe("Alto");
    });

    it("sin nivel muestra guion", () => {
        expect(fatigueRiskLabel(null)).toBe("—");
        expect(fatigueRiskLabel(undefined)).toBe("—");
    });
});
