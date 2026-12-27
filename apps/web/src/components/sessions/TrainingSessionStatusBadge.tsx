/**
 * TrainingSessionStatusBadge.tsx — Etiqueta de estado de una sesión, igual en toda la app.
 *
 * Contexto: listas, detalle (plan y suelta) y revisión. `hasAthleteRecords` viene
 * del resumen de ejecución cuando la pantalla lo tiene; sin él decide `actual_*`.
 *
 * @author Frontend Team
 * @since v10.4.2
 */

import React from "react";
import { CheckCircle2 } from "lucide-react";
import {
    resolveTrainingSessionStatus,
    trainingSessionStatusLabel,
    type SessionPrescriptionLockInput,
} from "@nexia/shared";
import { cn } from "@/lib/utils";
import {
    TRAINING_SESSION_STATUS_BADGE,
    TRAINING_SESSION_STATUS_TONE,
} from "./trainingSessionStatusPresentation";

export interface TrainingSessionStatusBadgeProps {
    session: SessionPrescriptionLockInput;
    hasAthleteRecords?: boolean;
}

export const TrainingSessionStatusBadge: React.FC<TrainingSessionStatusBadgeProps> = ({
    session,
    hasAthleteRecords,
}) => {
    const input = {
        status: session.status,
        actual_duration: session.actual_duration,
        actual_volume: session.actual_volume,
        actual_intensity: session.actual_intensity,
        hasAthleteRecords: hasAthleteRecords ?? session.hasAthleteRecords,
    };
    const status = resolveTrainingSessionStatus(input);

    return (
        <span className={cn(TRAINING_SESSION_STATUS_BADGE, TRAINING_SESSION_STATUS_TONE[status].badge)}>
            {status === "completed" ? <CheckCircle2 className="size-3.5" aria-hidden /> : null}
            {trainingSessionStatusLabel(input)}
        </span>
    );
};
