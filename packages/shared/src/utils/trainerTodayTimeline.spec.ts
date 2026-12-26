/**
 * trainerTodayTimeline.spec.ts — El día se coloca según la hora: hecho, pendiente, en curso y siguiente.
 */

import { describe, expect, it } from "vitest";
import { mergeTrainerTodayItems } from "./trainerTodayItems";
import {
    buildTrainerTodayTimeline,
    formatMinutesUntil,
    minutesOfDay,
} from "./trainerTodayTimeline";
import type { SessionOut } from "../types/sessions";
import type { ScheduledSession } from "../types/scheduling";

const NOW = 11 * 60 + 20;

function session(partial: Partial<SessionOut> & Pick<SessionOut, "id">): SessionOut {
    return {
        session_name: "Fuerza",
        client_id: 1,
        client_name: "Diana Flores Soto",
        client_initials: "DF",
        session_date: "2026-12-26",
        session_time: null,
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
    id: number,
    start: string,
    end: string,
    status: ScheduledSession["status"] = "scheduled",
): ScheduledSession {
    return {
        id,
        trainer_id: 1,
        client_id: 2,
        client_name: "Bruno Mendoza López",
        scheduled_date: "2026-12-26",
        start_time: start,
        end_time: end,
        duration_minutes: 60,
        session_type: "training",
        status,
        notes: null,
        location: null,
        meeting_link: null,
        reminder_sent: false,
        created_at: "2026-12-24T08:00:00Z",
        updated_at: "2026-12-24T08:00:00Z",
        is_active: true,
    };
}

describe("buildTrainerTodayTimeline", () => {
    it("separa lo hecho, lo pasado sin cerrar, lo que está en curso y la siguiente", () => {
        const timeline = buildTrainerTodayTimeline(
            mergeTrainerTodayItems(
                [session({ id: 1 }), session({ id: 2, status: "completed" })],
                [
                    appointment(10, "09:00:00", "10:00:00"),
                    appointment(11, "11:00:00", "12:00:00"),
                    appointment(12, "12:00:00", "13:00:00"),
                    appointment(13, "18:00:00", "19:00:00"),
                    appointment(14, "08:00:00", "09:00:00", "completed"),
                ],
            ),
            NOW,
        );

        expect(timeline.done).toHaveLength(2);
        expect(timeline.overdue.map((entry) => entry.item.sortKey)).toEqual(["09:00"]);
        expect(timeline.upcoming.map((entry) => [entry.item.sortKey, entry.phase])).toEqual([
            ["11:00", "current"],
            ["12:00", "next"],
            ["18:00", "later"],
        ]);
        expect(timeline.upcoming[1]?.minutesUntil).toBe(40);
        expect(timeline.untimed.map((entry) => entry.phase)).toEqual(["untimed"]);
    });

    it("al acabar, la cita deja de estar en curso y queda sin cerrar", () => {
        const items = mergeTrainerTodayItems([], [appointment(1, "10:20", "11:20")]);

        expect(buildTrainerTodayTimeline(items, NOW - 1).upcoming[0]?.phase).toBe("current");
        expect(buildTrainerTodayTimeline(items, NOW).overdue).toHaveLength(1);
    });

    it("una cita que cruza la medianoche sigue en curso", () => {
        const items = mergeTrainerTodayItems([], [appointment(1, "23:30", "00:30")]);

        expect(buildTrainerTodayTimeline(items, 23 * 60 + 50).upcoming[0]?.phase).toBe("current");
    });

    it("una sesión con hora y sin duración no se da por en curso", () => {
        const items = mergeTrainerTodayItems(
            [session({ id: 1, session_time: "11:00", planned_duration: null })],
            [],
        );

        expect(buildTrainerTodayTimeline(items, NOW).overdue).toHaveLength(1);
    });
});

describe("minutesOfDay y formatMinutesUntil", () => {
    it("lee HH:mm y HH:mm:ss, y rechaza lo que no es una hora", () => {
        expect(minutesOfDay("09:05")).toBe(545);
        expect(minutesOfDay("09:05:00")).toBe(545);
        expect(minutesOfDay(null)).toBeNull();
        expect(minutesOfDay("99:99")).toBeNull();
    });

    it("dice cuánto falta con horas y minutos", () => {
        expect(formatMinutesUntil(0)).toBe("Ahora");
        expect(formatMinutesUntil(40)).toBe("En 40 min");
        expect(formatMinutesUntil(120)).toBe("En 2 h");
        expect(formatMinutesUntil(130)).toBe("En 2 h 10 min");
    });
});
