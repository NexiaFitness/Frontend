/**
 * AthletePortalSyncNotice.tsx — Aviso de 401/403 cuando la cola se drena fuera de la sesión.
 * Contexto: en /run y preview ya lo pinta AthleteRunSyncAlerts; aquí cubre lista e inicio.
 * Una sesión cancelada no borra las series locales hasta que el atleta lo confirma.
 */

import React, { useState, useSyncExternalStore } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    getAthleteSyncClosedSessionIds,
    getAthleteSyncNoticeState,
    setAthleteSyncNoticeState,
    subscribeAthleteSyncNotice,
} from "@nexia/shared/offline/athleteSessionSyncNotice";
import { discardClosedSessionPendingWork } from "@nexia/shared/offline/athleteSessionPendingWork";
import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/buttons";
import { BottomSheet } from "@/components/ui/layout/BottomSheet";
import {
    ATHLETE_RUN_SYNC_ACTIONS,
    ATHLETE_RUN_SYNC_ALERT_STACK,
    ATHLETE_RUN_SYNC_AUTH_BODY,
    ATHLETE_RUN_SYNC_AUTH_LOGIN_LABEL,
    ATHLETE_RUN_SYNC_AUTH_TITLE,
    ATHLETE_RUN_SYNC_FORBIDDEN_BODY,
    ATHLETE_RUN_SYNC_FORBIDDEN_TITLE,
    ATHLETE_RUN_SYNC_SESSION_CLOSED_BODY,
    ATHLETE_RUN_SYNC_SESSION_CLOSED_DISCARD_BODY,
    ATHLETE_RUN_SYNC_SESSION_CLOSED_DISCARD_LABEL,
    ATHLETE_RUN_SYNC_SESSION_CLOSED_DISCARD_TITLE,
    ATHLETE_RUN_SYNC_SESSION_CLOSED_TITLE,
} from "./athleteRunSyncPresentation";

const SESSION_SYNC_ALERT_PATH =
    /\/dashboard\/sessions\/\d+(\/run)?\/?$/;

export const AthletePortalSyncNotice: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [confirmDiscard, setConfirmDiscard] = useState(false);
    const syncNotice = useSyncExternalStore(
        subscribeAthleteSyncNotice,
        getAthleteSyncNoticeState,
        getAthleteSyncNoticeState
    );

    if (
        (!syncNotice.auth && !syncNotice.forbidden && !syncNotice.sessionClosed) ||
        SESSION_SYNC_ALERT_PATH.test(location.pathname)
    ) {
        return null;
    }

    const discardClosed = async () => {
        const sessionIds = [...getAthleteSyncClosedSessionIds()];
        for (const sessionId of sessionIds) {
            await discardClosedSessionPendingWork(sessionId);
        }
        setAthleteSyncNoticeState({
            forbidden: syncNotice.forbidden,
        });
    };

    return (
        <div className={`${ATHLETE_RUN_SYNC_ALERT_STACK} px-4 pt-3`}>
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
                <>
                    <Alert
                        variant="warning"
                        title={ATHLETE_RUN_SYNC_SESSION_CLOSED_TITLE}
                        description={ATHLETE_RUN_SYNC_SESSION_CLOSED_BODY}
                    />
                    <div className={ATHLETE_RUN_SYNC_ACTIONS}>
                        <Button
                            variant="outline-destructive"
                            className="min-h-touch-athlete w-full"
                            onClick={() => setConfirmDiscard(true)}
                        >
                            {ATHLETE_RUN_SYNC_SESSION_CLOSED_DISCARD_LABEL}
                        </Button>
                    </div>
                    <BottomSheet
                        isOpen={confirmDiscard}
                        onClose={() => setConfirmDiscard(false)}
                        title={ATHLETE_RUN_SYNC_SESSION_CLOSED_DISCARD_TITLE}
                    >
                        <p className="px-1 pb-3 text-sm text-muted-foreground">
                            {ATHLETE_RUN_SYNC_SESSION_CLOSED_DISCARD_BODY}
                        </p>
                        <div className={ATHLETE_RUN_SYNC_ACTIONS}>
                            <Button
                                variant="outline-destructive"
                                className="min-h-touch-athlete w-full"
                                onClick={() => {
                                    setConfirmDiscard(false);
                                    void discardClosed();
                                }}
                            >
                                {ATHLETE_RUN_SYNC_SESSION_CLOSED_DISCARD_LABEL}
                            </Button>
                            <Button
                                variant="ghost-primary"
                                className="min-h-touch-athlete w-full"
                                onClick={() => setConfirmDiscard(false)}
                            >
                                Dejarlas en el móvil
                            </Button>
                        </div>
                    </BottomSheet>
                </>
            ) : null}
            {syncNotice.forbidden ? (
                <Alert
                    variant="warning"
                    title={ATHLETE_RUN_SYNC_FORBIDDEN_TITLE}
                    description={ATHLETE_RUN_SYNC_FORBIDDEN_BODY}
                />
            ) : null}
        </div>
    );
};
