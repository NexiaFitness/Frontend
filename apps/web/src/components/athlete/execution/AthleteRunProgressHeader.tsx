/**
 * AthleteRunProgressHeader.tsx — Barra de progreso sesión (V05 run).
 */

import React from "react";
import { AthleteProgressBar } from "@/components/athlete/AthleteProgressBar";
import { runSessionProgressPercent } from "@nexia/shared/utils/athlete/athleteRunProgressSteps";
import { ATHLETE_RUN_STEP_CAPTION } from "./athleteRunPresentation";

export interface AthleteRunProgressHeaderProps {
    step: number;
    totalSteps: number;
    blockName?: string | null;
    currentStepResolved?: boolean;
}

export const AthleteRunProgressHeader: React.FC<AthleteRunProgressHeaderProps> = ({
    step,
    totalSteps,
    blockName,
    currentStepResolved = false,
}) => {
    const progress = runSessionProgressPercent(step, totalSteps, currentStepResolved);

    return (
        <header className="space-y-2">
            <p className={ATHLETE_RUN_STEP_CAPTION}>
                Paso {step + 1} / {totalSteps}
                {blockName ? ` · ${blockName}` : ""}
            </p>
            <AthleteProgressBar
                value={progress}
                tone="primary"
                aria-label={`Progreso de sesión ${step + 1} de ${totalSteps}`}
            />
        </header>
    );
};
