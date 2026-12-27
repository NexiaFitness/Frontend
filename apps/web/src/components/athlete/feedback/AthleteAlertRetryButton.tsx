/**
 * AthleteAlertRetryButton.tsx — Acción Reintentar dentro de un Alert atleta.
 * Contexto: DESIGN_PREMIUM.md §5.2 — una sola acción ghost-primary con RotateCcw.
 * No usar en estados de pantalla: ahí Reintentar es primary (AthleteQueryErrorState).
 *
 * @author Frontend Team
 * @since v10.4.1
 */

import React from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/buttons";
import {
    ALERT_ACTION_BUTTON_VARIANT,
    ALERT_ACTION_ICON_CLASS,
} from "@/components/ui/feedback/alertPresentation";
import { ATHLETE_QUERY_ERROR_RETRY } from "./athleteQueryErrorPresentation";

export interface AthleteAlertRetryButtonProps {
    onRetry: () => void;
}

export const AthleteAlertRetryButton: React.FC<AthleteAlertRetryButtonProps> = ({
    onRetry,
}) => (
    <Button
        type="button"
        variant={ALERT_ACTION_BUTTON_VARIANT}
        size="sm"
        onClick={onRetry}
    >
        <RotateCcw className={ALERT_ACTION_ICON_CLASS} aria-hidden />
        {ATHLETE_QUERY_ERROR_RETRY}
    </Button>
);
