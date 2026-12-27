/**
 * AthleteProgressSectionError.tsx — Aviso de sección secundaria con reintento.
 * Contexto: Alert inline; Reintentar ghost-primary (DESIGN_PREMIUM §5.2).
 * @author Frontend Team
 * @since v1.0.3
 */

import React from "react";
import { Alert } from "@/components/ui/feedback";
import { AthleteAlertRetryButton } from "@/components/athlete/feedback/AthleteAlertRetryButton";

export interface AthleteProgressSectionErrorProps {
    title: string;
    description?: string;
    onRetry: () => void;
}

export const AthleteProgressSectionError: React.FC<AthleteProgressSectionErrorProps> = ({
    title,
    description,
    onRetry,
}) => {
    return (
        <Alert
            variant="warning"
            compact
            title={title}
            description={description}
            action={<AthleteAlertRetryButton onRetry={onRetry} />}
        />
    );
};
