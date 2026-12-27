/**
 * AthleteSessionRegistrationAlerts.tsx — Avisos plazo / error progress (D-REG-CLOSED-01).
 * Contexto: Alert inline en preview; Reintentar es ghost-primary (DESIGN_PREMIUM §5.2).
 */

import { Alert } from "@/components/ui/feedback";
import { AthleteAlertRetryButton } from "@/components/athlete/feedback/AthleteAlertRetryButton";
import {
    ATHLETE_REGISTRATION_CLOSED_BODY,
    ATHLETE_REGISTRATION_CLOSED_TITLE,
    ATHLETE_REGISTRATION_PROGRESS_ERROR_BODY,
    ATHLETE_REGISTRATION_PROGRESS_ERROR_TITLE,
} from "@/components/athlete/sessions/athleteSessionRegistrationPresentation";

export function AthleteSessionRegistrationAlerts(props: {
    showClosed: boolean;
    showProgressError: boolean;
    onRetryProgress: () => void;
}) {
    const { showClosed, showProgressError, onRetryProgress } = props;
    return (
        <>
            {showClosed ? (
                <Alert
                    variant="warning"
                    title={ATHLETE_REGISTRATION_CLOSED_TITLE}
                    description={ATHLETE_REGISTRATION_CLOSED_BODY}
                />
            ) : null}
            {showProgressError ? (
                <Alert
                    variant="error"
                    title={ATHLETE_REGISTRATION_PROGRESS_ERROR_TITLE}
                    description={ATHLETE_REGISTRATION_PROGRESS_ERROR_BODY}
                    action={<AthleteAlertRetryButton onRetry={onRetryProgress} />}
                />
            ) : null}
        </>
    );
}
