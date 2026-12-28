/**
 * Helpers — run reference query, execution payload, logger defaults (SPEC §8–§10).
 */

import type { AthleteFlatExercise } from "../../offline/athleteSessionTypes";
import type {
    AthleteRunExecutionCreate,
    AthleteRunExecutionSuggestionSnapshot,
    AthleteRunReferencePoint,
    AthleteRunReferenceQuery,
} from "../../types/athleteRunReference";
import type { AthleteRunSuggestion } from "../../types/athleteRunSuggestion";
import { shouldShowRunSuggestion } from "../../types/athleteRunSuggestion";
import type {
    AthleteRunInputMode,
    AthleteRunRoundSlot,
    AthleteRunStep,
} from "./buildAthleteRunSteps";
import { resolveExecutionFieldsForInputMode } from "./athleteLoggingUtils";
import {
    applyRunEffortToExecutionPayload,
    effortFromFlatExercise,
    formatLoggedEffortLine,
} from "./athleteRunEffortFields";
import {
    applyResolvedEffortToExecutionPayload,
    resolveEffortForUpsert,
    type LoggedEffortSnapshot,
} from "./athleteRunProgressEffort";
import {
    parsePrescribedEffortFromPlannedLabel,
    prescribedRirForReferenceQuery,
    prescribedRpeForReferenceQuery,
} from "./athleteRunPrescribedEffort";

const DEFAULT_LOAD_STEP_KG = 2.5;

const SNAPSHOT_ACTIONS = new Set(["increase", "maintain", "decrease"] as const);
const SNAPSHOT_CONFIDENCE = new Set(["low", "medium", "high"] as const);

export function buildSuggestionSnapshotFromRunSuggestion(
    suggestion: AthleteRunSuggestion | null | undefined,
    options?: { loadStepKg?: number }
): AthleteRunExecutionSuggestionSnapshot | undefined {
    if (!shouldShowRunSuggestion(suggestion)) return undefined;
    if (suggestion.metric !== "weight_kg") return undefined;

    const action = SNAPSHOT_ACTIONS.has(
        suggestion.action as "increase" | "maintain" | "decrease"
    )
        ? (suggestion.action as "increase" | "maintain" | "decrease")
        : null;

    const confidence = SNAPSHOT_CONFIDENCE.has(
        suggestion.confidence as "low" | "medium" | "high"
    )
        ? (suggestion.confidence as "low" | "medium" | "high")
        : null;

    return {
        suggestion_shown: true,
        suggested_weight_kg: suggestion.suggested_value,
        reference_weight_kg: suggestion.reference_value,
        suggestion_action: action,
        load_step_kg: options?.loadStepKg ?? DEFAULT_LOAD_STEP_KG,
        confidence,
    };
}

export function attachSuggestionSnapshotToExecutionPayload(
    payload: AthleteRunExecutionCreate,
    suggestion: AthleteRunSuggestion | null | undefined
): AthleteRunExecutionCreate {
    const snapshot = buildSuggestionSnapshotFromRunSuggestion(suggestion);
    if (!snapshot) return payload;
    return { ...payload, suggestion_snapshot: snapshot };
}

export interface RunLoggerDefaultsInput {
    setIndex: number;
    prescribedReps: number;
    prescribedRpe: number | null;
    plannedWeight: number | null;
    defaultWeight: number;
    reference: AthleteRunReferencePoint | null | undefined;
}

export interface RunLoggerDefaults {
    weight: number;
    reps: number;
    rpe: number | null;
}

/** Bloque sintético de sesiones solo-SessionExercise (`legacyExercisesToBlock`). */
export function isLegacySyntheticSessionBlockId(
    sessionBlockId: number | null | undefined
): boolean {
    return sessionBlockId != null && sessionBlockId < 0;
}

