/**
 * appointmentHandover.ts — Las citas futuras que pasan con el cliente a su nuevo entrenador.
 * Contexto: antes de guardar se enseña qué pasa con cada una. Las que coinciden con otra del
 * entrenador nuevo se cambian de hora o se cancelan; el servidor repite la comprobación.
 * Notas de mantenimiento: contrato de appointment_handover.py. Las horas llegan en hora de Madrid
 * con su desfase, así que el día y la hora se leen del texto y no dependen del equipo.
 * @author Frontend Team
 * @since 9.2.0
 */

export type AppointmentKind = "session" | "event";

export interface AppointmentRef {
    kind: AppointmentKind;
    id: number;
}

export type AppointmentDecision =
    | (AppointmentRef & { action: "cancel" })
    | (AppointmentRef & { action: "move"; day: string; start: string });

/** Solo las horas: de quién es la otra cita no se dice. */
export interface AppointmentClash {
    starts_at: string;
    ends_at: string;
    /** La otra también cambia de entrenador ahora. */
    moves_too: boolean;
}

export interface FutureAppointment extends AppointmentRef {
    client_id: number;
    client_name: string;
    starts_at: string;
    ends_at: string;
    has_time: boolean;
    place: string | null;
    session_type: string | null;
    title: string | null;
    action: "move" | "cancel" | null;
    before: string | null;
    before_ends: string | null;
    clash: AppointmentClash | null;
}

export interface AppointmentGroups {
    /** Coinciden con otra. Hasta que no quede ninguna no se puede guardar. */
    clashing: FutureAppointment[];
    /** Con hora nueva o que se cancelan. */
    changed: FutureAppointment[];
    /** Pasan tal cual. */
    passing: FutureAppointment[];
}

export interface FutureAppointmentsArg {
    orgId: number;
    clientIds: number[];
    /** Sin centro ni entrenador solo se listan. */
    gymId?: number | null;
    trainerId?: number | null;
    appointments?: AppointmentDecision[];
}

const INCOMPLETE = "Respuesta de citas incompleta";
const LOCAL_MOMENT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
const MINUTES_IN_A_DAY = 24 * 60;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function readMoment(value: unknown): string {
    if (typeof value !== "string" || !LOCAL_MOMENT.test(value)) throw new Error(INCOMPLETE);
    return value;
}

function readText(value: unknown): string | null {
    return typeof value === "string" && value.trim() !== "" ? value : null;
}

function readClash(value: unknown): AppointmentClash | null {
    if (value == null) return null;
    if (!isRecord(value) || typeof value.moves_too !== "boolean") throw new Error(INCOMPLETE);
    return {
        starts_at: readMoment(value.starts_at),
        ends_at: readMoment(value.ends_at),
        moves_too: value.moves_too,
    };
}

function readAppointment(row: unknown): FutureAppointment {
    if (
        !isRecord(row) ||
        (row.kind !== "session" && row.kind !== "event") ||
        typeof row.id !== "number" ||
        typeof row.client_id !== "number" ||
        typeof row.client_name !== "string" ||
        typeof row.has_time !== "boolean"
    ) {
        throw new Error(INCOMPLETE);
    }
    return {
        kind: row.kind,
        id: row.id,
        client_id: row.client_id,
        client_name: row.client_name,
        starts_at: readMoment(row.starts_at),
        ends_at: readMoment(row.ends_at),
        has_time: row.has_time,
        place: readText(row.place),
        session_type: readText(row.session_type),
        title: readText(row.title),
        action: row.action === "move" || row.action === "cancel" ? row.action : null,
        before: row.before == null ? null : readMoment(row.before),
        before_ends: row.before_ends == null ? null : readMoment(row.before_ends),
        clash: readClash(row.clash),
    };
}

export function parseFutureAppointments(data: unknown): FutureAppointment[] {
    if (!Array.isArray(data)) throw new Error(INCOMPLETE);
    return data.map(readAppointment);
}

export function futureAppointmentsBody(arg: FutureAppointmentsArg) {
    return {
        client_ids: arg.clientIds,
        ...(arg.gymId == null ? {} : { gym_id: arg.gymId }),
        ...(arg.trainerId == null ? {} : { trainer_id: arg.trainerId }),
        ...appointmentsBody(arg.appointments),
    };
}

/** Sin decisiones no viaja nada: el servidor pasa las citas tal cual. */
export function appointmentsBody(decisions: readonly AppointmentDecision[] | undefined) {
    return decisions == null || decisions.length === 0 ? {} : { appointments: decisions };
}

export function appointmentKey(item: AppointmentRef): string {
    return `${item.kind}-${item.id}`;
}

/** `YYYY-MM-DD` en Madrid. */
export function appointmentDay(moment: string): string {
    return moment.slice(0, 10);
}

/** `HH:MM` en Madrid. */
export function appointmentHour(moment: string): string {
    return moment.slice(11, 16);
}

export function groupAppointments(rows: readonly FutureAppointment[]): AppointmentGroups {
    const groups: AppointmentGroups = { clashing: [], changed: [], passing: [] };
    for (const row of rows) {
        if (row.clash != null) groups.clashing.push(row);
        else if (row.action != null) groups.changed.push(row);
        else groups.passing.push(row);
    }
    return groups;
}

export function dropDecision(
    decisions: readonly AppointmentDecision[],
    item: AppointmentRef,
): AppointmentDecision[] {
    const key = appointmentKey(item);
    return decisions.filter((decision) => appointmentKey(decision) !== key);
}

/** Una por cita: la última manda. */
export function putDecision(
    decisions: readonly AppointmentDecision[],
    next: AppointmentDecision,
): AppointmentDecision[] {
    return [...dropDecision(decisions, next), next];
}

/** Horas del día cada `step` minutos, con la actual aunque no caiga en punto. */
export function appointmentHours(current: string, step = 15): string[] {
    const hours = new Set([current]);
    for (let minute = 0; minute < MINUTES_IN_A_DAY; minute += step) {
        const hour = String(Math.floor(minute / 60)).padStart(2, "0");
        hours.add(`${hour}:${String(minute % 60).padStart(2, "0")}`);
    }
    return [...hours].sort();
}
