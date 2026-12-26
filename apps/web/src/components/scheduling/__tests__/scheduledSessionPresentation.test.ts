/**
 * scheduledSessionPresentation.test.ts — Hora de cita en HH:mm.
 */

import { describe, expect, it } from "vitest";
import {
    scheduledSessionHour,
    scheduledSessionTimeRange,
} from "../scheduledSessionPresentation";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";

describe("scheduledSessionPresentation", () => {
    it("scheduledSessionTimeRange recorta segundos", () => {
        expect(scheduledSessionTimeRange("18:00:00", "19:00:00")).toBe("18:00–19:00");
    });

    it("scheduledSessionHour deja HH:mm", () => {
        const session = { start_time: "09:30:00" } as ScheduledSession;
        expect(scheduledSessionHour(session)).toBe("09:30");
    });
});
