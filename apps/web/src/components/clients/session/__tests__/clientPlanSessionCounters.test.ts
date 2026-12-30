/**
 * clientPlanSessionCounters.test.ts — Las casillas del plan suman siempre el total.
 */

import { describe, expect, it } from "vitest";
import { countPlanSessions } from "../clientPlanSessionCounters";

describe("countPlanSessions", () => {
    it("cada sesión cae en una sola casilla y el total cierra", () => {
        const { total, ...byStatus } = countPlanSessions([
            { status: "completed" },
            { status: "completed", has_started: true },
            { status: "skipped" },
            { status: "modified" },
            { status: "planned" },
            { status: "planned", has_started: true },
            { status: "cancelled" },
            { status: "archived" },
        ]);
        expect(byStatus).toEqual({
            planned: 1,
            started: 1,
            completed: 2,
            skipped: 1,
            modified: 1,
            cancelled: 1,
            archived: 1,
        });
        expect(Object.values(byStatus).reduce((sum, value) => sum + value, 0)).toBe(total);
    });

    it("una sesión con registros no cuenta como planificada", () => {
        const counters = countPlanSessions([{ status: "planned", has_started: true }]);
        expect(counters.planned).toBe(0);
        expect(counters.started).toBe(1);
    });
});
