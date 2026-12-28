/**
 * localRunReferenceUtils.ts — Referencia intra-sesión desde cola offline (F5-OFF-04).
 */

import type { AthleteRunReferencePoint } from "../../types/athleteRunReference";
import type { LocalSetExecution } from "../../offline/athleteSessionTypes";

const GROUP_ROUND_KINDS = new Set(["superset", "giant_set", "dropset"]);
const TIMED_KINDS = new Set(["amrap", "emom", "for_time"]);

export function executionToLocalReferencePoint(
    row: LocalSetExecution
): AthleteRunReferencePoint {
    return {
        source: "same_session_offline",
        weight_kg: row.weight_kg,
        reps: row.reps,
        rpe:
            row.effort_character === "rir"
                ? null
                : (row.effort_value ?? row.rpe ?? null),
        effort_value: row.effort_value ?? null,
        effort_character: row.effort_character ?? null,
        rounds_completed: row.rounds_completed ?? null,
        total_seconds: row.total_seconds ?? null,
        performed_at: new Date(row.performed_at).toISOString(),
        session_date_label: "Hoy · offline",
    };
}

export function resolveLocalRunReference(input: {
    exerciseId: number;
    setIndex?: number | null;
    roundIndex?: number | null;
    slotLabel?: string | null;
    groupKind?: string | null;
    /** El mismo ejercicio puede repetirse en otro bloque/grupo con el mismo set_index o slot_label. */
    groupId: string | null | undefined;
    localExecutions: readonly LocalSetExecution[];
}): AthleteRunReferencePoint | null {
    const { exerciseId, setIndex, roundIndex, slotLabel, groupKind, groupId } = input;
    const localExecutions = groupId
        ? input.localExecutions.filter((row) => stepKeyBelongsToGroup(row.step_key, groupId))
        : input.localExecutions;

    if (groupKind && GROUP_ROUND_KINDS.has(groupKind) && slotLabel && roundIndex != null) {
        if (roundIndex > 1) {
            const intra = localExecutions.find(
                (row) =>
                    row.exercise_id === exerciseId &&
                    row.slot_label === slotLabel &&
                    row.round_index === roundIndex - 1
            );
            if (intra) return executionToLocalReferencePoint(intra);
        }
        return null;
    }

    if (groupKind && TIMED_KINDS.has(groupKind)) {
        return null;
    }

    if (setIndex != null && setIndex > 1) {
        const intra = localExecutions.find(
            (row) =>
                row.exercise_id === exerciseId &&
                row.set_index === setIndex - 1
        );
        if (intra) return executionToLocalReferencePoint(intra);
    }

    return null;
}

/** True si el step_key pertenece al grupo (groupId como prefijo, p. ej. block-5-superset-1-r1-A1-R1-1). */
export function stepKeyBelongsToGroup(
    stepKey: string,
    groupId: string,
): boolean {
    if (!groupId) return false;
    // step_key real = `${groupId}-r${round}-…` / `${groupId}-round-${n}` (makeStepKey):
    // el groupId es prefijo; el guion final evita confundir superset-1 con superset-10.
    return stepKey === groupId || stepKey.startsWith(`${groupId}-`);
}

/** RPE de ronda anterior desde cola offline (misma sesión, R2+, mismo grupo). */
export function resolveLocalRoundRpeFromExecutions(
    localExecutions: readonly LocalSetExecution[],
    roundIndex: number,
    groupKind: string | null | undefined,
    groupId?: string | null
): number | null {
    if (!groupKind || !GROUP_ROUND_KINDS.has(groupKind) || roundIndex <= 1) {
        return null;
    }
    const prevRound = roundIndex - 1;
    for (const row of localExecutions) {
        if (row.round_index !== prevRound || row.rpe == null) {
            continue;
        }
        if (row.group_kind != null && row.group_kind !== groupKind) {
            continue;
        }
        if (
            groupId &&
            row.step_key &&
            !stepKeyBelongsToGroup(row.step_key, groupId)
        ) {
            continue;
        }
        return row.rpe;
    }
    return null;
}
