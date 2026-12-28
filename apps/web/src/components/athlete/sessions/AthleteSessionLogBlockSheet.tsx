/**
 * AthleteSessionLogBlockSheet.tsx — Sheet registro al final por bloque (FE-3).
 * @author Frontend Team
 * @since v8.3.0
 */

import React, { useMemo } from "react";
import { Button } from "@/components/ui/buttons";
import { BottomSheet } from "@/components/ui/layout/BottomSheet";
import { ATHLETE_PRIMARY_CTA } from "@/components/athlete/account/athleteSettingsPresentation";
import {
    AthleteAmrapResultLogger,
    AthleteDropsetBatchLogger,
    AthleteEmomCompletionReview,
    AthleteMultiSlotLogger,
    AthleteSetInputLogger,
    type SlotLogValues,
} from "@/components/athlete/logging";
import { AthleteForTimeCompletionReview } from "@/components/athlete/execution/AthleteForTimeCompletionReview";
import { AthleteRunEffortPicker } from "@/components/athlete/execution/AthleteRunEffortPicker";
import { parsePrescribedEffortFromPlannedLabel } from "@nexia/shared/utils/athlete/athleteRunPrescribedEffort";
import {
    applyLogSetWeightChange,
    type AthleteSessionLogBlockDraft,
    type AthleteSessionLogBlockModel,
    type AthleteSessionLogBlockSaveTouch,
} from "@nexia/shared/utils/athlete/athleteSessionLogUtils";
import { useRef, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";
import { AthleteRunExerciseNoteField } from "@/components/athlete/execution/AthleteRunExerciseNoteField";
import { formatAthleteLogExerciseSetHeading } from "@nexia/shared/utils/athlete/athleteRunLabelPresentation";
import {
    ATHLETE_REGISTRATION_CLOSED_BODY,
    ATHLETE_REGISTRATION_CLOSED_TITLE,
    ATHLETE_REGISTRATION_PROGRESS_ERROR_BODY,
    ATHLETE_REGISTRATION_PROGRESS_ERROR_TITLE,
} from "@/components/athlete/sessions/athleteSessionRegistrationPresentation";

export type AthleteSessionLogBlockSheetState =
    | "loading"
    | "error"
    | "closed"
    | "ready";

export interface AthleteSessionLogBlockSheetProps {
    isOpen: boolean;
    sheetState: AthleteSessionLogBlockSheetState | null;
    block: AthleteSessionLogBlockModel | null;
    draft: AthleteSessionLogBlockDraft | null;
    onRetryProgress?: () => void;
    onDraftChange: (draft: AthleteSessionLogBlockDraft) => void;
    onClose: () => void;
    onSave: (touch: AthleteSessionLogBlockSaveTouch) => void;
    onMarkNotPerformed: () => void;
    isSaving: boolean;
    errorMessage: string | null;
    isOnline: boolean;
}

export const AthleteSessionLogBlockSheet: React.FC<AthleteSessionLogBlockSheetProps> = ({
    isOpen,
    sheetState,
    block,
    draft,
    onRetryProgress,
    onDraftChange,
    onClose,
    onSave,
    onMarkNotPerformed,
    isSaving,
    errorMessage,
    isOnline,
}) => {
    /** F5: series cuyo peso tocó el atleta en este bloque (no se autorrellenan). */
    const touchedWeightStepKeysRef = useRef<Set<string>>(new Set());
    const touchedEffortStepKeysRef = useRef<Set<string>>(new Set());
    const timedEffortTouchedRef = useRef(false);
    useEffect(() => {
        touchedWeightStepKeysRef.current = new Set();
        touchedEffortStepKeysRef.current = new Set();
        timedEffortTouchedRef.current = false;
    }, [block?.sessionBlockId]);

    const markEffortTouched = useCallback((stepKey: string) => {
        touchedEffortStepKeysRef.current.add(stepKey);
    }, []);

    const markTimedEffortTouched = useCallback(() => {
        timedEffortTouchedRef.current = true;
    }, []);

    const handleSave = useCallback(() => {
        onSave({
            effortTouchedStepKeys: touchedEffortStepKeysRef.current,
            timedEffortTouched: timedEffortTouchedRef.current,
        });
    }, [onSave]);

    const title = block?.blockTypeName ?? "Registrar bloque";

    const timedStep = useMemo(
        () => block?.steps.find((s) => s.kind === "timed_block") ?? null,
        [block?.steps]
    );

    const noteSlots = useMemo(() => {
        if (!block) return [];
        const byId = new Map<number, string>();
        for (const step of block.steps) {
            if (step.groupKind === "emom") continue;
            if (step.blockExerciseId && step.exerciseName) {
                byId.set(step.blockExerciseId, step.exerciseName);
            }
            for (const slot of step.slots ?? []) {
                if (slot.blockExerciseId && slot.exerciseName) {
                    byId.set(slot.blockExerciseId, slot.exerciseName);
                }
            }
        }
        return [...byId.entries()].map(([blockExerciseId, exerciseName]) => ({
            blockExerciseId,
            exerciseName,
        }));
    }, [block]);

    const handleWeightChange = useCallback(
        (stepKey: string, value: number | null) => {
            if (!draft || !block) return;
            touchedWeightStepKeysRef.current.add(stepKey);
            const singleSets = applyLogSetWeightChange({
                sets: draft.singleSets,
                steps: block.steps,
                stepKey,
                weight: value,
                touchedStepKeys: touchedWeightStepKeysRef.current,
            });
            onDraftChange({ ...draft, singleSets });
        },
        [block, draft, onDraftChange]
    );

    if (sheetState === "error") {
        return (
            <BottomSheet isOpen={isOpen} onClose={onClose} title={title}>
                <p className="text-sm font-medium text-foreground">
                    {ATHLETE_REGISTRATION_PROGRESS_ERROR_TITLE}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                    {ATHLETE_REGISTRATION_PROGRESS_ERROR_BODY}
                </p>
                {onRetryProgress ? (
                    <Button
                        variant="primary"
                        className={cn("mt-4", ATHLETE_PRIMARY_CTA)}
                        onClick={() => onRetryProgress()}
                    >
                        Reintentar
                    </Button>
                ) : null}
            </BottomSheet>
        );
    }

    if (sheetState === "closed") {
        return (
            <BottomSheet isOpen={isOpen} onClose={onClose} title={title}>
                <p className="text-sm font-medium text-foreground">
                    {ATHLETE_REGISTRATION_CLOSED_TITLE}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                    {ATHLETE_REGISTRATION_CLOSED_BODY}
                </p>
            </BottomSheet>
        );
    }

    if (!block || !draft || sheetState !== "ready") {
        return (
            <BottomSheet isOpen={isOpen} onClose={onClose} title={title}>
                <p className="text-sm text-muted-foreground">Cargando bloque…</p>
            </BottomSheet>
        );
    }

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            subtitle={
                !isOnline
                    ? "Sin conexión — se enviará al reconectar."
                    : "Guarda cuando termines este bloque."
            }
            footer={
                <div className="flex flex-col gap-2">
                    <Button
                        variant="primary"
                        className={ATHLETE_PRIMARY_CTA}
                        onClick={() => void handleSave()}
                        isLoading={isSaving}
                        disabled={isSaving || !draft}
                    >
                        Guardar bloque
                    </Button>
                    {block.hasRegisterableSteps ? (
                        <Button
                            variant="ghost-primary"
                            className="min-h-touch-athlete w-full"
                            onClick={() => void onMarkNotPerformed()}
                            disabled={isSaving}
                        >
                            No lo hice (bloque)
                        </Button>
                    ) : null}
                    {errorMessage ? (
                        <p className="text-center text-sm text-destructive" role="alert">
                            {errorMessage}
                        </p>
                    ) : null}
                </div>
            }
        >
            <div className="space-y-4 px-1 pb-2">
                {!block.hasRegisterableSteps ? (
                    <div className="flex gap-2">
                        <Button
                            variant={draft.mobilityDone === true ? "primary" : "secondary"}
                            className="min-h-touch-athlete flex-1"
                            onClick={() =>
                                onDraftChange({ ...draft, mobilityDone: true })
                            }
                        >
                            Hecho
                        </Button>
                        <Button
                            variant={draft.mobilityDone === false ? "primary" : "secondary"}
                            className="min-h-touch-athlete flex-1"
                            onClick={() =>
                                onDraftChange({ ...draft, mobilityDone: false })
                            }
                        >
                            No hecho
                        </Button>
                    </div>
                ) : null}

                {draft.singleSets.map((row) => {
                    const step = block.steps.find((s) => s.stepKey === row.stepKey);
                    if (!step) return null;

                    return (
                        <div
                            key={row.stepKey}
                            className={cn(
                                "space-y-2 rounded-xl border border-border/60 p-3",
                                row.skipped && "opacity-70 bg-muted/30"
                            )}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-medium text-foreground">
                                    {formatAthleteLogExerciseSetHeading(
                                        step.exerciseName ?? "Ejercicio",
                                        step.setLabel
                                    )}
                                </p>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    className="h-auto min-h-0 shrink-0 px-2 py-1 text-xs text-muted-foreground"
                                    onClick={() =>
                                        onDraftChange({
                                            ...draft,
                                            singleSets: draft.singleSets.map((s) =>
                                                s.stepKey === row.stepKey
                                                    ? { ...s, skipped: !s.skipped }
                                                    : s
                                            ),
                                        })
                                    }
                                >
                                    {row.skipped ? "Deshacer" : "No lo hice"}
                                </Button>
                            </div>
                            {!row.skipped ? (
                                <AthleteSetInputLogger
                                    inputMode={step.inputMode}
                                    weight={row.weight}
                                    plannedWeight={step.plannedWeight}
                                    reps={row.reps}
                                    onWeightChange={(v) => handleWeightChange(row.stepKey, v)}
                                    onRepsChange={(reps) =>
                                        onDraftChange({
                                            ...draft,
                                            singleSets: draft.singleSets.map((s) =>
                                                s.stepKey === row.stepKey ? { ...s, reps } : s
                                            ),
                                        })
                                    }
                                    plannedLabel={step.plannedLabel}
                                    prescribedEffortCharacter={step.prescribedEffortCharacter}
                                    pickerEffortCharacter={row.effortPickerCharacter}
                                    rpe={row.effortValue ?? null}
                                    onRpeChange={(effortValue) => {
                                        markEffortTouched(row.stepKey);
                                        onDraftChange({
                                            ...draft,
                                            singleSets: draft.singleSets.map((s) =>
                                                s.stepKey === row.stepKey
                                                    ? { ...s, effortValue }
                                                    : s
                                            ),
                                        });
                                    }}
                                />
                            ) : (
                                <p className="text-xs text-muted-foreground">Marcado como no realizado.</p>
                            )}
                        </div>
                    );
                })}

                {draft.groupRounds.map((round) => {
                    const step = block.steps.find((s) => s.stepKey === round.stepKey);
                    if (!step?.slots?.length) return null;
                    const slotLogs = round.slotLogs as Record<string, SlotLogValues>;
                    return (
                        <div
                            key={round.stepKey}
                            className={cn(
                                "space-y-2 rounded-xl border border-border/60 p-3",
                                round.skipped && "opacity-70 bg-muted/30"
                            )}
                        >
                            <div className="flex justify-end">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    className="h-auto min-h-0 px-2 py-1 text-xs text-muted-foreground"
                                    onClick={() =>
                                        onDraftChange({
                                            ...draft,
                                            groupRounds: draft.groupRounds.map((r) =>
                                                r.stepKey === round.stepKey
                                                    ? { ...r, skipped: !r.skipped }
                                                    : r
                                            ),
                                        })
                                    }
                                >
                                    {round.skipped ? "Deshacer" : "No lo hice (ronda)"}
                                </Button>
                            </div>
                            {!round.skipped ? (
                                <AthleteMultiSlotLogger
                                    slots={step.slots}
                                    slotLogs={slotLogs}
                                    onSlotChange={(slotKey, patch) => {
                                        if ("effortValue" in patch) {
                                            markEffortTouched(slotKey);
                                        }
                                        onDraftChange({
                                            ...draft,
                                            groupRounds: draft.groupRounds.map((r) =>
                                                r.stepKey === round.stepKey
                                                    ? {
                                                          ...r,
                                                          slotLogs: {
                                                              ...r.slotLogs,
                                                              [slotKey]: {
                                                                  ...r.slotLogs[slotKey],
                                                                  ...patch,
                                                              },
                                                          },
                                                      }
                                                    : r
                                            ),
                                        });
                                    }}
                                />
                            ) : (
                                <p className="text-xs text-muted-foreground">Ronda no realizada.</p>
                            )}
                        </div>
                    );
                })}

                {draft.dropsetRounds.map((round) => {
                    const step = block.steps.find((s) => s.stepKey === round.stepKey);
                    if (!step?.slots?.length) return null;
                    return (
                        <div
                            key={round.stepKey}
                            className={cn(
                                "space-y-2 rounded-xl border border-border/60 p-3",
                                round.skipped && "opacity-70 bg-muted/30"
                            )}
                        >
                            <div className="flex justify-end">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    className="h-auto min-h-0 px-2 py-1 text-xs text-muted-foreground"
                                    onClick={() =>
                                        onDraftChange({
                                            ...draft,
                                            dropsetRounds: draft.dropsetRounds.map((r) =>
                                                r.stepKey === round.stepKey
                                                    ? { ...r, skipped: !r.skipped }
                                                    : r
                                            ),
                                        })
                                    }
                                >
                                    {round.skipped ? "Deshacer" : "No lo hice (ronda)"}
                                </Button>
                            </div>
                            {!round.skipped ? (
                                <AthleteDropsetBatchLogger
                                    slots={step.slots}
                                    slotLogs={round.slotLogs as Record<string, SlotLogValues>}
                                    onSlotChange={(slotKey, patch) => {
                                        if ("effortValue" in patch) {
                                            markEffortTouched(slotKey);
                                        }
                                        onDraftChange({
                                            ...draft,
                                            dropsetRounds: draft.dropsetRounds.map((r) =>
                                                r.stepKey === round.stepKey
                                                    ? {
                                                          ...r,
                                                          slotLogs: {
                                                              ...r.slotLogs,
                                                              [slotKey]: {
                                                                  ...r.slotLogs[slotKey],
                                                                  ...patch,
                                                              },
                                                          },
                                                      }
                                                    : r
                                            ),
                                        });
                                    }}
                                />
                            ) : (
                                <p className="text-xs text-muted-foreground">Ronda no realizada.</p>
                            )}
                        </div>
                    );
                })}

                {draft.timed && timedStep ? (
                    <>
                        {draft.timed.groupKind === "amrap" && timedStep.slots ? (
                            <>
                                <AthleteAmrapResultLogger
                                    slots={timedStep.slots}
                                    targetRounds={timedStep.roundTotal ?? null}
                                    fullRounds={draft.timed.amrapRounds}
                                    onFullRoundsChange={(fullRounds) =>
                                        onDraftChange({
                                            ...draft,
                                            timed: { ...draft.timed!, amrapRounds: fullRounds },
                                        })
                                    }
                                    partialReps={draft.timed.amrapPartialReps}
                                    onPartialRepsChange={(stepKey, value) =>
                                        onDraftChange({
                                            ...draft,
                                            timed: {
                                                ...draft.timed!,
                                                amrapPartialReps: {
                                                    ...draft.timed!.amrapPartialReps,
                                                    [stepKey]: value,
                                                },
                                            },
                                        })
                                    }
                                />
                                <AthleteRunEffortPicker
                                    prescribedCharacter={
                                        draft.timed.effortPickerCharacter ??
                                        parsePrescribedEffortFromPlannedLabel(
                                            timedStep.plannedLabel
                                        ).character
                                    }
                                    surface="timed_block"
                                    value={draft.timed.roundRpe}
                                    onChange={(value) => {
                                        markTimedEffortTouched();
                                        onDraftChange({
                                            ...draft,
                                            timed: { ...draft.timed!, roundRpe: value },
                                        });
                                    }}
                                />
                            </>
                        ) : null}
                        {draft.timed.groupKind === "emom" ? (
                            <AthleteEmomCompletionReview
                                intervals={timedStep.emomIntervals ?? []}
                                intervalSeconds={timedStep.intervalSeconds ?? null}
                                asPlanned={draft.timed.emomAsPlanned}
                                onAsPlannedChange={(value) =>
                                    onDraftChange({
                                        ...draft,
                                        timed: {
                                            ...draft.timed!,
                                            emomAsPlanned: value,
                                            emomAthleteNote: value
                                                ? ""
                                                : draft.timed!.emomAthleteNote,
                                        },
                                    })
                                }
                                athleteNote={draft.timed.emomAthleteNote}
                                onAthleteNoteChange={(note) =>
                                    onDraftChange({
                                        ...draft,
                                        timed: { ...draft.timed!, emomAthleteNote: note },
                                    })
                                }
                                blockEffortCharacter={
                                    draft.timed.effortPickerCharacter ??
                                    parsePrescribedEffortFromPlannedLabel(timedStep.plannedLabel)
                                        .character
                                }
                                roundRpe={draft.timed.roundRpe}
                                onRoundRpeChange={(value) => {
                                    markTimedEffortTouched();
                                    onDraftChange({
                                        ...draft,
                                        timed: { ...draft.timed!, roundRpe: value },
                                    });
                                }}
                            />
                        ) : null}
                        {draft.timed.groupKind === "for_time" ? (
                            <>
                                <AthleteForTimeCompletionReview
                                    totalSeconds={draft.timed.forTimeTotalSeconds}
                                    onTotalSecondsChange={(totalSeconds) =>
                                        onDraftChange({
                                            ...draft,
                                            timed: {
                                                ...draft.timed!,
                                                forTimeTotalSeconds: totalSeconds,
                                            },
                                        })
                                    }
                                    blockEffortCharacter={
                                        draft.timed.effortPickerCharacter ??
                                        parsePrescribedEffortFromPlannedLabel(
                                            timedStep.plannedLabel
                                        ).character
                                    }
                                    roundRpe={draft.timed.roundRpe}
                                    onRoundRpeChange={(value) => {
                                        markTimedEffortTouched();
                                        onDraftChange({
                                            ...draft,
                                            timed: { ...draft.timed!, roundRpe: value },
                                        });
                                    }}
                                />
                            </>
                        ) : null}
                    </>
                ) : null}

                {draft && noteSlots.length > 0 ? (
                    <div className="space-y-3 border-t border-border/60 pt-4">
                        {noteSlots.map(({ blockExerciseId, exerciseName }) => (
                            <AthleteRunExerciseNoteField
                                key={blockExerciseId}
                                exerciseName={exerciseName}
                                value={draft.exerciseNotes?.[blockExerciseId] ?? ""}
                                onChange={(value) =>
                                    onDraftChange({
                                        ...draft,
                                        exerciseNotes: {
                                            ...(draft.exerciseNotes ?? {}),
                                            [blockExerciseId]: value,
                                        },
                                    })
                                }
                            />
                        ))}
                    </div>
                ) : null}
            </div>
        </BottomSheet>
    );
};
