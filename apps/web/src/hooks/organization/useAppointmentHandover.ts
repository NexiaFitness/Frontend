/**
 * useAppointmentHandover.ts — Qué pasa con las citas de quien cambia de entrenador, antes de guardar.
 * Contexto: lo usan Asignar, Reasignar, el cambio de centro, la vuelta de una baja, quitar del
 * equipo y dejar de entrenar. Las que coinciden con otra se cambian de hora o se cancelan aquí.
 * Notas de mantenimiento: cada decisión se pregunta al servidor antes de darla por buena, así que
 * una hora pasada u ocupada se dice en su fila. Las decisiones son de un destino: con otro
 * entrenador, otro centro u otros clientes se empieza de cero. Una hora nueva que también choca
 * no se guarda como decisión: se dice en la fila y se sigue eligiendo.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useCallback, useState } from "react";
import {
    appointmentKey,
    dropDecision,
    getMutationErrorMessage,
    groupAppointments,
    putDecision,
    useGetFutureAppointmentsQuery,
    useLazyGetFutureAppointmentsQuery,
    type AppointmentClash,
    type AppointmentDecision,
    type AppointmentGroups,
    type AppointmentRef,
} from "@nexia/shared";

interface HandoverArg {
    orgId: number | null;
    /** Solo quienes cambian de entrenador. */
    clientIds: number[];
    gymId?: number | null;
    /** Sin él, vuelven con quien los llevaba. */
    trainerId?: number | null;
    /** Ya se sabe a quién van. */
    active: boolean;
}

export interface AppointmentHandover {
    groups: AppointmentGroups;
    reading: boolean;
    failed: boolean;
    /** No queda ninguna sin resolver. */
    ready: boolean;
    decisions: AppointmentDecision[];
    checkingKey: string | null;
    /** Por qué no vale lo último que se probó: lo dice el servidor o la hora también está ocupada. */
    rowError: { key: string; message: string | null; clash: AppointmentClash | null } | null;
    /** Devuelven si se ha aceptado. */
    move: (item: AppointmentRef, day: string, start: string) => Promise<boolean>;
    cancel: (item: AppointmentRef) => Promise<boolean>;
    undo: (item: AppointmentRef) => Promise<boolean>;
    clearRowError: () => void;
    refresh: () => void;
}

interface Chosen {
    scope: string;
    decisions: AppointmentDecision[];
}

const NONE: AppointmentDecision[] = [];

export function useAppointmentHandover({
    orgId,
    clientIds,
    gymId = null,
    trainerId = null,
    active,
}: HandoverArg): AppointmentHandover {
    const scope = JSON.stringify([orgId, gymId, trainerId, clientIds]);
    const [chosen, setChosen] = useState<Chosen>({ scope, decisions: NONE });
    const [checkingKey, setCheckingKey] = useState<string | null>(null);
    const [rowError, setRowError] = useState<AppointmentHandover["rowError"]>(null);
    const decisions = chosen.scope === scope ? chosen.decisions : NONE;
    const skip = !active || orgId == null || clientIds.length === 0;
    const arg = { orgId: orgId ?? 0, clientIds, gymId, trainerId, appointments: decisions };
    const { currentData, isError, isFetching, refetch } = useGetFutureAppointmentsQuery(arg, {
        skip,
        refetchOnMountOrArgChange: true,
    });
    const [ask] = useLazyGetFutureAppointmentsQuery();
    const groups = groupAppointments(skip ? [] : (currentData ?? []));

    const decide = async (item: AppointmentRef, next: AppointmentDecision[]): Promise<boolean> => {
        const key = appointmentKey(item);
        setCheckingKey(key);
        setRowError(null);
        try {
            const rows = await ask({ ...arg, appointments: next }).unwrap();
            const tried = next.find((decision) => appointmentKey(decision) === key);
            const clash = rows.find((row) => appointmentKey(row) === key)?.clash ?? null;
            if (tried?.action === "move" && clash != null) {
                setRowError({ key, message: null, clash });
                return false;
            }
            setChosen({ scope, decisions: next });
            return true;
        } catch (caught) {
            setRowError({ key, message: getMutationErrorMessage(caught), clash: null });
            return false;
        } finally {
            setCheckingKey(null);
        }
    };

    return {
        groups,
        reading: !skip && currentData == null && !isError,
        failed: !skip && isError && !isFetching,
        ready: skip || (currentData != null && !isError && groups.clashing.length === 0),
        decisions,
        checkingKey,
        rowError,
        move: ({ kind, id }, day, start) =>
            decide({ kind, id }, putDecision(decisions, { kind, id, action: "move", day, start })),
        cancel: ({ kind, id }) =>
            decide({ kind, id }, putDecision(decisions, { kind, id, action: "cancel" })),
        undo: (item) => decide(item, dropDecision(decisions, item)),
        clearRowError: useCallback(() => setRowError(null), []),
        refresh: () => {
            if (!skip) void refetch();
        },
    };
}
