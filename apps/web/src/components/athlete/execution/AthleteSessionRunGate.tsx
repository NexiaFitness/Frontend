/**
 * AthleteSessionRunGate.tsx — Pantallas de espera, error y vacío del guiado.
 * Contexto: AthleteSessionRunPage. Extraído para que la página no supere 600 líneas.
 * Notas: sin red y sin progreso cacheado, el aviso I5 gana al error genérico de fetch;
 * el padre sigue orquestando el paso actual.
 *
 * @author Frontend Team
 * @since v10.4.1
 */

import React from "react";
import { Button } from "@/components/ui/buttons";
import { AthletePageLoading } from "@/components/athlete/AthletePageLoading";
import { AthleteSessionRegistrationAlerts } from "@/components/athlete/sessions/AthleteSessionRegistrationAlerts";
import { OfflineSessionBadge } from "@/components/athlete/OfflineSessionBadge";
import { ATHLETE_PRIMARY_CTA } from "@/components/athlete/account/athleteSettingsPresentation";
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
    onOpenManualLog: () => void;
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
    onOpenManualLog,
}: AthleteSessionRunGateProps): React.ReactNode | "ready" {
    const offlineGuidedBlocked =
        !isOnline &&
        !isLoading &&
        runStepsLength > 0 &&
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
                        Sin conexión para reanudar el guiado
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Conéctate una vez para sincronizar el progreso de esta sesión, o registra
                        manualmente lo que ya hiciste.
                    </p>
                </div>
                <Button variant="primary" className={ATHLETE_PRIMARY_CTA} onClick={onOpenManualLog}>
                    Ir a registro manual
                </Button>
                <Button variant="secondary" onClick={goBack}>
                    Volver
                </Button>
            </div>
        );
    }

    if (progressInitialLoad) {
        return <AthletePageLoading variant="session-run" />;
    }

    if (runProgressFetchError || loadError) {
        return (
            <div className={cn("mx-auto max-w-lg space-y-4 pb-24 pt-4", ATHLETE_PAGE_X)}>
                <AthleteSessionRegistrationAlerts
                    showClosed={false}
                    showProgressError
                    onRetryProgress={() => {
                        if (runProgressFetchError) refetchRunProgress();
                        if (loadError) retryLoad();
                    }}
                />
                <Button variant="secondary" onClick={onOpenPreview}>
                    Volver a la sesión
                </Button>
            </div>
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
                <Button variant="secondary" onClick={goBack}>
                    Volver
                </Button>
            </div>
        );
    }

    if (!hasCurrentRunStep) {
        return null;
    }

    return "ready";
}
