/**
 * AthleteRunActiveStep.tsx — Elige la vista del paso actual del guiado.
 *
 * Contexto: AthleteSessionRunPage no puede crecer; timed, ronda y serie simple se componen aquí.
 * Notas de mantenimiento: solo render. Los setters llegan ya envueltos por el borrador local.
 *
 * @author Frontend Team
 * @since v14.0.21
 */

import React from "react";
import type { AthleteFlatExercise } from "@nexia/shared/offline";
import type { AthleteRunReference } from "@nexia/shared/types/athleteRunReference";
import type { AthleteRunGroupContextView } from "@nexia/shared/utils/athlete/athleteRunGroupContext";
import type { AthleteRunRoundSlot, AthleteRunStep } from "@nexia/shared/utils/athlete/buildAthleteRunSteps";
import type { InjuryAlert } from "@nexia/shared/types/injuryAlert";
import type { SlotLogValues } from "@/components/athlete/logging/AthleteMultiSlotLogger";
import type { AthleteRunRestPhase } from "@/hooks/athlete/useAthleteRunRestFlow";
import type { UseAthleteBlockTimerResult } from "@/hooks/athlete/useAthleteBlockTimer";
import { ExerciseStepView } from "./ExerciseStepView";
import { GroupRoundStepView } from "./GroupRoundStepView";
import { TimedBlockStepView } from "./TimedBlockStepView";
import type { AthleteExerciseTechniqueTarget } from "./athleteExerciseTechniqueUtils";

export interface AthleteRunActiveStepProps {
    isTimedBlock: boolean;
    isGroupRound: boolean;
    currentRunStep: AthleteRunStep | undefined;
    current: AthleteFlatExercise | undefined;
    groupContext: AthleteRunGroupContextView | null;
    step: number;
    totalSteps: number;
    slotLogs: Record<string, SlotLogValues>;
    onSlotChange: (slotKey: string, patch: Partial<SlotLogValues>) => void;
    roundRpe: number | null;
    onRoundRpeChange: (value: number | null) => void;
    amrapRounds: number;
    onAmrapRoundsChange: (value: number) => void;
    amrapPartialReps: Record<string, number>;
    onAmrapPartialRepsChange: (stepKey: string, value: number) => void;
    amrapValidationVisible: boolean;
    onAmrapValidationReset: () => void;
    onAmrapConvertPartialToFullRound: () => void;
    emomAsPlanned: boolean | null;
    onEmomAsPlannedChange: (value: boolean) => void;
    emomAthleteNote: string;
    onEmomAthleteNoteChange: (value: string) => void;
    emomTemplateSlots: AthleteRunRoundSlot[];
    emomIntervalLabel: string | null;
    emomTechniqueSlots: AthleteRunRoundSlot[];
    forTimeRoundLabel: string | null;
    forTimeRoundTotal: number;
    forTimeTotalSeconds: number;
    onForTimeTotalSecondsChange: (seconds: number) => void;
    forTimeTechniqueSlots: AthleteRunRoundSlot[];
    blockTimer: UseAthleteBlockTimerResult;
    blockWorkIsReady: boolean;
    restPhase: AthleteRunRestPhase;
    showLogger: boolean;
    onViewTechnique: (target: AthleteExerciseTechniqueTarget) => void;
    injuryConflicts?: Map<number, { alert: InjuryAlert; onConsultTrainer: () => void }>;
    sessionReadyToFinish: boolean;
    timedRunReference: AthleteRunReference | undefined;
    isTimedRunReferenceLoading: boolean;
    slotReferences: Record<string, AthleteRunReference>;
    isSlotReferencesLoading: boolean;
    noteSlotIds: readonly number[];
    getExerciseNote: (blockExerciseId: number) => string;
    onExerciseNoteChange: (blockExerciseId: number, value: string) => void;
    exerciseNoteDisabled: boolean;
    weight: number | null;
    reps: number;
    rpe: number | null;
    onWeightChange: (value: number | null) => void;
    onRepsChange: (value: number) => void;
    onRpeChange: (value: number | null) => void;
    runReference: AthleteRunReference | undefined;
    isRunReferenceLoading: boolean;
    isDesktop: boolean;
    desktopInjuryConflict:
        | { alert: InjuryAlert }
        | null
        | undefined;
    onConsultTrainer: () => void;
}

