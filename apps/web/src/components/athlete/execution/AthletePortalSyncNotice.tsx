/**
 * AthletePortalSyncNotice.tsx — Aviso de 401/403 cuando la cola se drena fuera de la sesión.
 * Contexto: en /run y preview ya lo pinta AthleteRunSyncAlerts; aquí cubre lista e inicio.
 */

import React, { useSyncExternalStore } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    getAthleteSyncNotice,
    subscribeAthleteSyncNotice,
} from "@nexia/shared/offline/athleteSessionSyncNotice";
import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/buttons";
import {
    ATHLETE_RUN_SYNC_ACTIONS,
    ATHLETE_RUN_SYNC_ALERT_STACK,
    ATHLETE_RUN_SYNC_AUTH_BODY,
    ATHLETE_RUN_SYNC_AUTH_LOGIN_LABEL,
    ATHLETE_RUN_SYNC_AUTH_TITLE,
    ATHLETE_RUN_SYNC_FORBIDDEN_BODY,
    ATHLETE_RUN_SYNC_FORBIDDEN_TITLE,
} from "./athleteRunSyncPresentation";

const SESSION_SYNC_ALERT_PATH =
    /\/dashboard\/sessions\/\d+(\/run)?\/?$/;

export const AthletePortalSyncNotice: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const syncNotice = useSyncExternalStore(
        subscribeAthleteSyncNotice,
        getAthleteSyncNotice,
        getAthleteSyncNotice
    );

    if (!syncNotice || SESSION_SYNC_ALERT_PATH.test(location.pathname)) {
        return null;
    }

    return (
        <div className={`${ATHLETE_RUN_SYNC_ALERT_STACK} px-4 pt-3`}>
            {syncNotice === "auth" ? (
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
            ) : (
                <Alert
                    variant="warning"
                    title={ATHLETE_RUN_SYNC_FORBIDDEN_TITLE}
                    description={ATHLETE_RUN_SYNC_FORBIDDEN_BODY}
                />
            )}
        </div>
    );
};
