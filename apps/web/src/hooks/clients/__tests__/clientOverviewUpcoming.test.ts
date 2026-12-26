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

const NOW = new Date(2026, 11, 26, 9, 0, 0);

function appointment(overrides: Partial<ScheduledSession>): ScheduledSession {
    return {
        id: 1,
        trainer_id: 1,
        client_id: 1,
        client_name: "Diana",
        scheduled_date: "2026-12-27",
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
                    session_date: "2026-12-29",
                    status: "planned",
                }),
            ],
            [appointment({ scheduled_date: "2026-12-27", start_time: "10:00:00" })],
            NOW,
        );
        expect(next?.kind).toBe("appointment");
        expect(formatNextClientEventValue(next)).toContain("10:00");
    });

    it("ignora citas canceladas", () => {
        expect(
            findUpcomingAppointment(
                [appointment({ status: "cancelled", scheduled_date: "2026-12-27" })],
                NOW,
            ),
        ).toBeNull();
    });

    it("salta la cita de hoy cuya hora ya pasó", () => {
        expect(
            findUpcomingAppointment(
                [appointment({ scheduled_date: "2026-12-26", start_time: "08:00:00" })],
                NOW,
            ),
        ).toBeNull();
    });

    it("una sesión de hoy sin hora no adelanta a una cita que aún no ha llegado", () => {
        const next = findNextClientEvent(
            [
                createMockTrainingSession({
                    session_date: "2026-12-26",
                    session_time: null,
                    status: "planned",
                }),
            ],
            [appointment({ scheduled_date: "2026-12-26", start_time: "10:00:00" })],
            NOW,
        );
        expect(next?.kind).toBe("appointment");
    });
});
