import { describe, expect, it } from "vitest";
import { progressTrendLabel } from "./progressTrendLabel";

describe("progressTrendLabel", () => {
    it("traduce cada tendencia del backend", () => {
        expect(progressTrendLabel("gaining_weight")).toBe("Tendencia al alza");
        expect(progressTrendLabel("losing_weight")).toBe("Tendencia a la baja");
        expect(progressTrendLabel("maintaining_weight")).toBe("Mantenimiento");
        expect(progressTrendLabel("stable")).toBe("Estable");
    });

    it("sin tendencia devuelve null", () => {
        expect(progressTrendLabel(null)).toBeNull();
        expect(progressTrendLabel(undefined)).toBeNull();
    });
});
