/**
 * orgSupervisionMetrics.test.ts — Tonos PD-DIR-01 compartidos (Inicio, centros, tabla).
 */

import { describe, expect, it } from "vitest";
import {
    complianceTone,
    supervisionAttentionFigure,
    supervisionAttentionTone,
    supervisionComplianceFigure,
} from "../orgSupervisionCopy";

describe("supervisionAttentionTone", () => {
    it("0 atención = success", () => {
        expect(supervisionAttentionTone(0, false)).toBe("success");
        expect(supervisionAttentionTone(0, true)).toBe("success");
    });

    it("con urgente = destructive, si no = warning", () => {
        expect(supervisionAttentionTone(2, true)).toBe("destructive");
        expect(supervisionAttentionTone(2, false)).toBe("warning");
    });
});

describe("supervisionComplianceFigure", () => {
    it("usa bandas 50 % y 80 %", () => {
        expect(complianceTone(0.79)).toBe("warning");
        expect(complianceTone(0.8)).toBe("success");
        expect(
            supervisionComplianceFigure({
                compliance_status: "value",
                compliance_ratio: 0.85,
                compliance_completed: 17,
                compliance_due: 20,
            }).tone,
        ).toBe("success");
    });

    it("sin datos = neutro", () => {
        expect(
            supervisionComplianceFigure({
                compliance_status: "insufficient",
                compliance_ratio: null,
                compliance_completed: 0,
                compliance_due: 2,
            }).tone,
        ).toBe("neutral");
    });
});

describe("supervisionAttentionFigure", () => {
    it("expone valor y tono", () => {
        expect(supervisionAttentionFigure(1, false)).toEqual({ value: "1", tone: "warning" });
    });
});