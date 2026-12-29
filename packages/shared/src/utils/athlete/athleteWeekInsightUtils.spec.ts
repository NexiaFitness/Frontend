/**
 * athleteWeekInsightUtils.spec.ts — Estado del día en la tira semanal del atleta.
 * Contexto: un día no está hecho si queda una sesión pendiente o un cierre parcial.
 */

import { describe, expect, it } from "vitest";
import type { TrainingSession } from "../../types/trainingSessions";
import { countWeekStripStats, dotStateForDay } from "./athleteWeekInsightUtils";
import type { WeekDayStripItem } from "./athleteSessionUtils";

function session(
    status: TrainingSession["status"],
    completion_percentage: number | null = null
): TrainingSession {
    return {
        id: 1,
        session_name: "QA",
        status,
        completion_percentage,
    } as TrainingSession;
}

describe("dotStateForDay", () => {
    it("marca hecho solo si todas las sesiones activas están completas de verdad", () => {
        expect(dotStateForDay([session("completed", 100)])).toBe("done");
    });

    it("deja pendiente el día si queda una sesión por hacer", () => {
        expect(
            dotStateForDay([session("completed", 100), session("planned")])
        ).toBe("pending");
    });

    it("no marca hecho un cierre parcial", () => {
        expect(dotStateForDay([session("completed", 0)])).toBe("pending");
    });
});

describe("countWeekStripStats", () => {
    it("no cuenta un cierre parcial como sesión hecha", () => {
        const days: WeekDayStripItem[] = [
            {
                dateKey: "2026-12-29",
                label: "Mar",
                dayNumber: 29,
                isToday: true,
                sessions: [session("completed", 0), session("completed", 100)],
            },
        ];
        expect(countWeekStripStats(days)).toEqual({ done: 1, planned: 2 });
    });
});
