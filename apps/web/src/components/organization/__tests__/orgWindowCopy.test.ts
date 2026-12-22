import { describe, expect, it } from "vitest";
import type { OrgWindow } from "@nexia/shared";
import {
    closedHomeFigures,
    homeWindowCaption,
    windowEmptyNote,
    windowFigures,
    portfolioMonthLabel,
    windowRangeLabel,
    windowRangeShort,
} from "../orgWindowCopy";

const empty: OrgWindow = {
    start: "2026-11-17",
    end: "2026-12-14",
    closed: false,
    compliance_status: null,
    compliance_completed: null,
    compliance_due: null,
    satisfaction_average: null,
    satisfaction_count: null,
    active_clients: null,
    joined_count: null,
    reactivated_count: null,
    left_count: null,
    census_complete: false,
};

describe("portfolioMonthLabel", () => {
    it("formatea YYYY-MM en español corto", () => {
        expect(portfolioMonthLabel("2026-11")).toBe("nov 2026");
        expect(portfolioMonthLabel("2026-12")).toBe("dic 2026");
        expect(portfolioMonthLabel("bad")).toBe("bad");
    });
});

describe("windowRangeLabel", () => {
    it("escribe las fechas y el año del final", () => {
        expect(windowRangeLabel("2026-11-17", "2026-12-14")).toBe("17 nov – 14 dic 2026");
        expect(windowRangeLabel("2026-12-21", "2026-12-21")).toBe("21 dic 2026");
        expect(windowRangeLabel("2026-12-20", "2027-01-16")).toBe("20 dic 2026 – 16 ene 2027");
        expect(windowRangeShort("2026-11-17", "2026-12-14")).toBe("17 nov – 14 dic");
        expect(homeWindowCaption("2026-11-17", "2026-12-14")).toBe(
            "Últimos 28 días · 17 nov – 14 dic",
        );
        expect(windowRangeShort("2026-12-20", "2027-01-16")).toBe("20 dic 2026 – 16 ene 2027");
    });
});

describe("windowFigures", () => {
    it("un día sin cierre es Sin datos y no un cero", () => {
        expect(windowFigures(empty).map((figure) => figure.value)).toEqual([
            "Sin datos",
            "Sin datos",
            "Sin datos",
        ]);
    });

    it("no pinta el porcentaje por debajo del suelo y deja el censo si ayer cerró", () => {
        const figures = windowFigures({
            ...empty,
            closed: true,
            compliance_status: "insufficient",
            compliance_completed: 1,
            compliance_due: 3,
            satisfaction_average: null,
            satisfaction_count: 2,
            active_clients: 8,
            census_complete: false,
        });
        expect(figures[0]?.value).toBe("Sin datos");
        expect(figures[1]?.value).toBe("Sin datos");
        expect(figures[2]).toEqual({ label: "Censo de días cerrados", value: "8" });
    });

    it("pinta la fracción y el neto cuando la ventana está completa", () => {
        const figures = windowFigures({
            ...empty,
            closed: true,
            compliance_status: "value",
            compliance_completed: 8,
            compliance_due: 10,
            satisfaction_average: 4.6,
            satisfaction_count: 12,
            active_clients: 40,
            joined_count: 5,
            reactivated_count: 1,
            left_count: 2,
            census_complete: true,
        });
        expect(figures[0]).toMatchObject({ value: "80 %", meta: "8 de 10" });
        expect(figures[1]).toMatchObject({ value: "4,6", meta: "12 valoraciones" });
        expect(figures[2]).toMatchObject({ value: "40", meta: "+4 netos" });
        expect(figures[1]).not.toHaveProperty("trend");
    });

    it("en Inicio las dos cifras cerradas llevan el rango y no una flecha", () => {
        const figures = closedHomeFigures(empty);
        expect(figures.map((figure) => figure.label)).toEqual(["Cumplimiento", "Satisfacción"]);
        expect(figures.every((figure) => figure.value === "Sin datos")).toBe(true);
        expect(figures.every((figure) => figure.caption === "Últimos 28 días · 17 nov – 14 dic")).toBe(
            true,
        );
        expect(figures.every((figure) => figure.captionCompact === "Últimos 28 días")).toBe(true);
        expect(figures.every((figure) => figure.tone === "neutral" && figure.trend == null)).toBe(true);
        expect(windowEmptyNote(empty)).toBe(
            "Se calcula cada noche. Aún no hay días cerrados en este periodo.",
        );
    });

    it("no avisa de días vacíos cuando ayer sí cerró", () => {
        expect(windowEmptyNote({ ...empty, closed: true, compliance_status: "insufficient", active_clients: 1 })).toBe(
            null,
        );
        expect(closedHomeFigures(undefined).every((figure) => figure.caption == null)).toBe(true);
    });
});
