/**
 * localDays.spec.ts — Un día local no puede acabar siendo el anterior.
 * Contexto: a medianoche en España la hora universal todavía va por el día de antes. Los tests
 * corren en Europe/Madrid (vitest.config.ts): en hora universal ninguno de estos fallaría.
 * @author Frontend Team
 * @since 9.2.0
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PlanPeriodBlock } from "../types/planningCargas";
import type { CycleAlignmentPoint } from "../types/trainingAnalytics";
import { findActivePlanPeriodBlock } from "../training/activePeriodBlock";
import { classifyOverlapConflictPhase } from "../training/trainingPlanEditor";
import { aggregateDataByMonth, aggregateDataByWeek, aggregateDataByYear } from "./charts/chartAggregators";
import { localMonthRange } from "./localMonthRange";
import { aggregateExecutedLoadByPeriod } from "./trainer/aggregateExecutedLoadTrend";

const NO_POINTS: CycleAlignmentPoint[] = [];

it("los tests corren en hora de España", () => {
    expect(new Date(2026, 11, 28).toISOString()).toBe("2026-12-27T23:00:00.000Z");
});

describe("localMonthRange", () => {
    it.each([
        [new Date(2026, 11, 23), "2026-12-01", "2026-12-31"],
        [new Date(2026, 6, 31), "2026-07-01", "2026-07-31"],
        [new Date(2028, 1, 10), "2028-02-01", "2028-02-29"],
    ])("va del primer al último día", (day, start_date, end_date) => {
        expect(localMonthRange(day)).toEqual({ start_date, end_date });
    });
});

describe("periodos de las gráficas", () => {
    it("el mes empieza el día 1", () => {
        expect(aggregateDataByMonth(NO_POINTS, "2026-12-23")[0].date).toBe("2026-12-01");
    });

    it("cada mes del año empieza su día 1", () => {
        const days = aggregateDataByYear(NO_POINTS, "2026-12-23").map((point) => point.date);
        expect(days[0]).toBe("2026-01-01");
        expect(days[6]).toBe("2026-07-01");
        expect(days[11]).toBe("2026-12-01");
    });

    it("la semana de carga se guarda por su lunes", () => {
        const [week] = aggregateExecutedLoadByPeriod(
            [{ training_session_id: 1, session_date: "2026-06-23", tonnage_kg: 800, executions_count: 4 }],
            "weekly",
        );
        expect(week.sortKey).toBe("2026-06-22");
        expect(week.label).toBe("22–28 Jun");
    });
});

describe("recién pasada la medianoche", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 11, 28, 0, 30));
    });
    afterEach(() => vi.useRealTimers());

    it("la semana actual empieza hoy, lunes", () => {
        expect(aggregateDataByWeek(NO_POINTS)[0].date).toBe("2026-12-28");
    });

    it("el bloque que empieza hoy ya es el activo", () => {
        const block = { id: 1, start_date: "2026-12-28", end_date: "2027-01-10", is_active: true };
        expect(findActivePlanPeriodBlock([block as PlanPeriodBlock], new Date())?.id).toBe(1);
    });

    it("un plan que empieza hoy no es futuro", () => {
        expect(classifyOverlapConflictPhase("2026-12-28", "2027-01-10")).toBe("current");
    });
});
