/**
 * AthleteDropsetBatchLogger.tsx — Drop set por escalón (FE-4).
 * @author Frontend Team
 * @since v8.3.0
 */

import React from "react";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import type { AthleteRunRoundSlot } from "@nexia/shared/utils/athlete/buildAthleteRunSteps";
import { AthleteSetInputLogger } from "./AthleteSetInputLogger";
import {
    ATHLETE_RUN_LOGGER_REVEAL,
    ATHLETE_RUN_SLOT_LOGGER_CARD,
    ATHLETE_RUN_SLOT_LOGGER_LABEL,
    ATHLETE_RUN_DROPSET_LOGGER_HEADER,
    ATHLETE_RUN_DROPSET_LOGGER_SUB,
    formatRunSetLabel,
} from "@/components/athlete/execution/athleteRunPresentation";
import type { SlotLogValues } from "./AthleteMultiSlotLogger";

export interface AthleteDropsetBatchLoggerProps {
    slots: AthleteRunRoundSlot[];
    slotLogs: Record<string, SlotLogValues>;
    onSlotChange: (slotKey: string, patch: Partial<SlotLogValues>) => void;
}

export const AthleteDropsetBatchLogger: React.FC<AthleteDropsetBatchLoggerProps> = ({
    slots,
    slotLogs,
    onSlotChange,
}) => {
    if (!slots.length) return null;

    const exerciseName = slots[0]?.exerciseName ?? "";

    return (
        <div className={`space-y-3 ${ATHLETE_RUN_LOGGER_REVEAL}`}>
            <div className="space-y-0.5 px-0.5">
                <p className={ATHLETE_RUN_DROPSET_LOGGER_HEADER}>{exerciseName}</p>
                <p className={ATHLETE_RUN_DROPSET_LOGGER_SUB}>
                    Registra peso y reps de cada escalón (baja ~15–25&nbsp;% respecto al
                    anterior)
                </p>
            </div>

            {slots.map((slot) => {
                const log = slotLogs[slot.stepKey] ?? {
                    weight: slot.defaultWeight > 0 ? slot.defaultWeight : null,
                    reps: slot.defaultReps,
                    effortValue: null,
                };
                const stepTitle = formatRunSetLabel(slot.setLabel || slot.slotLabel);

                return (
                    <div key={slot.stepKey} className={ATHLETE_RUN_SLOT_LOGGER_CARD}>
                        <NexiaGlassAccentRim />
                        <div className="relative z-[1] space-y-3">
                            <p className={ATHLETE_RUN_SLOT_LOGGER_LABEL}>{stepTitle}</p>
                            <AthleteSetInputLogger
                                inputMode={slot.inputMode}
                                weight={log.weight}
                                reps={log.reps}
                                plannedWeight={slot.defaultWeight}
                                plannedLabel={slot.plannedLabel}
                                prescribedEffortCharacter={slot.prescribedEffortCharacter}
                                pickerEffortCharacter={log.effortPickerCharacter}
                                rpe={log.effortValue ?? null}
                                onWeightChange={(value) =>
                                    onSlotChange(slot.stepKey, { weight: value })
                                }
                                onRepsChange={(value) =>
                                    onSlotChange(slot.stepKey, { reps: value })
                                }
                                onRpeChange={(value) =>
                                    onSlotChange(slot.stepKey, { effortValue: value })
                                }
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
};