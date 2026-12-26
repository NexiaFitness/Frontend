/**
 * clientOverviewUpcoming.test.ts — Próxima sesión o cita, la que llega antes.
 */

import { describe, expect, it } from "vitest";
import {
    findNextClientEvent,
    findUpcomingAppointment,
    formatNextClientEventValue,
} from "../clientOverviewUpcoming";
import { createMockTrainingSession } from "@/test-utils/fixtures/clients";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";

function localIso(daysFromToday: number): string {
    const date = new Date();
    date.setDate(date.getDate() + daysFromToday);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

function appointment(overrides: Partial<ScheduledSession>): ScheduledSession {
    return {
        id: 1,
        trainer_id: 1,
        client_id: 1,
        client_name: "Diana",
        scheduled_date: localIso(1),
        start_time: "18:00:00",
        end_time: "19:00:00",
        duration_minutes: 60,
        session_type: "training",
        status: "scheduled",
        notes: null,
        location: null,
        meeting_link: null,
        reminder_sent: false,
        created_at: "2026-12-01T00:00:00",
        updated_at: "2026-12-01T00:00:00",
        is_active: true,
        ...overrides,
    };
}

describe("clientOverviewUpcoming", () => {
    it("elige la cita si llega antes que la sesión", () => {
        const next = findNextClientEvent(
            [
                createMockTrainingSession({
                    session_date: localIso(3),
                    status: "planned",
                }),
            ],
            [appointment({ scheduled_date: localIso(1), start_time: "10:00:00" })],
        );
        expect(next?.kind).toBe("appointment");
        expect(formatNextClientEventValue(next)).toContain("10:00");
    });

    it("ignora citas canceladas", () => {
        expect(
            findUpcomingAppointment([
                appointment({ status: "cancelled", scheduled_date: localIso(1) }),
            ]),
        ).toBeNull();
    });
});
