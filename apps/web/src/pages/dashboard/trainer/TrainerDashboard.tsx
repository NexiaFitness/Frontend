/**
 * TrainerDashboard.tsx — Panel principal del entrenador (premium).
 *
 * Doc: DESIGN_PREMIUM.md · trainerDashboardPresentation.ts
 * Bajo lg el DOM es atención → hoy → clientes → KPI. En lg+ la rejilla
 * recupera el orden de escritorio. Hoy incluye citas en todos los anchos.
 */

import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Users, TrendingUp, Smile, ClipboardCheck } from "lucide-react";
import { CompleteProfileBanner, EmailVerificationBanner, GreetingHeader } from "@/components/dashboard/shared";
import { CompleteProfileModal } from "@/components/dashboard/modals";
import {
    KPICard,
    PriorityAlertsWidget,
    TodaySessionsWidget,
    ClientListWidget,
    BillingWidget,
    RecentActivityWidget,
} from "@/components/dashboard/trainer/widgets";
import {
    TRAINER_DASHBOARD_COPY,
    TRAINER_DASHBOARD_ERROR,
    TRAINER_DASHBOARD_ERROR_TEXT,
    TRAINER_DASHBOARD_GLOW,
    TRAINER_DASHBOARD_HOME,
    TRAINER_DASHBOARD_HOME_ACTIVITY,
    TRAINER_DASHBOARD_HOME_ALERTS,
    TRAINER_DASHBOARD_HOME_BILLING,
    TRAINER_DASHBOARD_HOME_CLIENTS,
    TRAINER_DASHBOARD_HOME_ERROR,
    TRAINER_DASHBOARD_HOME_KPI,
    TRAINER_DASHBOARD_HOME_TODAY,
    TRAINER_DASHBOARD_KPI_GRID,
    TRAINER_DASHBOARD_PAGE,
    TRAINER_DASHBOARD_STACK,
    trainerDashboardAdherenceValue,
    trainerDashboardSatisfactionValue,
    trainerDashboardTrendLabel,
} from "@/components/dashboard/trainer/trainerDashboardPresentation";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    useClientStats,
    useCompleteProfileModal,
    useClientImprovement,
    useClientSatisfaction,
    usePlanAdherence,
} from "@nexia/shared";
import { baseApi } from "@nexia/shared/api/baseApi";
import type { RootState, AppDispatch } from "@nexia/shared/store";
import { cn } from "@/lib/utils";

export const TrainerDashboard: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

    const {
        getTotalClients,
        isLoading: isLoadingStats,
        isError: isErrorStats,
    } = useClientStats();

    const clientImprovement = useClientImprovement();
    const clientSatisfaction = useClientSatisfaction();
    const planAdherence = usePlanAdherence();

    const [showCompleteProfileModal, setShowCompleteProfileModal] = useState(false);
    const { isProfileComplete } = useCompleteProfileModal();

    useEffect(() => {
        if (!isAuthenticated) {
            dispatch(baseApi.util.resetApiState());
        }
    }, [isAuthenticated, dispatch]);

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className={cn(TRAINER_DASHBOARD_PAGE, "relative")}>
            <div className={TRAINER_DASHBOARD_GLOW} aria-hidden />

            <div className={TRAINER_DASHBOARD_STACK}>
                <GreetingHeader userName={user?.nombre} />

                <EmailVerificationBanner user={user} />
                <CompleteProfileBanner user={user} isProfileComplete={isProfileComplete} />

                <div className={TRAINER_DASHBOARD_HOME}>
                    <div className={TRAINER_DASHBOARD_HOME_ALERTS}>
                        <PriorityAlertsWidget />
                    </div>

                    <div className={TRAINER_DASHBOARD_HOME_TODAY}>
                        <TodaySessionsWidget />
                    </div>

                    <div className={TRAINER_DASHBOARD_HOME_CLIENTS}>
                        <ClientListWidget />
                    </div>

                    <div className={TRAINER_DASHBOARD_HOME_KPI}>
                        <div className={TRAINER_DASHBOARD_KPI_GRID}>
                            <KPICard
                                value={getTotalClients()}
                                trend=""
                                label="Total de Clientes"
                                description="en el contexto activo"
                                icon={Users}
                                color="primary"
                                isLoading={isLoadingStats}
                            />
                            <KPICard
                                value={clientImprovement.value}
                                trend={trainerDashboardTrendLabel(clientImprovement.trend)}
                                label={clientImprovement.label}
                                description={clientImprovement.description}
                                icon={TrendingUp}
                                color="success"
                                isLoading={clientImprovement.isLoading}
                            />
                            <KPICard
                                value={trainerDashboardSatisfactionValue(
                                    clientSatisfaction.rating,
                                    clientSatisfaction.periodReady,
                                )}
                                trend={
                                    clientSatisfaction.periodReady
                                        ? trainerDashboardTrendLabel(clientSatisfaction.trend)
                                        : ""
                                }
                                label="Satisfacción del Cliente"
                                description={TRAINER_DASHBOARD_COPY.window28}
                                icon={Smile}
                                color="info"
                                isLoading={clientSatisfaction.isLoading}
                            />
                            <KPICard
                                value={trainerDashboardAdherenceValue(planAdherence.value, planAdherence.status)}
                                trend={trainerDashboardTrendLabel(planAdherence.trend)}
                                label="Adherencia al Plan"
                                description={TRAINER_DASHBOARD_COPY.window28}
                                icon={ClipboardCheck}
                                color="primary"
                                isLoading={planAdherence.isLoading}
                            />
                        </div>
                    </div>

                    {isErrorStats ? (
                        <div className={cn(TRAINER_DASHBOARD_ERROR, TRAINER_DASHBOARD_HOME_ERROR)}>
                            <NexiaGlassAccentRim />
                            <p className={TRAINER_DASHBOARD_ERROR_TEXT}>{TRAINER_DASHBOARD_COPY.statsError}</p>
                        </div>
                    ) : null}

                    <div className={TRAINER_DASHBOARD_HOME_ACTIVITY}>
                        <RecentActivityWidget />
                    </div>

                    <div className={TRAINER_DASHBOARD_HOME_BILLING}>
                        <BillingWidget />
                    </div>
                </div>
            </div>

            <CompleteProfileModal
                isOpen={showCompleteProfileModal}
                onClose={() => setShowCompleteProfileModal(false)}
            />
        </div>
    );
};
