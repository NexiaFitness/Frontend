/**
 * appointmentTimes.ts — Inicio, fin y duración de una cita, y qué horas libres hay ese día.
 * Contexto: lo usan Nueva y Editar cita. El servidor aplica la misma regla de horas.
 * Notas de mantenimiento: la duración no se guarda aparte; siempre es la distancia entre
 * inicio y fin. Una cita empieza y acaba el mismo día.
 * @author Frontend Team
 * @since 9.2.0
 */

import type { AvailableSlot, FormFieldErrors, TrainerAvailabilityOut } from "../../types/scheduling";
import { madridTrainerTimeError } from "../athlete/athleteCalendarUtils";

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

/** Errores de fecha y horas, con el nombre del campo. Vacío si se puede guardar. */
export function appointmentTimeErrors(date: string, startTime: string, endTime: string): FormFieldErrors {
    const errors: FormFieldErrors = {};
    if (!date) errors.scheduledDate = "Se requiere una fecha";
    if (!startTime) errors.startTime = "Se requiere hora de inicio";
    if (!endTime) errors.endTime = "Se requiere hora de fin";
    if (Object.keys(errors).length > 0) return errors;

    const startIssue = madridTrainerTimeError(date, startTime);
    const endIssue = madridTrainerTimeError(date, endTime);
    if (startIssue) errors.startTime = startIssue;
    if (endIssue) errors.endTime = endIssue;
    if (!endIssue && appointmentMinutes(startTime, endTime) === 0) errors.endTime = APPOINTMENT_END_BEFORE_START;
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
    /** Lo que dura la cita que se quiere poner. */
    minutes: number;
    /** `null`: no se pudo leer. */
    slots: readonly AvailableSlot[] | null;
    /** `null`: no se pudo leer. */
    availability: readonly TrainerAvailabilityOut[] | null;
}

/** Por qué no hay horas que ofrecer. `null` si las hay. Un fallo nunca se cuenta como un día lleno. */
export function freeHoursNotice({ date, minutes, slots, availability }: FreeHoursRead): string | null {
    if (slots && slots.length > 0) return null;
    if (!slots || !availability) return "No se han podido leer tus horas libres. Puedes poner la hora a mano.";

    const active = availability.filter((row) => row.is_active);
    if (active.length === 0) {
        return "Aún no has indicado a qué horas trabajas. Hazlo en la agenda y aquí verás tus horas libres.";
    }
    const [year, month, day] = date.split("-").map(Number);
    const weekday = (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
    const works = active.some((row) =>
        row.is_recurring ? row.day_of_week === weekday : row.specific_date === date,
    );
    return works
        ? `Ese día ya no te quedan huecos de ${minutes} minutos. Puedes poner la hora a mano.`
        : "Ese día no trabajas, según tu disponibilidad. Puedes poner la hora a mano.";
}
