/**
 * upcomingAppointment.spec.ts — La próxima cita mira la hora que se le pasa, no el día.
 * @author Frontend Team
 * @since 10.2.4
 */

import { describe, expect, it } from "vitest";
import type { ScheduledSession } from "../../types/scheduling";
import { findUpcomingAppointment } from "./upcomingAppointment";

function appointment(overrides: Partial<ScheduledSession>): ScheduledSession {
    return {
        id: 1,
        trainer_id: 1,
        client_id: 1,
        client_name: "Diana",
        scheduled_date: "2026-12-26",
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

describe("findUpcomingAppointment", () => {
    const morning = new Date(2026, 11, 26, 9, 0, 0);
    const evening = new Date(2026, 11, 26, 19, 0, 0);

    it("elige la cita de hoy si su hora aún no ha llegado", () => {
        const next = findUpcomingAppointment(
            [appointment({ start_time: "10:00:00" })],
            morning,
        );
        expect(next?.start_time).toBe("10:00:00");
    });

    it("salta la cita de hoy cuya hora ya pasó", () => {
        expect(
            findUpcomingAppointment([appointment({ start_time: "10:00:00" })], evening),
        ).toBeNull();
    });

    it("ignora canceladas y hechas", () => {
        expect(
            findUpcomingAppointment(
                [
                    appointment({ id: 1, status: "cancelled", start_time: "10:00:00" }),
                    appointment({ id: 2, status: "completed", start_time: "11:00:00" }),
                ],
                morning,
            ),
        ).toBeNull();
    });

    it("entre dos citas vivas se queda con la más cercana", () => {
        const next = findUpcomingAppointment(
            [
                appointment({ id: 2, start_time: "18:00:00" }),
                appointment({ id: 1, start_time: "10:00:00" }),
            ],
            morning,
        );
        expect(next?.id).toBe(1);
    });
});
