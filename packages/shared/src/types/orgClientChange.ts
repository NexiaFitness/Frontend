/**
 * orgClientChange.ts — Por qué cambia el número de clientes en el periodo.
 * Contexto: Estadísticas, en la tarjeta de la empresa y en cada fila de centro o entrenador.
 * Notas de mantenimiento: las causas suman el cambio, menos left_paused: quien estaba en pausa
 * no contaba como activo, así que su baja no mueve la cifra. Antes del registro no hay causas.
 * @author Frontend Team
 * @since 9.0.0
 */

export type OrgClientChangeStatus = "value" | "no_history";

export interface OrgClientChange {
    status: OrgClientChangeStatus;
    at_start: number | null;
    at_end: number;
    net: number | null;
    joined: number;
    resumed: number;
    assigned: number;
    gym_in: number;
    left: number;
    paused: number;
    reassigned: number;
    without_trainer: number;
    gym_out: number;
    left_paused: number;
}

const COUNTS = [
    "at_end",
    "joined",
    "resumed",
    "assigned",
    "gym_in",
    "left",
    "paused",
    "reassigned",
    "without_trainer",
    "gym_out",
    "left_paused",
] as const;

type CountKey = (typeof COUNTS)[number];

function isCount(value: unknown): value is number {
    return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

/** null si la API no lo manda para esa fila. undefined si llega con otra forma. */
export function readClientChange(value: unknown): OrgClientChange | null | undefined {
    if (value == null) return null;
    if (typeof value !== "object") return undefined;
    const source = value as Record<string, unknown>;
    const { status, at_start: start, net } = source;
    if (status !== "value" && status !== "no_history") return undefined;
    if (start != null && !isCount(start)) return undefined;
    if (net != null && (typeof net !== "number" || !Number.isInteger(net))) return undefined;
    if (status === "value" && (start == null || net == null)) return undefined;
    const counts: Partial<Record<CountKey, number>> = {};
    for (const key of COUNTS) {
        const count = source[key];
        if (!isCount(count)) return undefined;
        counts[key] = count;
    }
    return {
        status,
        at_start: start ?? null,
        net: net ?? null,
        ...(counts as Record<CountKey, number>),
    };
}
