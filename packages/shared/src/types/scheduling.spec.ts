/**
 * scheduling.spec.ts — Lo que se lee de una cita nunca es su código interno.
 * @author Frontend Team
 * @since 9.2.0
 */

import { describe, expect, it } from "vitest";
import {
    appointmentClientLabel,
    appointmentsOfMonth,
    conflictCheckState,
    scheduledSessionTypeLabel,
    sessionLocationLabel,
    type ScheduledSession,
} from "./scheduling";

describe("textos de una cita", () => {
    it("traduce el tipo, y uno desconocido es una cita", () => {
        expect(scheduledSessionTypeLabel("assessment")).toBe("Evaluación");
        expect(scheduledSessionTypeLabel("personal_training")).toBe("Cita");
    });

    it("traduce el lugar y respeta lo escrito a mano", () => {
        expect(sessionLocationLabel("gym")).toBe("Gimnasio");
        expect(sessionLocationLabel("client_home")).toBe("Casa del cliente");
        expect(sessionLocationLabel("Sala 2")).toBe("Sala 2");
    });

    it("una hora que no se pudo comprobar no se da por libre", () => {
        expect(conflictCheckState(null).hasConflict).toBe(true);
        expect(conflictCheckState(0)).toEqual({ hasConflict: false, message: "Tienes esa hora libre." });
        expect(conflictCheckState(1).message).toBe("Ya tienes otra cita a esa hora.");
        expect(conflictCheckState(2).message).toBe("Ya tienes 2 citas a esa hora.");
    });
});

const at = (id: number, scheduled_date: string, start_time: string) =>
    ({ id, scheduled_date, start_time }) as ScheduledSession;

describe("citas de la agenda", () => {
    it("sin permiso para ver al cliente no hay nombre", () => {
        expect(appointmentClientLabel({ client_name: "Lia Costa" })).toBe("Lia Costa");
        expect(appointmentClientLabel({ client_name: null })).toBe("Cliente anterior");
    });

    it("un mes incluye su primer y su último día, por día y hora", () => {
        const rows = [
            at(1, "2026-12-31", "09:00:00"),
            at(2, "2027-01-01", "09:00:00"),
            at(3, "2026-12-01", "18:00:00"),
            at(4, "2026-12-01", "08:00:00"),
            at(5, "2026-11-30", "08:00:00"),
        ];
        expect(appointmentsOfMonth(rows, "2026-12").map((row) => row.id)).toEqual([4, 3, 1]);
    });
});
