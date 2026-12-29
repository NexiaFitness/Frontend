/**
 * athleteRunStepTypes.ts — Tipos del paso de ejecución atleta.
 * Contexto: extraídos de buildAthleteRunSteps para que ese archivo no crezca (agent.md §7.1).
 * Notas de mantenimiento: buildAthleteRunSteps reexporta estos tipos; los consumidores pueden seguir importándolos de allí.
 * @author Frontend Team
 * @since v14.0.18
 */

import type { SessionGroupKind } from "../../sessionProgramming/sessionBlockView";
import type { EffortCharacter } from "../../types/sessionProgramming";

export type AthleteRunStepKind =
    | "single_set"
    | "group_round"
    | "parallel_slot"
    | "dropset_step"
    | "sequential_slot"
    | "timed_block";

export type AthleteRunInputMode = "weight_reps" | "reps_only" | "duration" | "rounds_only";

export interface AthleteRunRoundSlot {
    stepKey: string;
    slotLabel: string;
    exerciseId: number;
    exerciseName: string;
    setLabel: string;
    setIndex?: number;
    plannedLabel: string;
    prescribedEffortCharacter?: EffortCharacter | null;
    prescribedEffortValue?: number | null;
    blockExerciseId: number;
    inputMode: AthleteRunInputMode;
    defaultWeight: number;
    defaultReps: number;
    defaultRpe: number | null;
    loggedSets: number;
}

/** Un intervalo dentro de un bloque EMOM continuo (V05). */
export interface AthleteEmomInterval {
    intervalKey: string;
    minuteIndex: number;
    minuteTotal: number;
    roundIndex: number;
    roundTotal: number;
    slots: AthleteRunRoundSlot[];
}

/** Una ronda dentro de un bloque FOR TIME continuo (V05). */
export interface AthleteForTimeRound {
    roundKey: string;
    roundIndex: number;
    roundTotal: number;
    slots: AthleteRunRoundSlot[];
}

export interface AthleteRunStep {
    stepKey: string;
    kind: AthleteRunStepKind;
    groupKind: SessionGroupKind;
    blockId: number;
    blockName: string;
    groupId: string;
    badgeLabel: string;
    roundIndex: number;
    roundTotal: number | null;
    slotLabel: string;
    exerciseId: number;
    exerciseName: string;
    setLabel: string;
    setIndex: number;
    instruction: string;
    plannedLabel: string;
    prescribedEffortCharacter?: EffortCharacter | null;
    prescribedEffortValue?: number | null;
    restAfterSeconds: number | null;
    inputMode: AthleteRunInputMode;
    blockExerciseId: number;
    plannedWeight: number | null;
    defaultWeight: number;
    defaultReps: number;
    defaultRpe: number | null;
    loggedSets: number;
    totalSetsInSlot: number;
    timeCapMinutes: number | null;
    intervalSeconds: number | null;
    plannedDurationSeconds: number | null;
    /** B.2 — todos los slots de la ronda (superset / giant / dropset) */
    slots?: AthleteRunRoundSlot[];
    timedMode?: "countdown_block" | "countdown_interval" | "countup";
    minuteIndex?: number;
    minuteTotal?: number;
    /** EMOM — todos los intervalos del bloque en un solo paso UI */
    emomIntervals?: AthleteEmomInterval[];
    /** FOR TIME — todas las rondas del bloque en un solo paso UI */
    forTimeRounds?: AthleteForTimeRound[];
}
