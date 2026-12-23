/**
 * appointmentHandoverCopy.ts — Textos de las citas que pasan de un entrenador a otro.
 * Contexto: el mismo bloque sale en seis modales; cada uno dice con qué verbo se guarda.
 * Notas de mantenimiento: con quién coincide no se dice nunca, solo la hora. Las horas son las de
 * Madrid que manda el servidor.
 * @author Frontend Team
 * @since 9.2.0
 */

import {
    appointmentDay,
    appointmentHour,
    scheduledSessionTypeLabel,
    sessionLocationLabel,
    type AppointmentClash,
    type FutureAppointment,
} from "@nexia/shared";

/** Va detrás de «para poder» y de «Se cancela al». */
export type HandoverPurpose =
    | "asignar"
    | "reasignar"
    | "cambiar de centro"
    | "volver a dar de alta"
    | "quitar"
    | "dejar de entrenar";

export const APPOINTMENTS_READING = "Comprobando sus citas";
export const APPOINTMENTS_FAILED = "No se pudieron leer las citas.";
export const APPOINTMENTS_RETRY = "Reintentar";
export const APPOINTMENT_CHANGE_HOUR = "Cambiar hora";
export const APPOINTMENT_CANCEL = "Cancelar cita";
export const APPOINTMENT_UNDO = "Deshacer";
export const APPOINTMENT_DAY = "Día";
export const APPOINTMENT_START = "Hora de inicio";
export const APPOINTMENT_BACK = "Volver";
export const APPOINTMENT_USE_HOUR = "Usar esta hora";

export const CLIENT_APPOINTMENTS_TITLE = "Citas";
export const CLIENT_APPOINTMENTS_EMPTY = "No tiene citas por delante.";
export const CLIENT_APPOINTMENT_KEEP = "Volver";
export const CLIENT_APPOINTMENT_CANCELLED = "Cita cancelada.";
export const CLIENT_APPOINTMENT_CANCEL_FAILED = "No se pudo cancelar la cita.";

const dayFormat = new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
});

function shortDay(moment: string): string {
    return dayFormat.format(new Date(`${appointmentDay(moment)}T12:00:00Z`)).replace(",", "");
}

function shortHour(moment: string): string {
    return appointmentHour(moment).replace(/^0/, "");
}

function capital(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function spanLabel(starts: string, ends: string): string {
    if (appointmentDay(starts) === appointmentDay(ends)) return `de ${shortHour(starts)} a ${shortHour(ends)}`;
    return `del ${shortDay(starts)} a las ${shortHour(starts)} al ${shortDay(ends)} a las ${shortHour(ends)}`;
}

function dayAndHours(starts: string, ends: string): string {
    return `${shortDay(starts)}, ${shortHour(starts)} a ${shortHour(ends)}`;
}

/** «Mar 29 dic, 10:00 a 11:00». */
export function whenLabel(item: FutureAppointment): string {
    return capital(item.has_time ? dayAndHours(item.starts_at, item.ends_at) : `${shortDay(item.starts_at)}, sin hora`);
}

/** «Lia Costa · Entrenamiento · Sala 2». El nombre solo hace falta si hay varios clientes. */
export function detailLabel(item: FutureAppointment, withName: boolean): string {
    const what = item.session_type == null ? (item.title ?? "Cita") : scheduledSessionTypeLabel(item.session_type);
    return [withName ? item.client_name : null, what, item.place == null ? null : sessionLocationLabel(item.place)].filter((part) => part != null).join(" · ");
}

/** Sin nombre es la agenda de quien lo está haciendo. */
export function clashLabel(clash: AppointmentClash, trainerName: string | null): string {
    const span = spanLabel(clash.starts_at, clash.ends_at);
    if (clash.moves_too) return `Coincide con otra de estas citas, ${span}`;
    return `${trainerName == null ? "Tienes" : `${trainerName} tiene`} otra cita ${span}`;
}

/** La hora que se acaba de probar tampoco vale. */
export function stillClashingLabel(clash: AppointmentClash, trainerName: string | null): string {
    return `A esa hora tampoco. ${clashLabel(clash, trainerName)}`;
}

export function changeLabel(item: FutureAppointment, purpose: HandoverPurpose): string | null {
    if (item.action === "cancel") return `Se cancela al ${purpose}`;
    if (item.before == null || item.before_ends == null) return null;
    return `Antes: ${dayAndHours(item.before, item.before_ends)}`;
}

export function clashingTitle(count: number, trainerName: string | null): string {
    return trainerName == null ? `No estás libre (${count})` : `${trainerName} no está libre (${count})`;
}

export function clashingNotice(count: number, purpose: HandoverPurpose): string {
    const which = count === 1 ? "Resuelve esta cita" : `Resuelve estas ${count} citas`;
    return `${which} para poder ${purpose}.`;
}

export function changedTitle(count: number): string {
    return `Citas que cambian (${count})`;
}

export function passingTitle(count: number, trainerName: string | null): string {
    return trainerName == null ? `Vuelven a tu agenda (${count})` : `Pasan a ${trainerName} (${count})`;
}

export function showAllLabel(count: number): string {
    return `Ver las ${count}`;
}

function citas(count: number): string {
    return count === 1 ? "1 cita" : `${count} citas`;
}

export function noTrainerTitle(clientName: string): string {
    return `${clientName} no tiene entrenador`;
}

export function noTrainerBody(count: number): string {
    if (count === 0) return "Nadie puede editar su plan hasta que le asignes uno.";
    return count === 1 ? "Su cita pasará a quien le asignes." : `Sus ${count} citas pasarán a quien le asignes.`;
}

/** Quien deja a sus clientes sin entrenador ve cuántas citas quedan en el aire. */
export function releasedTitle(count: number, clients: number): string {
    return `${clients === 1 ? "Tiene" : "Tienen"} ${citas(count)} por delante`;
}

export function releasedBody(count: number, clients: number): string {
    const verb = count === 1 ? "Se queda sin entrenador y pasa" : "Se quedan sin entrenador y pasan";
    const cancel = count === 1 ? "cancelarla" : "cancelarlas";
    const where = clients === 1 ? "su ficha" : "la ficha de cada cliente";
    return `${verb} a quien ${clients === 1 ? "le" : "les"} asignes. Mientras tanto puedes ${cancel} en ${where}.`;
}

/** Dar de baja no cancela: la cita vuelve con el cliente si se le da de alta otra vez. */
export function leavingBody(count: number, ownAgenda: boolean): string {
    const agenda = ownAgenda ? "tu agenda" : "la agenda";
    const where = ownAgenda ? "en tu agenda antes de seguir" : "en su ficha";
    return count === 1
        ? `No se cancela: sale de ${agenda} y vuelve si se le da de alta otra vez. Si no va a hacerse, cancélala ${where}.`
        : `No se cancelan: salen de ${agenda} y vuelven si se le da de alta otra vez. Si no van a hacerse, cancélalas ${where}.`;
}

/** Lo lee el entrenador, que no asigna: lo hace un encargado. */
export function unlinkedBody(count: number): string {
    const verb = count === 1 ? "Se queda sin entrenador y pasa" : "Se quedan sin entrenador y pasan";
    return `${verb} a quien le asigne un encargado. Mientras tanto, un encargado puede ${count === 1 ? "cancelarla" : "cancelarlas"}.`;
}

export function clientAppointmentsTitle(count: number): string {
    return count === 0 ? CLIENT_APPOINTMENTS_TITLE : `${CLIENT_APPOINTMENTS_TITLE} (${count})`;
}
