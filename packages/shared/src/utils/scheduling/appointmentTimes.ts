/**
 * appointmentTimes.ts — Inicio, fin y duración de una cita, y qué horas libres hay ese día.
 * Contexto: lo usan Nueva y Editar cita. El servidor aplica la misma regla de horas.
 * Notas de mantenimiento: la duración no se guarda aparte; siempre es la distancia entre
 * inicio y fin. Una cita empieza y acaba el mismo día.
 * @author Frontend Team
 * @since 9.2.0
 */

import {
    SESSION_LOCATION,
    type AppointmentDraft,
    type AvailableSlot,
    type FormFieldErrors,
    type TrainerAvailabilityOut,
} from "../../types/scheduling";
import { madridCivilInstants, madridTrainerTimeError } from "../athlete/athleteCalendarUtils";

export const APPOINTMENT_END_BEFORE_START = "La hora de fin tiene que ser posterior a la de inicio.";

/** Lo que dura una cita mientras no se diga otra cosa. Igual que en el servidor. */
export const DEFAULT_APPOINTMENT_MINUTES = 60;

const DAY_MINUTES = 24 * 60;

function minutesOfDay(clock: string): number | null {
    const match = /^(\d{2}):(\d{2})/.exec(clock);
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

/** Minutos entre las dos horas; 0 si falta una o el fin no va después. */
export function appointmentMinutes(startTime: string, endTime: string): number {
    const start = minutesOfDay(startTime);
    const end = minutesOfDay(endTime);
    return start == null || end == null ? 0 : Math.max(0, end - start);
}

/** Hora de fin de una cita que dura eso; `null` si no cabe en el día. */
export function appointmentEnd(startTime: string, minutes: number): string | null {
    const start = minutesOfDay(startTime);
    if (start == null || !Number.isFinite(minutes) || minutes < 0) return null;
    const end = start + Math.round(minutes);
    if (end >= DAY_MINUTES) return null;
    return `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`;
}

/** Si ya es la hora de la cita en España. Sin día o sin hora, no. */
export function appointmentHasStarted(date: string, startTime: string, now: Date): boolean {
    const [starts] = madridCivilInstants(date, startTime);
    return starts != null && starts.getTime() <= now.getTime();
}

/** Qué falta para guardar la cita, por campo. Vacío si se puede guardar. */
export function appointmentDraftErrors(draft: AppointmentDraft): FormFieldErrors {
    const errors: FormFieldErrors = {};
    if (!draft.date) errors.date = "Elige un día.";
    if (draft.minutes < 1) errors.minutes = "Escribe cuántos minutos dura.";
    if (!draft.startTime) errors.startTime = "Elige una hora.";
    const linkIssue = draft.location === SESSION_LOCATION.ONLINE ? appointmentLinkError(draft.meetingLink) : null;
    if (linkIssue) errors.meetingLink = linkIssue;
    if (errors.date || errors.minutes || errors.startTime) return errors;

    const endTime = appointmentEnd(draft.startTime, draft.minutes);
    const timeIssue =
        endTime == null
            ? "La cita tiene que terminar el mismo día."
            : madridTrainerTimeError(draft.date, draft.startTime) ?? madridTrainerTimeError(draft.date, endTime);
    if (timeIssue) errors.startTime = timeIssue;
    return errors;
}

/** Error del enlace de una cita online. Vacío vale: se puede mandar después. */
export function appointmentLinkError(link: string | null | undefined): string | null {
    if (!link || /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(link)) return null;
    return "Escribe el enlace completo, empezando por https://";
}

export interface FreeHoursRead {
    /** `YYYY-MM-DD`. */
    date: string;
    /** Hoy en España, `YYYY-MM-DD`. */
    today: string;
    /** Lo que dura la cita que se quiere poner. */
    minutes: number;
    /** `null`: no se pudo leer. */
    slots: readonly AvailableSlot[] | null;
    /** `null`: no se pudo leer. */
    availability: readonly TrainerAvailabilityOut[] | null;
}

/** Por qué no hay horas que ofrecer. `null` si las hay. Un fallo nunca se cuenta como un día lleno. */
export function freeHoursNotice({ date, today, minutes, slots, availability }: FreeHoursRead): string | null {
    if (slots && slots.length > 0) return null;
    if (!slots || !availability) return "No se han podido leer tus horas libres. Puedes poner la hora a mano.";

    const active = availability.filter((row) => row.is_active);
    if (active.length === 0) {
        return "Aún no has indicado a qué horas trabajas. Hazlo en la agenda y aquí verás tus horas libres.";
    }
    if (date < today) return "Ese día ya ha pasado. Puedes poner la hora a mano.";
    const [year, month, day] = date.split("-").map(Number);
    const weekday = (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
    const works = active.some((row) =>
        row.is_recurring ? row.day_of_week === weekday : row.specific_date === date,
    );
    if (!works) return "Ese día no trabajas, según tu disponibilidad. Puedes poner la hora a mano.";
    const when = date === today ? "Hoy" : "Ese día";
    return `${when} ya no te quedan huecos de ${minutes} minutos. Puedes poner la hora a mano.`;
}

/** Desde esta hora es «por la tarde». */
const AFTERNOON_STARTS = "14:00";

export function splitFreeHours(slots: readonly AvailableSlot[]): { morning: AvailableSlot[]; afternoon: AvailableSlot[] } {
    return {
        morning: slots.filter((slot) => slot.start_time < AFTERNOON_STARTS),
        afternoon: slots.filter((slot) => slot.start_time >= AFTERNOON_STARTS),
    };
}