/** IDs de línea para POST /executions según estructura blocks vs legacy. */
export function resolveAthleteRunExecutionLineIds(exercise: AthleteFlatExercise): {
    block_exercise_id: number | null;
    session_exercise_id: number | null;
} {
    if (isLegacySyntheticSessionBlockId(exercise.sessionBlockId)) {
        return {
            block_exercise_id: null,
            session_exercise_id: exercise.blockExerciseId,
        };
    }
    return {
        block_exercise_id: exercise.blockExerciseId,
        session_exercise_id: null,
    };
}

export function buildSlotFlatExercise(
    runStep: AthleteRunStep,
    slot: AthleteRunRoundSlot
): AthleteFlatExercise {
    return {
        stepKey: slot.stepKey,
        blockExerciseId: slot.blockExerciseId,
        sessionBlockId: runStep.blockId,
        exerciseId: slot.exerciseId,
        name: slot.exerciseName,
        blockName: runStep.blockName,
        groupKind: runStep.groupKind,
        setLabel: slot.setLabel,
        setIndex: slot.setIndex ?? runStep.setIndex,
        totalSetsInSlot: runStep.roundTotal ?? 1,
        plannedLabel: slot.plannedLabel,
        plannedWeight: null,
        plannedDurationSeconds: null,
        inputMode: slot.inputMode,
        defaultWeight: slot.defaultWeight,
        defaultReps: slot.defaultReps,
        restSeconds: runStep.restAfterSeconds,
        defaultRpe: slot.defaultRpe,
        videoUrl: null,
        loggedSets: slot.loggedSets,
        badgeLabel: runStep.badgeLabel,
        groupId: runStep.groupId,
        roundIndex: runStep.roundIndex,
        roundTotal: runStep.roundTotal,
        slotLabel: slot.slotLabel,
        instruction: runStep.instruction || undefined,
    };
}

export function buildAthleteRunReferenceQueryFromSlot(
    sessionId: number,
    runStep: AthleteRunStep,
    slot: AthleteRunRoundSlot
): AthleteRunReferenceQuery {
    return buildAthleteRunReferenceQuery(sessionId, buildSlotFlatExercise(runStep, slot));
}

export interface AthleteRunExecutionEffortUpsert {
    touched: boolean;
    uiValue: number | null;
    preserved: LoggedEffortSnapshot;
    pickerCharacter?: import("../../types/sessionProgramming").EffortCharacter | null;
}

export function buildAthleteRunExecutionPayloadFromSlot(
    sessionId: number,
    runStep: AthleteRunStep,
    slot: AthleteRunRoundSlot,
    values: {
        weight: number | null;
        reps: number;
        rpe?: number | null;
        effortValue?: number | null;
        durationSeconds?: number;
    },
    suggestion?: AthleteRunSuggestion | null,
    performedOn?: string | null,
    effortUpsert?: AthleteRunExecutionEffortUpsert
): AthleteRunExecutionCreate {
    return buildAthleteRunExecutionPayload(
        sessionId,
        buildSlotFlatExercise(runStep, slot),
        values,
        suggestion,
        performedOn,
        effortUpsert
    );
}

export function buildAthleteRunReferenceQuery(
    sessionId: number,
    exercise: AthleteFlatExercise
): AthleteRunReferenceQuery {
    return {
        training_session_id: sessionId,
        step_key: exercise.stepKey,
        exercise_id: exercise.exerciseId,
        set_index: exercise.setIndex,
        round_index: exercise.roundIndex ?? undefined,
        slot_label: exercise.slotLabel ?? undefined,
        group_kind: exercise.groupKind ?? "single_set",
        prescribed_reps: exercise.defaultReps > 0 ? exercise.defaultReps : undefined,
        prescribed_reps_max: exercise.defaultReps > 0 ? exercise.defaultReps : undefined,
        prescribed_rpe: prescribedRpeForReferenceQuery(
            parsePrescribedEffortFromPlannedLabel(exercise.plannedLabel).character,
            parsePrescribedEffortFromPlannedLabel(exercise.plannedLabel).value
        ),
        prescribed_rir: prescribedRirForReferenceQuery(
            parsePrescribedEffortFromPlannedLabel(exercise.plannedLabel).character,
            parsePrescribedEffortFromPlannedLabel(exercise.plannedLabel).value
        ),
        input_mode: exercise.inputMode ?? "weight_reps",
    };
}

