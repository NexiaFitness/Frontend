/**
 * orgEvolutionCopy.test.ts — Rangos, aviso de ayer y semanas.
 * @author Frontend Team
 * @since 2026-12-15
 */

import { describe, expect, it } from "vitest";
import type { OrgSeriesPoint } from "@nexia/shared";
import {
    ORG_CLIENTS_MIN_POINTS,
    ORG_EVOLUTION_OPEN,
    ORG_WEEKS_MIN_POINTS,
    axisLabelCount,
    evenAxisLabels,
    madridYesterdayIso,
    openDayNote,
    rangeOptions,
    seriesCanDraw,
    seriesEmptyCopy,
    weekLabel,
} from "../orgEvolutionCopy";
import { evolution } from "./orgStatisticsFixtures";

const YESTERDAY = "2026-12-21";

function point(start: string, end: string, value: number | null): OrgSeriesPoint {
    return { start, end, value, completed: null, due: null, count: null };
}

describe("rangeOptions", () => {
    const ids = (since: string | null, selected: "28d" | "all" = "28d") =>
        rangeOptions(selected, since, YESTERDAY).map((item) => item.id);

    it("«Desde el principio» espera a tener 28 días", () => {
        expect(ids("2026-12-21")).not.toContain("all");
        expect(ids("2026-11-25")).not.toContain("all");
        expect(ids("2026-11-24")).toContain("all");
        expect(ids(null)).not.toContain("all");
    });

    it("si ya está elegido, no desaparece", () => {
        expect(ids("2026-12-21", "all")).toContain("all");
    });
});

describe("openDayNote", () => {
    it("solo avisa si el periodo llega a un ayer sin cerrar", () => {
        expect(openDayNote(evolution({ closed: false }), YESTERDAY)).toBe(ORG_EVOLUTION_OPEN);
        expect(openDayNote(evolution({ closed: true, live: true }), YESTERDAY)).toBeNull();
        expect(openDayNote(evolution({ closed: false, end: "2026-12-10" }), YESTERDAY)).toBeNull();
    });
});

describe("weekLabel", () => {
    it("marca la semana que no ha acabado, y ninguna otra", () => {
        expect(weekLabel({ start: "2026-12-21", end: "2026-12-21" }, YESTERDAY)).toBe("21 dic (semana en curso)");
        expect(weekLabel({ start: "2026-12-14", end: "2026-12-20" }, YESTERDAY)).toBe("14 dic – 20 dic");
        expect(weekLabel({ start: "2026-12-14", end: "2026-12-20" }, "2026-12-20")).toBe("14 dic – 20 dic");
        expect(weekLabel({ start: "2026-12-07", end: "2026-12-10" }, YESTERDAY)).toBe("7 dic – 10 dic");
    });
});

describe("series", () => {
    it("no dibuja un tramo suelto y dice por qué", () => {
        const one = [point("2026-12-07", "2026-12-13", 0.5), point("2026-12-14", "2026-12-20", null)];
        expect(seriesCanDraw(one, ORG_WEEKS_MIN_POINTS)).toBe(false);
        expect(seriesEmptyCopy(one, ORG_WEEKS_MIN_POINTS)).toBe("Hace falta más historia para ver la evolución.");
        expect(seriesEmptyCopy([one[1]], ORG_CLIENTS_MIN_POINTS)).toBe("Sin datos en este periodo.");
        expect(seriesCanDraw([one[0], one[0]], ORG_WEEKS_MIN_POINTS)).toBe(true);
    });

    it("pone las fechas que caben en el ancho del gráfico, sin pisarse", () => {
        expect(axisLabelCount(295)).toBe(4);
        expect(axisLabelCount(120)).toBe(2);
        expect(axisLabelCount(900)).toBe(8);
        expect(axisLabelCount(0)).toBe(2);
    });

    it("reparte las fechas del eje y lee ayer en Madrid", () => {
        const ticks = evenAxisLabels(Array.from({ length: 28 }, (_, index) => String(index)));
        expect(ticks[0]).toBe("0");
        expect(ticks[ticks.length - 1]).toBe("27");
        const gaps = ticks.slice(1).map((label, index) => Number(label) - Number(ticks[index]));
        expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(1);
        expect(madridYesterdayIso(new Date("2026-12-14T22:30:00Z"))).toBe("2026-12-13");
        expect(madridYesterdayIso(new Date("2026-12-14T23:30:00Z"))).toBe("2026-12-14");
    });
});