export const AthleteRunActiveStep: React.FC<AthleteRunActiveStepProps> = (props) => {
    const {
        isTimedBlock,
        isGroupRound,
        currentRunStep,
        current,
        groupContext,
        step,
        totalSteps,
        slotLogs,
        onSlotChange,
        roundRpe,
        onRoundRpeChange,
        amrapRounds,
        onAmrapRoundsChange,
        amrapPartialReps,
        onAmrapPartialRepsChange,
        amrapValidationVisible,
        onAmrapValidationReset,
        onAmrapConvertPartialToFullRound,
        emomAsPlanned,
        onEmomAsPlannedChange,
        emomAthleteNote,
        onEmomAthleteNoteChange,
        emomTemplateSlots,
        emomIntervalLabel,
        emomTechniqueSlots,
        forTimeRoundLabel,
        forTimeRoundTotal,
        forTimeTotalSeconds,
        onForTimeTotalSecondsChange,
        forTimeTechniqueSlots,
        blockTimer,
        blockWorkIsReady,
        restPhase,
        showLogger,
        onViewTechnique,
        injuryConflicts,
        sessionReadyToFinish,
        timedRunReference,
        isTimedRunReferenceLoading,
        slotReferences,
        isSlotReferencesLoading,
        noteSlotIds,
        getExerciseNote,
        onExerciseNoteChange,
        exerciseNoteDisabled,
        weight,
        reps,
        rpe,
        onWeightChange,
        onRepsChange,
        onRpeChange,
        runReference,
        isRunReferenceLoading,
        isDesktop,
        desktopInjuryConflict,
        onConsultTrainer,
    } = props;

    if (isTimedBlock && groupContext && currentRunStep) {
        return (
            <TimedBlockStepView
                runStep={currentRunStep}
                step={step}
                totalSteps={totalSteps}
                groupContext={groupContext}
                slotLogs={slotLogs}
                onSlotChange={onSlotChange}
                roundRpe={roundRpe}
                onRoundRpeChange={onRoundRpeChange}
                amrapRounds={amrapRounds}
                onAmrapRoundsChange={onAmrapRoundsChange}
                amrapPartialReps={amrapPartialReps}
                onAmrapPartialRepsChange={onAmrapPartialRepsChange}
                amrapValidationVisible={amrapValidationVisible}
                onAmrapValidationReset={onAmrapValidationReset}
                onAmrapConvertPartialToFullRound={onAmrapConvertPartialToFullRound}
                emomAsPlanned={emomAsPlanned}
                onEmomAsPlannedChange={onEmomAsPlannedChange}
                emomAthleteNote={emomAthleteNote}
                onEmomAthleteNoteChange={onEmomAthleteNoteChange}
                emomTemplateSlots={emomTemplateSlots}
                emomIntervalLabel={emomIntervalLabel}
                emomTechniqueSlots={emomTechniqueSlots}
                forTimeRoundLabel={forTimeRoundLabel}
                forTimeRoundTotal={forTimeRoundTotal}
                forTimeTotalSeconds={forTimeTotalSeconds}
                onForTimeTotalSecondsChange={onForTimeTotalSecondsChange}
                forTimeTechniqueSlots={forTimeTechniqueSlots}
                blockTimer={blockTimer}
                blockWorkIsReady={blockWorkIsReady}
                restPhase={restPhase}
                showLogger={showLogger}
                onViewTechnique={onViewTechnique}
                injuryConflicts={injuryConflicts}
                sessionReadyToFinish={sessionReadyToFinish}
                runReference={timedRunReference}
                isRunReferenceLoading={isTimedRunReferenceLoading}
                exerciseNoteSlotIds={[...noteSlotIds]}
                getExerciseNote={getExerciseNote}
                onExerciseNoteChange={onExerciseNoteChange}
                exerciseNoteDisabled={exerciseNoteDisabled}
                hideSessionProgressHeader
            />
        );
    }

    if (isGroupRound && groupContext && currentRunStep) {
        return (
            <GroupRoundStepView
                runStep={currentRunStep}
                step={step}
                totalSteps={totalSteps}
                groupContext={groupContext}
                slotLogs={slotLogs}
                onSlotChange={onSlotChange}
                restPhase={restPhase}
                showLogger={showLogger}
                onViewTechnique={onViewTechnique}
                injuryConflicts={injuryConflicts}
                sessionReadyToFinish={sessionReadyToFinish}
                slotReferences={slotReferences}
                isSlotReferencesLoading={isSlotReferencesLoading}
                exerciseNoteSlotIds={[...noteSlotIds]}
                getExerciseNote={getExerciseNote}
                onExerciseNoteChange={onExerciseNoteChange}
                exerciseNoteDisabled={exerciseNoteDisabled}
                hideSessionProgressHeader
            />
        );
    }

    if (!current) return null;

    return (
        <ExerciseStepView
            exercise={current}
            step={step}
            totalSteps={totalSteps}
            weight={weight}
            reps={reps}
            rpe={rpe}
            onWeightChange={onWeightChange}
            onRepsChange={onRepsChange}
            onRpeChange={onRpeChange}
            inputMode={current.inputMode}
            plannedWeight={current.plannedWeight}
            referenceWeightKg={runReference?.reference?.weight_kg ?? null}
            restPhase={restPhase}
            injuryConflict={
                !isDesktop && desktopInjuryConflict
                    ? {
                          alert: desktopInjuryConflict.alert,
                          onConsultTrainer,
                      }
                    : undefined
            }
            runReference={runReference}
            isRunReferenceLoading={isRunReferenceLoading}
            groupContext={groupContext}
            showLogger={showLogger}
            onViewTechnique={onViewTechnique}
            sessionReadyToFinish={sessionReadyToFinish}
            exerciseNote={
                noteSlotIds[0] != null ? getExerciseNote(noteSlotIds[0]) : ""
            }
            onExerciseNoteChange={
                noteSlotIds[0] != null
                    ? (value) => onExerciseNoteChange(noteSlotIds[0], value)
                    : undefined
            }
            exerciseNoteDisabled={exerciseNoteDisabled}
            hideSessionProgressHeader
        />
    );
};
