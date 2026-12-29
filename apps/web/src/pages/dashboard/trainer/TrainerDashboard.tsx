/**
 * TrainerDashboard.tsx — Panel principal del entrenador (premium).
 *
 * Doc: DESIGN_PREMIUM.md · trainerDashboardPresentation.ts
 * Un solo orden en todos los anchos: cifras, atención y dos columnas (hoy y clientes; actividad
 * y facturación) que en el móvil se apilan. Las alturas no se igualan: ver trainerHomePresentation.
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
    TRAINER_DASHBOARD_PAGE,
    TRAINER_DASHBOARD_STACK,
    trainerDashboardAdherenceValue,
    trainerDashboardSatisfactionValue,
    trainerDashboardTrendLabel,
} from "@/components/dashboard/trainer/trainerDashboardPresentation";
import {
    TRAINER_HOME,
    TRAINER_HOME_COLUMN,
    TRAINER_HOME_COLUMNS,
    TRAINER_HOME_COPY,
    TRAINER_HOME_KPI_GRID,
    TRAINER_HOME_LINK,
} from "@/components/dashboard/trainer/trainerHomePresentation";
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
        refetch: refetchStats,
    } = useClientStats();

    const clientImprovement = useClientImprovement();
    const clientSatisfaction = useClientSatisfaction();
    const planAdherence = usePlanAdherence();

    const [showCompleteProfileModal, setShowCompleteProfileModal] = useState(false);
    const { shouldBlock: isProfileIncomplete } = useCompleteProfileModal();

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
                <CompleteProfileBanner user={user} isProfileComplete={!isProfileIncomplete} />

                <div className={TRAINER_HOME}>
                    <div className={TRAINER_HOME_KPI_GRID}>
                        <KPICard
                            compactBelowLg
                            value={getTotalClients()}
                            trend=""
                            label="Total de Clientes"
                            description="en el contexto activo"
                            icon={Users}
                            color="primary"
                            isLoading={isLoadingStats}
                        />
                        <KPICard
                            compactBelowLg
                            value={clientImprovement.value}
                            trend={trainerDashboardTrendLabel(clientImprovement.trend)}
                            label={clientImprovement.label}
                            description={clientImprovement.description}
                            icon={TrendingUp}
                            color="success"
                            isLoading={clientImprovement.isLoading}
                        />
                        <KPICard
                            compactBelowLg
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
                            compactBelowLg
                            value={trainerDashboardAdherenceValue(planAdherence.value, planAdherence.status)}
                            trend={trainerDashboardTrendLabel(planAdherence.trend)}
                            label="Adherencia al Plan"
                            description={TRAINER_DASHBOARD_COPY.window28}
                            icon={ClipboardCheck}
                            color="primary"
                            isLoading={planAdherence.isLoading}
                        />
                    </div>

                    {isErrorStats ? (
                        <div className={TRAINER_DASHBOARD_ERROR} role="alert">
                            <NexiaGlassAccentRim />
                            <p className={TRAINER_DASHBOARD_ERROR_TEXT}>{TRAINER_DASHBOARD_COPY.statsError}</p>
                            <button type="button" className={TRAINER_HOME_LINK} onClick={() => void refetchStats()}>
                                {TRAINER_HOME_COPY.retry}
                            </button>
                        </div>
                    ) : null}

                    <PriorityAlertsWidget />

                    <div className={TRAINER_HOME_COLUMNS}>
                        <div className={TRAINER_HOME_COLUMN}>
                            <TodaySessionsWidget />
                            <ClientListWidget />
                        </div>
                        <div className={TRAINER_HOME_COLUMN}>
                            <RecentActivityWidget />
                            <BillingWidget />
                        </div>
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
