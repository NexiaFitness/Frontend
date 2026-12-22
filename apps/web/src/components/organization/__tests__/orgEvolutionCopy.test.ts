import { describe, expect, it } from "vitest";
import type { OrgEvolution } from "@nexia/shared";
import {
    clientsNote,
    evenAxisLabels,
    evolutionFigures,
    evolutionTodayLine,
    madridYesterdayIso,
    ORG_CLIENTS_MIN_POINTS,
    seriesCanDraw,
    seriesEmptyCopy,
    seriesHasValue,
} from "../orgEvolutionCopy";

function row(patch: Partial<OrgEvolution> = {}): OrgEvolution {
    return {
        range: "28d",
        start: "2026-11-17",
        end: "2026-12-14",
        series_from: null,
        live: false,
        compares: true,
        closed: true,
        compliance_status: "value",
        compliance_completed: 236,
        compliance_due: 352,
        compliance_delta: "+3.0",
        satisfaction_average: 3.9,
        satisfaction_count: 89,
        satisfaction_delta: "",
        active_clients: 45,
        joined_count: 1,
        reactivated_count: 0,
        left_count: 0,
        census_complete: true,
        census_delta: "+1",
        clients: [{ start: "2026-12-14", end: "2026-12-14", value: 45, completed: null, due: null, count: null }],
        service_weeks: [{ start: "2026-12-08", end: "2026-12-14", value: null, completed: 1, due: 3, count: null }],
        service_months: [],
        work_weeks: [],
        ...patch,
    };
}

describe("evolution copy", () => {
    it("keeps the closed ratio and says when the previous period is missing", () => {
        const figures = evolutionFigures(row());
        expect(figures[0]?.value).toBe("67 %");
        expect(figures[0]?.caption).toBe("+3,0 puntos");
        expect(figures[1]?.caption).toBeUndefined();
        const missing = evolutionFigures(row({ compliance_delta: "no_previous_period", compares: true }));
        expect(missing[0]?.caption).toBe("Sin periodo anterior");
        expect(evolutionFigures(row({ range: "all", compares: false, compliance_delta: "" }))[0]?.caption).toBeUndefined();
    });

    it("names the movement and does not draw a week under the floor", () => {
        expect(clientsNote(row())).toBe("1 alta");
        expect(clientsNote(row({ series_from: "2026-08-17" }))).toContain("Serie desde el 17 ago 2026");
        expect(clientsNote(row({ series_from: "2026-08-17" }), false)).toBe("1 alta");
        expect(seriesHasValue(row().service_weeks)).toBe(false);
        expect(seriesHasValue(row().clients)).toBe(true);
        expect(seriesCanDraw(row().clients, ORG_CLIENTS_MIN_POINTS)).toBe(false);
        expect(seriesEmptyCopy(row().clients, ORG_CLIENTS_MIN_POINTS)).toBe(
            "Hace falta más historia para ver la evolución.",
        );
        expect(seriesEmptyCopy(row().service_weeks, 2)).toBe("Sin datos en este periodo.");
        const week = {
            start: "2026-12-01",
            end: "2026-12-07",
            value: 0.5,
            completed: 4,
            due: 8,
            count: null,
        };
        expect(seriesCanDraw([week, { ...week, start: "2026-12-08", end: "2026-12-14" }], 2)).toBe(true);
    });

    it("labels today apart from the range, on the Madrid clock", () => {
        expect(evolutionTodayLine(30, 45)).toBe("Hoy · 30 en atención · 45 activos");
        expect(evolutionTodayLine(48, 48, "Toda la empresa")).toBe(
            "Toda la empresa, hoy · 48 en atención · 48 activos",
        );
        expect(evolutionTodayLine(1, 1, "Centro Norte")).toBe(
            "Centro Norte, hoy · 1 en atención · 1 activo",
        );
        const days = Array.from({ length: 28 }, (_, index) => String(index));
        const ticks = evenAxisLabels(days);
        expect(ticks[0]).toBe("0");
        expect(ticks[ticks.length - 1]).toBe("27");
        const gaps = ticks.slice(1).map((label, index) => Number(label) - Number(ticks[index]));
        expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(1);
        expect(madridYesterdayIso(new Date("2026-12-14T22:30:00Z"))).toBe("2026-12-13");
        expect(madridYesterdayIso(new Date("2026-12-14T23:30:00Z"))).toBe("2026-12-14");
    });
});
