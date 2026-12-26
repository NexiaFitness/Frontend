/**
 * TrainingPlanDetailPanel.tsx — Contenido del panel lateral de detalle de plan
 *
 * Contexto:
 * - U4 paso 1.5: se muestra dentro del SidePanel cuando "Ver plan" desde ClientPlansSection
 * - Reutiliza SessionsTab, PlanningTab, MilestonesTab, ChartsTab
 * - Sin tab "Volver al Cliente" (el cierre del drawer es el retorno)
 *
 * Responsabilidades:
 * - Cargar datos del plan con RTK Query
 * - Header compacto: nombre del plan y botón Cerrar (única salida del panel)
 * - Tabs: Sesiones, Planificación, Hitos, Analítica
 *
 * @author Frontend Team
 * @since U4 paso 1.5
 */

import React, { useState, Suspense, lazy } from "react";
import { useGetTrainingPlanQuery } from "@nexia/shared/api/trainingPlansApi";
import { Button } from "@/components/ui/buttons";
import { LoadingSpinner } from "@/components/ui/feedback";
import { ResourceQueryState } from "@/components/ui/feedback/ResourceQueryState";
import { extractHttpStatus } from "@/components/ui/feedback/resourceQueryStateContract";
import { PLATFORM_PAGE_TITLE_H1 } from "@/components/ui/surface/platformPremiumPresentation";
import {
    MilestonesTab,
    SessionsTab,
    PlanPeriodizationSection,
} from "@/components/trainingPlans";
import { toActivePlanDisplay } from "@/components/trainingPlans/periodization/planningShellUtils";

const ChartsTab = lazy(() =>
    import("@/components/trainingPlans").then((module) => ({
        default: module.ChartsTab,
    }))
);

type TabId = "sessions" | "planning" | "milestones" | "analytics";

const TABS: { id: TabId; label: string }[] = [
    { id: "sessions", label: "Sesiones" },
    { id: "planning", label: "Planificación" },
    { id: "milestones", label: "Hitos" },
    { id: "analytics", label: "Analítica" },
];

export interface TrainingPlanDetailPanelProps {
    planId: number;
    clientId: number;
    onClose: () => void;
}

export const TrainingPlanDetailPanel: React.FC<TrainingPlanDetailPanelProps> = ({
    planId,
    clientId,
    onClose,
}) => {
    const [activeTab, setActiveTab] = useState<TabId>("sessions");

    const { data: plan, isLoading, isError, error, refetch } = useGetTrainingPlanQuery(planId, {
        skip: !planId || isNaN(planId),
    });

    if (isLoading) {
        return (
            <div className="flex flex-1 items-center justify-center p-6">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (isError || !plan) {
        const kindStatus = extractHttpStatus(error);
        const isMissing = kindStatus === 404 || error == null;
        return (
            <ResourceQueryState
                error={error ?? { status: 404 }}
                resource="plan"
                onRetry={() => refetch()}
                primaryAction={
                    isMissing ? (
                        <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            className="min-h-touch-athlete w-full"
                            onClick={onClose}
                        >
                            Cerrar
                        </Button>
                    ) : undefined
                }
            />
        );
    }

    const renderTabContent = () => {
        switch (activeTab) {
            case "sessions":
                return <SessionsTab planId={planId} />;
            case "planning":
                return (
                    <PlanPeriodizationSection
                        planId={planId}
                        clientId={clientId}
                        planStartDate={plan.start_date}
                        planEndDate={plan.end_date}
                        activePlan={toActivePlanDisplay(plan)}
                        planGoalForRecommendations={plan.goal}
                    />
                );
            case "milestones":
                return <MilestonesTab planId={planId} />;
            case "analytics":
                return (
                    <Suspense fallback={<LoadingSpinner size="lg" />}>
                        <ChartsTab
                            planId={planId}
                            planStartDate={plan.start_date}
                            planEndDate={plan.end_date}
                            onGoToPlanningTab={() => setActiveTab("planning")}
                        />
                    </Suspense>
                );
            default:
                return null;
        }
    };

    return (
        <div className="flex h-full flex-col overflow-hidden">
            {/* Header: título + Cerrar */}
            <div className="shrink-0 border-b border-border bg-card px-4 py-3 sm:px-6">
                <div className="flex items-start justify-between gap-3">
                    <h2
                        className={`min-w-0 ${PLATFORM_PAGE_TITLE_H1}`}
                        id="plan-detail-panel-title"
                    >
                        {plan.name}
                    </h2>
                    <Button
                        variant="ghost-primary"
                        size="sm"
                        onClick={onClose}
                        className="shrink-0"
                        aria-label="Cerrar panel"
                    >
                        Cerrar
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <div className="shrink-0 border-b border-border bg-surface px-4 py-2 sm:px-6">
                <nav
                    className="flex gap-2 overflow-x-auto"
                    aria-label="Tabs del plan"
                >
                    {TABS.map((tab) => {
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`
                                    shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition-colors
                                    ${isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                    }
                                `}
                                aria-current={isActive ? "page" : undefined}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                {renderTabContent()}
            </div>
        </div>
    );
};
