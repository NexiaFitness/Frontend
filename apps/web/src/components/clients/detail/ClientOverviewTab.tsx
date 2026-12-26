/**
 * ClientOverviewTab.tsx — Tab Resumen (ficha cliente).
 *
 * Orden canónico (paridad main / producción): KPIs → Acción → Comunicación →
 * Recomendaciones → Actividad → Relación. No reordenar sin petición explícita del usuario.
 * Preferencias y Observaciones van justo después de los KPIs, en todos los tamaños.
 */

import React, { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import type { Client } from "@nexia/shared/types/client";
import type { ServiceStatus } from "@nexia/shared/types/clientRelationship";
import type { TrainingPlan } from "@nexia/shared/types/training";
import { LoadingSpinner } from "@/components/ui/feedback/LoadingSpinner";
import { WARNING_NOTICE_SURFACE_CLASS } from "@/components/ui/feedback/alertPresentation";
import { useClientOverviewPulse } from "@/hooks/clients/useClientOverviewPulse";
import { ClientAthleteCommsSection } from "./ClientAthleteCommsSection";
import { ClientOverviewKpiRow } from "./ClientOverviewKpiRow";
import { ClientOverviewLastSessionCard } from "./ClientOverviewLastSessionCard";
import { ClientOverviewLoadBridge } from "./ClientOverviewLoadBridge";
import { ClientOverviewWeeklyLoadCard } from "./ClientOverviewWeeklyLoadCard";
import { ClientOverviewRelationCollapsible } from "./ClientOverviewRelationCollapsible";
import { ClientOverviewTopSection } from "./ClientOverviewTopSection";
import { ClientFileObservations } from "./ClientFileObservations";
import { ClientFilePreferences } from "./ClientFilePreferences";
import { CLIENT_OVERVIEW_PROFILE } from "./clientHeaderPresentation";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import { RecommendationsCards } from "./RecommendationsCards";
import { OVERVIEW_ZONE_TITLES } from "./clientOverviewPresentation";
import { TYPOGRAPHY } from "@/utils/typography";

interface ClientOverviewTabProps {
    client: Client;
    clientId: number;
    trainingPlans?: TrainingPlan[];
    isLoadingPlans?: boolean;
    onPlanificar?: () => void;
    onViewPlan?: (planId: number) => void;
    serviceStatus?: ServiceStatus;
    onSaveQuickNote?: (text: string) => Promise<boolean>;
    isSavingQuickNote?: boolean;
    quickNoteOpen: boolean;
    quickNoteDraft: string;
    onQuickNoteDraftChange: (text: string) => void;
    onToggleQuickNote: () => void;
    onCloseQuickNote: () => void;
}

export const ClientOverviewTab: React.FC<ClientOverviewTabProps> = ({
    client,
    clientId,
    trainingPlans = [],
    isLoadingPlans = false,
    onPlanificar,
    onViewPlan,
    serviceStatus,
    onSaveQuickNote,
    isSavingQuickNote = false,
    quickNoteOpen,
    quickNoteDraft,
    onQuickNoteDraftChange,
    onToggleQuickNote,
    onCloseQuickNote,
}) => {
    const isLg = useIsLgViewport();
    const [searchParams] = useSearchParams();
    const alertsSectionRef = useRef<HTMLDivElement>(null);
    const commsSectionRef = useRef<HTMLDivElement>(null);
    const isValidClientId = clientId > 0;

    const vm = useClientOverviewPulse({
        clientId,
        client,
        trainingPlans,
        isLoadingPlans,
        enabled: isValidClientId,
    });

    const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>) => {
        let attempts = 0;
        let timerId: ReturnType<typeof setTimeout>;

        const tryScroll = () => {
            if (ref.current) {
                ref.current.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
                return;
            }
            if (attempts < 20) {
                attempts += 1;
                timerId = setTimeout(tryScroll, 100);
            }
        };

        timerId = setTimeout(tryScroll, 100);
        return () => clearTimeout(timerId);
    };

    useEffect(() => {
        const focus = searchParams.get("focus");
        if (focus === "alerts") return scrollToSection(alertsSectionRef);
        if (focus === "comms") return scrollToSection(commsSectionRef);
        return undefined;
    }, [searchParams]);

    if (!isValidClientId) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <p className="text-muted-foreground">ID de cliente inválido</p>
            </div>
        );
    }

    if (vm.isLoading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    return (
        <>
            <h2 className="sr-only">{OVERVIEW_ZONE_TITLES.pageTitle}</h2>
            <section className="space-y-8">
                <ClientOverviewKpiRow
                    chips={vm.statChips}
                    loadingFlags={vm.loadingFlags}
                    errorFlags={vm.errorFlags}
                    onRetryChip={vm.retryChip}
                />

                <div className={CLIENT_OVERVIEW_PROFILE}>
                    <ClientFilePreferences
                        client={client}
                        serviceStatus={serviceStatus}
                        compact={!isLg}
                    />
                    <ClientFileObservations
                        client={client}
                        compact={!isLg}
                        onSaveQuickNote={onSaveQuickNote}
                        isSavingQuickNote={isSavingQuickNote}
                        quickNoteOpen={quickNoteOpen}
                        quickNoteDraft={quickNoteDraft}
                        onQuickNoteDraftChange={onQuickNoteDraftChange}
                        onToggleQuickNote={onToggleQuickNote}
                        onCloseQuickNote={onCloseQuickNote}
                    />
                </div>

                <ClientOverviewWeeklyLoadCard
                    weeklySummary={vm.weeklyPlanSummary ?? undefined}
                    isLoading={vm.loadingFlags.weeklyLoad}
                    isError={vm.errorFlags.weeklyLoad}
                    onRetry={vm.retryWeeklyLoad}
                />

                <ClientOverviewTopSection
                    clientId={clientId}
                    plan={vm.planCompact}
                    isLoadingPlans={isLoadingPlans}
                    isPlanError={vm.errorFlags.activePlan}
                    onRetryPlan={vm.retryActivePlan}
                    alertsSectionRef={alertsSectionRef}
                    planAlignedWithObjective={vm.recommendationsMode === "compact_ok"}
                    onPlanificar={onPlanificar}
                    onViewPlan={onViewPlan}
                />

                <div ref={commsSectionRef}>
                    <ClientAthleteCommsSection clientId={clientId} />
                </div>

                {vm.recommendationsMode === "incomplete" && (
                    <div className={`rounded-lg border p-5 ${WARNING_NOTICE_SURFACE_CLASS}`}>
                        <RecommendationsCards clientId={vm.recommendationsClientId} />
                    </div>
                )}

                {vm.recommendationsMode === "compact_ok" && (
                    <section>
                        <h3 className={`${TYPOGRAPHY.dashboardViewHeading} mb-1 text-foreground`}>
                            {OVERVIEW_ZONE_TITLES.trainingProfile}
                        </h3>
                        <p className="mb-4 text-xs text-muted-foreground">
                            {OVERVIEW_ZONE_TITLES.trainingProfileHint}
                        </p>
                        <RecommendationsCards clientId={vm.recommendationsClientId} />
                    </section>
                )}

                <section data-testid="client-overview-activity">
                    <h3 className={`${TYPOGRAPHY.dashboardViewHeading} mb-4 text-foreground`}>
                        {OVERVIEW_ZONE_TITLES.activity}
                    </h3>
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        <ClientOverviewLastSessionCard
                            clientId={clientId}
                            session={vm.lastCompletedSession}
                            isLoading={vm.loadingFlags.sessions}
                            isError={vm.errorFlags.sessions}
                            onRetry={vm.retrySessions}
                        />
                        <ClientOverviewLoadBridge
                            clientId={clientId}
                            loadInsights={vm.loadInsights}
                            isLoading={vm.loadingFlags.loadInsights}
                            isError={vm.errorFlags.loadInsights}
                            onRetry={vm.retryLoadInsights}
                        />
                    </div>
                </section>

                {vm.showRelationBlock && (
                    <ClientOverviewRelationCollapsible
                        habitInsights={vm.habitInsights}
                        lastRating={vm.lastRating}
                        isError={vm.errorFlags.habits || vm.errorFlags.ratings}
                        onRetry={vm.retryRelation}
                    />
                )}
            </section>
        </>
    );
};
