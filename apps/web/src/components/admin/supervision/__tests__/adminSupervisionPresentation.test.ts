import { describe, expect, it } from "vitest";
import {
    formatPlanName,
    formatPlanStatus,
    formatSessionDate,
} from "../adminSupervisionPresentation";

describe("adminSupervisionPresentation", () => {
    it("traduce el estado del plan al español", () => {
        expect(formatPlanStatus("active")).toBe("Activo");
    });

    it("formatea fecha ISO de sesión sin desfase de día", () => {
        expect(formatSessionDate("2026-12-04")).toMatch(/4/);
        expect(formatSessionDate("2026-12-04").toLowerCase()).toMatch(/dic/);
    });

    it("muestra el nombre del plan o el hueco", () => {
        expect(formatPlanName("QA regresión §4 Ana")).toBe("QA regresión §4 Ana");
        expect(formatPlanName(null)).toBe("—");
    });
});
