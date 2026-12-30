/**
 * AthleteRunSyncAlerts.tsx — Aviso visible si la cola no entra o el plazo cerró.
 * Contexto: /run y registro manual. El atleta no puede quedar encerrado ni perder datos en silencio.
 */

import React, { useState, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import {
    getAthleteSyncNoticeState,
    subscribeAthleteSyncNotice,
} from "@nexia/shared/offline/athleteSessionSyncNotice";
import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/buttons";
import { BottomSheet } from "@/components/ui/layout/BottomSheet";
import {
    ATHLETE_RUN_SYNC_ACTIONS,
    ATHLETE_RUN_SYNC_ALERT_STACK,
    athleteRunDiscardConfirmBody,
    ATHLETE_RUN_SYNC_AUTH_BODY,
    ATHLETE_RUN_SYNC_AUTH_LOGIN_LABEL,
    ATHLETE_RUN_SYNC_AUTH_TITLE,
    ATHLETE_RUN_SYNC_DISCARD_CONFIRM_TITLE,
    ATHLETE_RUN_SYNC_DISCARD_LABEL,
    ATHLETE_RUN_SYNC_FORBIDDEN_BODY,
    ATHLETE_RUN_SYNC_FORBIDDEN_TITLE,
    ATHLETE_RUN_SYNC_SESSION_CLOSED_BODY,
    ATHLETE_RUN_SYNC_SESSION_CLOSED_TITLE,
    ATHLETE_RUN_SYNC_REJECTED_BODY,
    ATHLETE_RUN_SYNC_REJECTED_BODY_WITH_EFFORT,
    ATHLETE_RUN_SYNC_REJECTED_TITLE,
    ATHLETE_RUN_SYNC_RETRY_LABEL,
    ATHLETE_RUN_SYNC_STRIP_EFFORT_LABEL,
    ATHLETE_RUN_SYNC_PENDING_BODY,
    ATHLETE_RUN_SYNC_PENDING_TITLE,
    ATHLETE_RUN_SYNC_WINDOW_BODY,
    ATHLETE_RUN_SYNC_WINDOW_TITLE,
    ATHLETE_RUN_LOGGER_DRAFT_BODY,
    ATHLETE_RUN_LOGGER_DRAFT_TITLE,
} from "./athleteRunSyncPresentation";

export interface AthleteRunSyncAlertsProps {
    registrationWindowClosed: boolean;
    syncRejected: boolean;
    pendingToSend?: boolean;
    unsavedDraft?: boolean;
    canSendWithoutEffort: boolean;
    rejectedWorkLabels?: readonly string[];
    onRetry: () => void;
    onSendWithoutEffort: () => void;
    onDiscard: () => void;
}

export const AthleteRunSyncAlerts: React.FC<AthleteRunSyncAlertsProps> = ({
    registrationWindowClosed,
    syncRejected,
    pendingToSend = false,
    unsavedDraft = false,
    canSendWithoutEffort,
    rejectedWorkLabels = [],
    onRetry,
    onSendWithoutEffort,
    onDiscard,
}) => {
    const [confirmDiscard, setConfirmDiscard] = useState(false);
    const navigate = useNavigate();
    const syncNotice = useSyncExternalStore(
        subscribeAthleteSyncNotice,
        getAthleteSyncNoticeState,
        getAthleteSyncNoticeState
    );

    if (
        !registrationWindowClosed &&
        !syncRejected &&
        !pendingToSend &&
        !unsavedDraft &&
        !syncNotice.auth &&
        !syncNotice.forbidden &&
        !syncNotice.sessionClosed
    ) {
        return null;
    }

    return (
        <div className={ATHLETE_RUN_SYNC_ALERT_STACK}>
            {syncNotice.auth ? (
                <>
                    <Alert
                        variant="warning"
                        title={ATHLETE_RUN_SYNC_AUTH_TITLE}
                        description={ATHLETE_RUN_SYNC_AUTH_BODY}
                    />
                    <div className={ATHLETE_RUN_SYNC_ACTIONS}>
                        <Button
                            variant="primary"
                            className="min-h-touch-athlete w-full"
                            onClick={() => navigate("/auth/login")}
                        >
                            {ATHLETE_RUN_SYNC_AUTH_LOGIN_LABEL}
                        </Button>
                    </div>
                </>
            ) : null}
            {syncNotice.sessionClosed ? (
                <Alert
                    variant="warning"
                    title={ATHLETE_RUN_SYNC_SESSION_CLOSED_TITLE}
                    description={ATHLETE_RUN_SYNC_SESSION_CLOSED_BODY}
                />
            ) : null}
            {syncNotice.forbidden ? (
                <Alert
                    variant="warning"
                    title={ATHLETE_RUN_SYNC_FORBIDDEN_TITLE}
                    description={ATHLETE_RUN_SYNC_FORBIDDEN_BODY}
                />
            ) : null}
            {registrationWindowClosed ? (
                <Alert
                    variant="warning"
                    title={ATHLETE_RUN_SYNC_WINDOW_TITLE}
                    description={ATHLETE_RUN_SYNC_WINDOW_BODY}
                />
            ) : null}
            {pendingToSend && !syncRejected ? (
                <Alert
                    variant="warning"
                    title={ATHLETE_RUN_SYNC_PENDING_TITLE}
                    description={ATHLETE_RUN_SYNC_PENDING_BODY}
                />
            ) : null}
            {unsavedDraft ? (
                <Alert
                    variant="warning"
                    title={ATHLETE_RUN_LOGGER_DRAFT_TITLE}
                    description={ATHLETE_RUN_LOGGER_DRAFT_BODY}
                />
            ) : null}
            {syncRejected ? (
                <>
                    <Alert
                        variant="error"
                        title={ATHLETE_RUN_SYNC_REJECTED_TITLE}
                        description={
                            canSendWithoutEffort
                                ? ATHLETE_RUN_SYNC_REJECTED_BODY_WITH_EFFORT
                                : ATHLETE_RUN_SYNC_REJECTED_BODY
                        }
                    />
                    <div className={ATHLETE_RUN_SYNC_ACTIONS}>
                        <Button
                            variant="primary"
                            className="min-h-touch-athlete w-full"
                            onClick={onRetry}
                        >
                            {ATHLETE_RUN_SYNC_RETRY_LABEL}
                        </Button>
                        {canSendWithoutEffort ? (
                            <Button
                                variant="outline-primary"
                                className="min-h-touch-athlete w-full"
                                onClick={onSendWithoutEffort}
                            >
                                {ATHLETE_RUN_SYNC_STRIP_EFFORT_LABEL}
                            </Button>
                        ) : null}
                        <Button
                            variant="outline-destructive"
                            className="min-h-touch-athlete w-full"
                            onClick={() => setConfirmDiscard(true)}
                        >
                            {ATHLETE_RUN_SYNC_DISCARD_LABEL}
                        </Button>
                    </div>
                    <BottomSheet
                        isOpen={confirmDiscard}
                        onClose={() => setConfirmDiscard(false)}
                        title={ATHLETE_RUN_SYNC_DISCARD_CONFIRM_TITLE}
                    >
                        <p className="px-1 pb-3 text-sm text-muted-foreground">
                            {athleteRunDiscardConfirmBody(rejectedWorkLabels)}
                        </p>
                        <div className={ATHLETE_RUN_SYNC_ACTIONS}>
                            <Button
                                variant="outline-destructive"
                                className="min-h-touch-athlete w-full"
                                onClick={() => {
                                    setConfirmDiscard(false);
                                    onDiscard();
                                }}
                            >
                                {ATHLETE_RUN_SYNC_DISCARD_LABEL}
                            </Button>
                            <Button
                                variant="ghost-primary"
                                className="min-h-touch-athlete w-full"
                                onClick={() => setConfirmDiscard(false)}
                            >
                                Seguir con el registro
                            </Button>
                        </div>
                    </BottomSheet>
                </>
            ) : null}
        </div>
    );
};
