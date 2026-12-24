/**
 * appointmentTimes.spec.ts — El fin va después del inicio y la duración es lo que hay en medio.
 * @author Frontend Team
 * @since 9.2.0
 */

import { describe, expect, it } from "vitest";
import type { AppointmentDraft, AvailableSlot, TrainerAvailabilityOut } from "../../types/scheduling";
import {
    appointmentDraftErrors,
    appointmentEnd,
    appointmentHasStarted,
    appointmentLinkError,
    appointmentMinutes,
    freeHoursNotice,
    splitFreeHours,
} from "./appointmentTimes";

const works = (changes: Partial<TrainerAvailabilityOut>) =>
    ({ is_active: true, is_recurring: true, day_of_week: 0, specific_date: null, ...changes }) as TrainerAvailabilityOut;
const SLOT: AvailableSlot = { start_time: "09:00", end_time: "10:00", duration_minutes: 60 };
/** Lunes. */
const DATE = "2026-12-28";
const TODAY = "2026-12-23";
const DRAFT: AppointmentDraft = {
    date: DATE,
    startTime: "10:00",
    minutes: 60,
    sessionType: "training",
    location: null,
    meetingLink: null,
    notes: null,
};

describe("si una cita ya ha empezado", () => {
    it("cuenta la hora de España, sea cual sea la del dispositivo", () => {
        expect(appointmentHasStarted("2027-01-20", "12:00", new Date("2027-01-20T10:59:59Z"))).toBe(false);
        expect(appointmentHasStarted("2027-01-20", "12:00", new Date("2027-01-20T11:00:00Z"))).toBe(true);
        expect(appointmentHasStarted("2027-07-20", "00:00", new Date("2027-07-19T21:59:00Z"))).toBe(false);
        expect(appointmentHasStarted("2027-07-20", "00:00", new Date("2027-07-19T22:00:00Z"))).toBe(true);
    });

    it("sin día o sin hora no ha empezado", () => {
        expect(appointmentHasStarted("", "12:00", new Date())).toBe(false);
        expect(appointmentHasStarted("2020-01-20", "", new Date())).toBe(false);
    });
});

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

    it("una cita sin duración o que pasa de medianoche no se puede guardar", () => {
        expect(appointmentDraftErrors(DRAFT)).toEqual({});
        expect(appointmentDraftErrors({ ...DRAFT, minutes: 0 })).toEqual({ minutes: "Escribe cuántos minutos dura." });
        expect(appointmentDraftErrors({ ...DRAFT, startTime: "23:30" })).toEqual({
            startTime: "La cita tiene que terminar el mismo día.",
        });
    });

    it("dice qué falta y rechaza la hora que no existe en el cambio de marzo", () => {
        const empty = appointmentDraftErrors({ ...DRAFT, date: "", startTime: "", minutes: 0 });
        expect(Object.keys(empty).sort()).toEqual(["date", "minutes", "startTime"]);
        expect(appointmentDraftErrors({ ...DRAFT, date: "2027-03-28", startTime: "02:30" }).startTime).toBeTruthy();
        expect(appointmentDraftErrors({ ...DRAFT, date: "2027-03-28", startTime: "01:30" }).startTime).toBeTruthy();
    });

    it("el enlace a medias solo importa si la cita es online", () => {
        const half = { ...DRAFT, meetingLink: "meet.google.com/abc" };
        expect(appointmentDraftErrors({ ...half, location: "online" })).toHaveProperty("meetingLink");
        expect(appointmentDraftErrors({ ...half, location: "gym" })).toEqual({});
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
        expect(freeHoursNotice({ date: DATE, today: TODAY, minutes: 60, slots: [SLOT], availability: null })).toBeNull();
    });

    it("sin horario puesto no dice que el día esté lleno", () => {
        expect(freeHoursNotice({ date: DATE, today: TODAY, minutes: 60, slots: [], availability: [] })).toMatch(/^Aún no has indicado/);
        expect(freeHoursNotice({ date: DATE, today: TODAY, minutes: 60, slots: [], availability: [works({ is_active: false })] })).toMatch(
            /^Aún no has indicado/,
        );
    });

    it("separa el día que no trabaja del día lleno", () => {
        expect(freeHoursNotice({ date: DATE, today: TODAY, minutes: 60, slots: [], availability: [works({ day_of_week: 1 })] })).toMatch(
            /^Ese día no trabajas/,
        );
        expect(freeHoursNotice({ date: DATE, today: TODAY, minutes: 60, slots: [], availability: [works({})] })).toMatch(/^Ese día ya no te quedan/);
        const once = works({ is_recurring: false, day_of_week: 4, specific_date: DATE });
        expect(freeHoursNotice({ date: DATE, today: TODAY, minutes: 60, slots: [], availability: [once] })).toMatch(/^Ese día ya no te quedan/);
    });

    it("un día lleno dice para cuánto tiempo", () => {
        expect(freeHoursNotice({ date: DATE, today: TODAY, minutes: 90, slots: [], availability: [works({})] })).toBe(
            "Ese día ya no te quedan huecos de 90 minutos. Puedes poner la hora a mano.",
        );
    });

    it("hoy y un día pasado se dicen como tales", () => {
        const today = { date: DATE, today: DATE, minutes: 60, slots: [], availability: [works({})] };
        expect(freeHoursNotice(today)).toMatch(/^Hoy ya no te quedan huecos de 60 minutos/);
        expect(freeHoursNotice({ ...today, today: "2026-12-29" })).toMatch(/^Ese día ya ha pasado/);
    });

    it("las horas se reparten en mañana y tarde", () => {
        const at = (start_time: string) => ({ ...SLOT, start_time });
        const { morning, afternoon } = splitFreeHours([at("13:30"), at("14:00"), at("17:00")]);
        expect(morning.map((slot) => slot.start_time)).toEqual(["13:30"]);
        expect(afternoon.map((slot) => slot.start_time)).toEqual(["14:00", "17:00"]);
    });

    it("un fallo de lectura se dice", () => {
        expect(freeHoursNotice({ date: DATE, today: TODAY, minutes: 60, slots: null, availability: [works({})] })).toMatch(/^No se han podido leer/);
        expect(freeHoursNotice({ date: DATE, today: TODAY, minutes: 60, slots: [], availability: null })).toMatch(/^No se han podido leer/);
    });
});
