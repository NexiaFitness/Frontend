/**
 * orgClientChangeCopy.ts — El cambio de clientes, escrito en una línea.
 * Contexto: «+2 · 2 asignados». Con más de dos causas la fila dice solo el cambio y el
 * desglose va aparte, para que la tabla se lea de un vistazo.
 * Notas de mantenimiento: sin historia no hay línea; la tabla lo explica una sola vez.
 * @author Frontend Team
 * @since 9.0.0
 */

import type { OrgClientChange } from "../types/orgClientChange";

export const ORG_CLIENT_CHANGE_NONE = "Sin cambios";
export const ORG_CLIENT_CHANGE_EQUAL = "Igual";
const MAX_CAUSES_IN_LINE = 2;

type Cause = Exclude<keyof OrgClientChange, "status" | "at_start" | "at_end" | "net">;

const CAUSES: { key: Cause; one: string; many: string }[] = [
    { key: "joined", one: "alta", many: "altas" },
    { key: "resumed", one: "vuelve de pausa", many: "vuelven de pausa" },
    { key: "assigned", one: "asignado", many: "asignados" },
    { key: "gym_in", one: "de otro centro", many: "de otro centro" },
    { key: "left", one: "baja", many: "bajas" },
    { key: "paused", one: "en pausa", many: "en pausa" },
    { key: "reassigned", one: "reasignado a otro", many: "reasignados a otro" },
    { key: "without_trainer", one: "sin entrenador", many: "sin entrenador" },
    { key: "gym_out", one: "a otro centro", many: "a otro centro" },
    { key: "left_paused", one: "cliente en pausa se dio de baja", many: "clientes en pausa se dieron de baja" },
];

function causes(change: OrgClientChange): string[] {
    return CAUSES.flatMap(({ key, one, many }) => {
        const count = change[key];
        return count === 0 ? [] : [`${count} ${count === 1 ? one : many}`];
    });
}

function lead(net: number): string {
    if (net === 0) return ORG_CLIENT_CHANGE_EQUAL;
    return net > 0 ? `+${net}` : `−${Math.abs(net)}`;
}

export function clientChangeHasMovement(change: OrgClientChange | null): boolean {
    return change != null && change.status === "value" && causes(change).length > 0;
}

/** Hay más causas de las que caben en la fila. */
export function clientChangeNeedsBreakdown(change: OrgClientChange | null): boolean {
    return change != null && change.status === "value" && causes(change).length > MAX_CAUSES_IN_LINE;
}

/** Todas las causas. null si el periodo empieza antes del registro. */
export function clientChangeBreakdown(change: OrgClientChange | null): string | null {
    if (change == null || change.status !== "value" || change.net == null) return null;
    const found = causes(change);
    if (found.length === 0) return ORG_CLIENT_CHANGE_NONE;
    return `${lead(change.net)} · ${found.join(", ")}`;
}

/** La línea de la fila: el cambio y, si son una o dos, sus causas. */
export function clientChangeLine(change: OrgClientChange | null): string | null {
    if (change == null || change.net == null) return null;
    return clientChangeNeedsBreakdown(change) ? lead(change.net) : clientChangeBreakdown(change);
}
