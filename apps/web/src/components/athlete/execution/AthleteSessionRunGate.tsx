/**
 * AthleteSessionRunGate.tsx — Pantallas de espera, error y vacío del guiado.
 * Contexto: AthleteSessionRunPage. Extraído para que la página no supere 600 líneas.
 * Notas: sin red y sin progreso cacheado, el aviso I5 gana al error genérico de fetch.
 * Da igual que la estructura aún no haya llegado: sin GET progress el guiado no reanuda.
 * El registro manual también necesita ese progreso: I5 ofrece Reintentar y Volver.
 * El padre sigue orquestando el paso actual.
 *
 * @author Frontend Team
 * @since v10.4.1
 */

import React from "react";
import { Button } from "@/components/ui/buttons";
import { AthletePageLoading } from "@/components/athlete/AthletePageLoading";
import { AthleteBackButton } from "@/components/athlete/feedback/AthleteBackButton";
import { AthleteQueryErrorState } from "@/components/athlete/feedback/AthleteQueryErrorState";
import { ATHLETE_QUERY_ERROR_COPY } from "@/components/athlete/feedback/athleteQueryErrorPresentation";
import { OfflineSessionBadge } from "@/components/athlete/OfflineSessionBadge";
import { ATHLETE_PRIMARY_CTA } from "@/components/athlete/account/athleteSettingsPresentation";
import {
    ATHLETE_REGISTRATION_PROGRESS_ERROR_BODY,
    ATHLETE_REGISTRATION_PROGRESS_ERROR_TITLE,
    ATHLETE_RUN_OFFLINE_RESUME_BODY,
    ATHLETE_RUN_OFFLINE_RESUME_RETRY,
    ATHLETE_RUN_OFFLINE_RESUME_TITLE,
} from "@/components/athlete/sessions/athleteSessionRegistrationPresentation";
import { ATHLETE_PAGE_X } from "@/components/athlete/layout/athleteLayoutClasses";
import { cn } from "@/lib/utils";

export interface AthleteSessionRunGateProps {
    isOnline: boolean;
    pendingCount: number;
    isLoading: boolean;
    loadError: boolean;
    retryLoad: () => void;
    runStepsLength: number;
    hasCurrentRunStep: boolean;
    runProgress: unknown;
    runProgressFetching: boolean;
    runProgressFetchSucceeded: boolean;
    runProgressFetchError: boolean;
    registrationEditable: boolean | undefined;
    refetchRunProgress: () => void;
    goBack: () => void;
    onOpenPreview: () => void;
}

export function resolveAthleteSessionRunGate({
    isOnline,
    pendingCount,
    isLoading,
    loadError,
    retryLoad,
    runStepsLength,
    hasCurrentRunStep,
    runProgress,
    runProgressFetching,
    runProgressFetchSucceeded,
    runProgressFetchError,
    registrationEditable,
    refetchRunProgress,
    goBack,
    onOpenPreview,
}: AthleteSessionRunGateProps): React.ReactNode | "ready" {
    const offlineGuidedBlocked =
        !isOnline &&
        !isLoading &&
        runProgress == null &&
        !runProgressFetchSucceeded;

    const progressInitialLoad =
        runProgressFetching && !runProgressFetchSucceeded && !runProgressFetchError;

    if (isLoading) {
        return <AthletePageLoading variant="session-run" />;
    }

    if (offlineGuidedBlocked) {
        return (
            <div className={cn("mx-auto max-w-lg space-y-4 pb-24 pt-4", ATHLETE_PAGE_X)}>
                <OfflineSessionBadge isOnline={isOnline} pendingCount={pendingCount} />
                <div className="rounded-xl border border-border/60 bg-card/80 p-4" role="alert">
                    <p className="text-sm font-medium text-foreground">
                        {ATHLETE_RUN_OFFLINE_RESUME_TITLE}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                        {ATHLETE_RUN_OFFLINE_RESUME_BODY}
                    </p>
                </div>
                <Button
                    variant="primary"
                    className={ATHLETE_PRIMARY_CTA}
                    onClick={refetchRunProgress}
                >
                    {ATHLETE_RUN_OFFLINE_RESUME_RETRY}
                </Button>
                <AthleteBackButton onClick={goBack} />
            </div>
        );
    }

    if (progressInitialLoad) {
        return <AthletePageLoading variant="session-run" />;
    }

    if (runProgressFetchError || loadError) {
        return (
            <AthleteQueryErrorState
                title={ATHLETE_REGISTRATION_PROGRESS_ERROR_TITLE}
                body={ATHLETE_REGISTRATION_PROGRESS_ERROR_BODY}
                onRetry={() => {
                    if (runProgressFetchError) refetchRunProgress();
                    if (loadError) retryLoad();
                }}
                onBack={onOpenPreview}
                backLabel={ATHLETE_QUERY_ERROR_COPY.runBack}
            />
        );
    }

    if (registrationEditable === false) {
        return <AthletePageLoading variant="session-run" />;
    }

    if (runStepsLength === 0) {
        return (
            <div className="space-y-4 px-4 pb-24 pt-4">
                <OfflineSessionBadge isOnline={isOnline} pendingCount={pendingCount} />
                <p className="text-sm text-muted-foreground">
                    {isOnline
                        ? "Esta sesión no tiene ejercicios configurados todavía."
                        : "Sin conexión y sin datos guardados de esta sesión. Conéctate para cargarla."}
                </p>
                <AthleteBackButton onClick={goBack} />
            </div>
        );
    }

    if (!hasCurrentRunStep) {
        return null;
    }

    return "ready";
}
