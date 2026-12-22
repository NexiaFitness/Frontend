/**
 * clientRelationship.ts — Baja, deshacer, vuelta a alta, pausa y reanudación.
 * La baja exige motivo; «prefer_not» es un motivo. «left» solo cuenta si la cuenta sigue viva.
 * En pausa sigue en servicio: entra en la lista, no en las bajas.
 */

export const LEAVE_REASONS = [
    "price",
    "time",
    "result",
    "moved",
    "health",
    "other",
    "prefer_not",
] as const;

export type LeaveReason = (typeof LEAVE_REASONS)[number];

export type ServiceStatus = "active" | "paused" | "left";

/** Al volver: un clic, elegir centro y entrenador, o pedírselo a un encargado. */
export type ClientPlacement = "none" | "choose" | "ask_manager";

export interface ClientService {
    service_status: ServiceStatus;
    can_leave: boolean;
    can_reactivate: boolean;
    can_pause: boolean;
    can_resume: boolean;
    is_personal: boolean;
    placement: ClientPlacement;
    home_gym_id: number | null;
    previous_trainer_id: number | null;
}

export interface LeftClient {
    client_id: number;
    nombre: string;
    apellidos: string;
    left_event_id: number;
}

export interface ServiceChange {
    event_id: number;
    service_status: ServiceStatus;
}

export interface ServiceRosterRow {
    is_active: boolean;
    service_status?: ServiceStatus;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function readServiceStatus(value: unknown): ServiceStatus | null {
    if (value === "active" || value === "paused" || value === "left") return value;
    return null;
}

function readPlacement(value: unknown): ClientPlacement {
    return value === "choose" || value === "ask_manager" ? value : "none";
}

function readId(value: unknown): number | null {
    return typeof value === "number" ? value : null;
}

export function parseClientService(data: unknown): ClientService | null {
    if (!isRecord(data)) return null;
    const serviceStatus = readServiceStatus(data.service_status);
    if (
        serviceStatus == null ||
        typeof data.can_leave !== "boolean" ||
        typeof data.can_reactivate !== "boolean" ||
        typeof data.can_pause !== "boolean" ||
        typeof data.can_resume !== "boolean" ||
        typeof data.is_personal !== "boolean"
    ) {
        return null;
    }
    return {
        service_status: serviceStatus,
        can_leave: data.can_leave,
        can_reactivate: data.can_reactivate,
        can_pause: data.can_pause,
        can_resume: data.can_resume,
        is_personal: data.is_personal,
        placement: readPlacement(data.placement),
        home_gym_id: readId(data.home_gym_id),
        previous_trainer_id: readId(data.previous_trainer_id),
    };
}

export function parseLeftClients(data: unknown): LeftClient[] | null {
    if (!Array.isArray(data)) return null;
    const rows: LeftClient[] = [];
    for (const item of data) {
        if (!isRecord(item)) return null;
        const clientId = item.client_id;
        const eventId = item.left_event_id;
        if (
            typeof clientId !== "number" ||
            typeof eventId !== "number" ||
            typeof item.nombre !== "string" ||
            typeof item.apellidos !== "string"
        ) {
            return null;
        }
        rows.push({
            client_id: clientId,
            nombre: item.nombre,
            apellidos: item.apellidos,
            left_event_id: eventId,
        });
    }
    return rows;
}

export function parseServiceChange(data: unknown): ServiceChange | null {
    if (!isRecord(data)) return null;
    const serviceStatus = readServiceStatus(data.service_status);
    if (typeof data.event_id !== "number" || serviceStatus == null) return null;
    return { event_id: data.event_id, service_status: serviceStatus };
}

/** In service counts, paused included. A left client is listed apart and does not enter the total. */
export function splitServiceRoster<T extends ServiceRosterRow>(rows: T[]): {
    inService: T[];
    left: T[];
} {
    const inService: T[] = [];
    const left: T[] = [];
    for (const row of rows) {
        if (!row.is_active) continue;
        if (row.service_status === "left") left.push(row);
        else inService.push(row);
    }
    return { inService, left };
}
