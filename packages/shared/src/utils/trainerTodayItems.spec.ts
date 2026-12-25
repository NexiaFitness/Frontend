/**
 * trainerTodayItems.spec.ts — El día junta sesiones y citas, por hora.
 */

import { describe, expect, it } from "vitest";
import { mergeTrainerTodayItems } from "./trainerTodayItems";
import type { SessionOut } from "../types/sessions";
import type { ScheduledSession } from "../types/scheduling";

function session(partial: Partial<SessionOut> & Pick<SessionOut, "id">): SessionOut {
    return {
        session_name: "Fuerza",
        client_id: 1,
        client_name: "Diana Flores Soto",
        client_initials: "DF",
        session_date: "2026-12-25",
        session_time: "10:00",
        session_type: "strength",
        status: "planned",
        planned_duration: 60,
        exercises_count: 4,
        session_kind: "training",
        created_at: "2026-12-25T08:00:00Z",
        updated_at: "2026-12-25T08:00:00Z",
        is_active: true,
        ...partial,
    };
}

function appointment(
    partial: Partial<ScheduledSession> & Pick<ScheduledSession, "id">,
): ScheduledSession {
    return {
        trainer_id: 1,
        client_id: 2,
        client_name: "Nuria Feed",
        scheduled_date: "2026-12-25",
        start_time: "09:00",
        end_time: "10:00",
        duration_minutes: 60,
        session_type: "consultation",
        status: "scheduled",
        notes: null,
        location: null,
        meeting_link: null,
        reminder_sent: false,
        created_at: "2026-12-24T08:00:00Z",
        updated_at: "2026-12-24T08:00:00Z",
        is_active: true,
        ...partial,
    };
}

describe("mergeTrainerTodayItems", () => {
    it("ordena citas y sesiones por hora y deja fuera las canceladas", () => {
        const items = mergeTrainerTodayItems(
            [
                session({ id: 1, session_time: "10:00" }),
                session({ id: 2, session_time: "08:00", status: "cancelled" }),
            ],
            [
                appointment({ id: 9, start_time: "09:00" }),
                appointment({ id: 10, start_time: "07:00", status: "cancelled" }),
            ],
        );

        expect(items.map((item) => `${item.kind}:${item.sortKey}`)).toEqual([
            "appointment:09:00",
            "training:10:00",
        ]);
    });

    it("si coinciden hora y cliente, salen las dos filas", () => {
        const items = mergeTrainerTodayItems(
            [session({ id: 1, client_id: 2, session_time: "09:00" })],
            [appointment({ id: 9, client_id: 2, start_time: "09:00" })],
        );

        expect(items).toHaveLength(2);
        expect(items[0]?.kind).toBe("appointment");
        expect(items[1]?.kind).toBe("training");
    });
});