export function buildAthleteRunExecutionPayload(
    sessionId: number,
    exercise: AthleteFlatExercise,
    values: {
        weight: number | null;
        reps: number;
        rpe?: number | null;
        effortValue?: number | null;
        durationSeconds?: number;
    },
    suggestion?: AthleteRunSuggestion | null,
    performedOn?: string | null,
    effortUpsert?: AthleteRunExecutionEffortUpsert
): AthleteRunExecutionCreate {
    const inputMode: AthleteRunInputMode = exercise.inputMode ?? "weight_reps";
    const resolved = resolveExecutionFieldsForInputMode(inputMode, {
        weightKg: values.weight,
        reps: values.reps,
        durationSeconds: values.durationSeconds ?? values.reps,
    });

    const lineIds = resolveAthleteRunExecutionLineIds(exercise);
    const payload: AthleteRunExecutionCreate = {
        training_session_id: sessionId,
        step_key: exercise.stepKey,
        exercise_id: exercise.exerciseId,
        block_exercise_id: lineIds.block_exercise_id,
        session_exercise_id: lineIds.session_exercise_id,
        set_index: exercise.setIndex,
        set_label: exercise.setLabel,
        slot_label: exercise.slotLabel ?? undefined,
        round_index: exercise.roundIndex ?? undefined,
        group_kind: exercise.groupKind ?? "single_set",
        input_mode: resolved.input_mode,
        weight_kg: resolved.weight_kg ?? null,
        reps: resolved.reps ?? null,
        duration_seconds: resolved.duration_seconds ?? null,
        source: "run_live",
        ...(performedOn ? { performed_on: performedOn } : {}),
    };
    const withEffort = effortUpsert
        ? applyResolvedEffortToExecutionPayload(
              payload,
              resolveEffortForUpsert({
                  touched: effortUpsert.touched,
                  uiValue: effortUpsert.uiValue,
                  preserved: effortUpsert.preserved,
                  exercise,
                  surface: "set",
                  pickerCharacter: effortUpsert.pickerCharacter,
              })
          )
        : applyRunEffortToExecutionPayload(
              payload,
              effortFromFlatExercise(
                  exercise,
                  values.effortValue ?? values.rpe ?? null
              )
          );
    return attachSuggestionSnapshotToExecutionPayload(withEffort, suggestion);
}

/** Defaults al entrar en logging_rest (P-SIMPLE §10 — autofill silencioso, sin chips). */
export function resolveRunLoggerDefaults(input: RunLoggerDefaultsInput): RunLoggerDefaults {
    const ref = input.reference;
    const prescribedWeight =
        input.plannedWeight != null && input.plannedWeight > 0
            ? input.plannedWeight
            : null;
    const referenceWeight =
        ref?.weight_kg != null && ref.weight_kg > 0 ? ref.weight_kg : null;
    const fallbackWeight =
        input.defaultWeight != null && input.defaultWeight > 0 ? input.defaultWeight : 0;
    const weight = prescribedWeight ?? referenceWeight ?? fallbackWeight;
    const reps = input.prescribedReps > 0 ? input.prescribedReps : 8;

    return { weight, reps, rpe: null };
}

export function formatRunReferenceValueLine(
    weightKg: number | null,
    reps: number | null,
    rpe: number | null,
    effort?: {
        effort_character?: string | null;
        effort_value?: number | null;
        effort_source?: string | null;
    }
): string {
    const parts: string[] = [];
    if (weightKg != null) parts.push(`${weightKg} kg`);
    if (reps != null) parts.push(`× ${reps}`);
    const effortLine =
        effort &&
        formatLoggedEffortLine({
            ...effort,
            rpe,
        });
    if (effortLine) parts.push(effortLine);
    else if (rpe != null) parts.push(`@ RPE ${rpe}`);
    return parts.join(" ") || "—";
}
