/**
 * clientPlanSessionCounters.test.ts — El total del plan incluye saltadas y modificadas.
 */

import { describe, expect, it } from "vitest";
import { countPlanSessions } from "../clientPlanSessionCounters";

describe("countPlanSessions", () => {
    it("cuenta skipped y modified para que el total cierre", () => {
        const counters = countPlanSessions([
            { status: "completed" },
            { status: "completed" },
            { status: "skipped" },
            { status: "modified" },
            { status: "planned" },
            { status: "cancelled" },
        ]);
        expect(counters.total).toBe(6);
        expect(counters.completed).toBe(2);
        expect(counters.skipped).toBe(1);
        expect(counters.modified).toBe(1);
        expect(counters.planned).toBe(1);
        expect(counters.cancelled).toBe(1);
        expect(
            counters.planned +
                counters.completed +
                counters.cancelled +
                counters.skipped +
                counters.modified,
        ).toBe(counters.total);
    });
});
