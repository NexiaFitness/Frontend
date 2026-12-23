/**
 * appointmentTimes.spec.ts — El fin va después del inicio y la duración es lo que hay en medio.
 * @author Frontend Team
 * @since 9.2.0
 */

import { describe, expect, it } from "vitest";
import type { AvailableSlot, TrainerAvailabilityOut } from "../../types/scheduling";
import {
    APPOINTMENT_END_BEFORE_START,
    appointmentEnd,
    appointmentLinkError,
    appointmentMinutes,
    appointmentTimeErrors,
    freeHoursNotice,
} from "./appointmentTimes";

const works = (changes: Partial<TrainerAvailabilityOut>) =>
    ({ is_active: true, is_recurring: true, day_of_week: 0, specific_date: null, ...changes }) as TrainerAvailabilityOut;
const SLOT: AvailableSlot = { start_time: "09:00", end_time: "10:00", duration_minutes: 60 };
/** Lunes. */
const DATE = "2026-12-28";

describe("horas de una cita", () => {
    it("la duración sale de las dos horas", () => {
        expect(appointmentMinutes("09:00", "10:30")).toBe(90);
        expect(appointmentMinutes("10:00", "09:00")).toBe(0);
        expect(appointmentMinutes("", "09:00")).toBe(0);
    });

    it("el fin sale de la duración y no pasa de medianoche", () => {
        expect(appointmentEnd("09:15", 50)).toBe("10:05");
        expect(appointmentEnd("23:00", 59)).toBe("23:59");
        expect(appointmentEnd("23:00", 60)).toBeNull();
        expect(appointmentEnd("09:00", Number.NaN)).toBeNull();
    });

    it("un fin igual o anterior al inicio no se puede guardar", () => {
        expect(appointmentTimeErrors(DATE, "10:00", "09:00")).toEqual({ endTime: APPOINTMENT_END_BEFORE_START });
        expect(appointmentTimeErrors(DATE, "10:00", "10:00")).toEqual({ endTime: APPOINTMENT_END_BEFORE_START });
        expect(appointmentTimeErrors(DATE, "10:00", "10:15")).toEqual({});
    });

    it("dice qué falta y rechaza la hora que no existe en el cambio de marzo", () => {
        expect(Object.keys(appointmentTimeErrors("", "", ""))).toEqual(["scheduledDate", "startTime", "endTime"]);
        expect(appointmentTimeErrors("2027-03-28", "02:30", "03:30").startTime).toBeTruthy();
    });
});

describe("enlace de una cita online", () => {
    it("vale vacío o completo, y no a medias", () => {
        expect(appointmentLinkError(null)).toBeNull();
        expect(appointmentLinkError("https://meet.google.com/abc-defg")).toBeNull();
        expect(appointmentLinkError("meet.google.com/abc")).toMatch(/https/);
    });
});

describe("por qué no hay horas libres", () => {
    it("con horas no dice nada", () => {
        expect(freeHoursNotice({ date: DATE, minutes: 60, slots: [SLOT], availability: null })).toBeNull();
    });

    it("sin horario puesto no dice que el día esté lleno", () => {
        expect(freeHoursNotice({ date: DATE, minutes: 60, slots: [], availability: [] })).toMatch(/^Aún no has indicado/);
        expect(freeHoursNotice({ date: DATE, minutes: 60, slots: [], availability: [works({ is_active: false })] })).toMatch(
            /^Aún no has indicado/,
        );
    });

    it("separa el día que no trabaja del día lleno", () => {
        expect(freeHoursNotice({ date: DATE, minutes: 60, slots: [], availability: [works({ day_of_week: 1 })] })).toMatch(
            /^Ese día no trabajas/,
        );
        expect(freeHoursNotice({ date: DATE, minutes: 60, slots: [], availability: [works({})] })).toMatch(/^Ese día ya no te quedan/);
        const once = works({ is_recurring: false, day_of_week: 4, specific_date: DATE });
        expect(freeHoursNotice({ date: DATE, minutes: 60, slots: [], availability: [once] })).toMatch(/^Ese día ya no te quedan/);
    });

    it("un día lleno dice para cuánto tiempo", () => {
        expect(freeHoursNotice({ date: DATE, minutes: 90, slots: [], availability: [works({})] })).toBe(
            "Ese día ya no te quedan huecos de 90 minutos. Puedes poner la hora a mano.",
        );
    });

    it("un fallo de lectura se dice", () => {
        expect(freeHoursNotice({ date: DATE, minutes: 60, slots: null, availability: [works({})] })).toMatch(/^No se han podido leer/);
        expect(freeHoursNotice({ date: DATE, minutes: 60, slots: [], availability: null })).toMatch(/^No se han podido leer/);
    });
});
