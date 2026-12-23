/**
 * appointmentHandover.spec.ts — Lectura, grupos y decisiones de las citas que pasan.
 * @author Frontend Team
 * @since 9.2.0
 */

import { describe, expect, it } from "vitest";
import {
    appointmentDay,
    appointmentHour,
    appointmentHours,
    dropDecision,
    futureAppointmentsBody,
    groupAppointments,
    parseFutureAppointments,
    putDecision,
    type AppointmentDecision,
} from "../appointmentHandover";

const row = {
    kind: "session",
    id: 7,
    client_id: 1,
    client_name: "Lia Costa",
    starts_at: "2026-12-29T10:00:00+01:00",
    ends_at: "2026-12-29T11:00:00+01:00",
    has_time: true,
    place: "Sala 2",
    session_type: "training",
    title: null,
    action: null,
    before: null,
    before_ends: null,
    clash: null,
};
const clash = {
    starts_at: "2026-12-29T10:30:00+01:00",
    ends_at: "2026-12-29T11:30:00+01:00",
    moves_too: false,
};

describe("parseFutureAppointments", () => {
    it("lee la cita y con qué coincide", () => {
        const [read] = parseFutureAppointments([{ ...row, clash }]);
        expect(read).toEqual({ ...row, clash });
    });

    it("un lugar en blanco es que no hay lugar", () => {
        expect(parseFutureAppointments([{ ...row, place: "  " }])[0].place).toBeNull();
    });

    it.each([null, [{ ...row, kind: "class" }], [{ ...row, starts_at: "mañana" }], [{ ...row, clash: {} }]])(
        "no acepta una respuesta incompleta",
        (data) => {
            expect(() => parseFutureAppointments(data)).toThrow("Respuesta de citas incompleta");
        },
    );
});

describe("groupAppointments", () => {
    it("separa las que coinciden, las que cambian y las que pasan", () => {
        const rows = parseFutureAppointments([
            { ...row, id: 1, clash, action: "move" },
            { ...row, id: 2, action: "cancel" },
            { ...row, id: 3 },
        ]);
        const groups = groupAppointments(rows);
        expect(groups.clashing.map((item) => item.id)).toEqual([1]);
        expect(groups.changed.map((item) => item.id)).toEqual([2]);
        expect(groups.passing.map((item) => item.id)).toEqual([3]);
    });
});

describe("decisiones", () => {
    const cancel: AppointmentDecision = { kind: "session", id: 7, action: "cancel" };
    const move: AppointmentDecision = { kind: "session", id: 7, action: "move", day: "2026-12-30", start: "12:00" };

    it("hay una por cita y la última manda", () => {
        expect(putDecision([cancel], move)).toEqual([move]);
        expect(putDecision([cancel], { ...cancel, kind: "event" })).toHaveLength(2);
        expect(dropDecision([move], cancel)).toEqual([]);
    });

    it("solo viaja lo que se ha elegido", () => {
        expect(futureAppointmentsBody({ orgId: 1, clientIds: [3], trainerId: null, appointments: [] })).toEqual({
            client_ids: [3],
        });
        expect(
            futureAppointmentsBody({ orgId: 1, clientIds: [3], gymId: 5, trainerId: 9, appointments: [move] }),
        ).toEqual({ client_ids: [3], gym_id: 5, trainer_id: 9, appointments: [move] });
    });
});

describe("horas", () => {
    it("lee el día y la hora de Madrid sin pasar por la zona del equipo", () => {
        expect(appointmentDay(row.starts_at)).toBe("2026-12-29");
        expect(appointmentHour(row.starts_at)).toBe("10:00");
    });

    it("ofrece cada cuarto y conserva la hora actual", () => {
        const hours = appointmentHours("10:10");
        expect(hours).toHaveLength(97);
        expect(hours.slice(40, 43)).toEqual(["10:00", "10:10", "10:15"]);
        expect(appointmentHours("10:00")).toHaveLength(96);
    });
});
