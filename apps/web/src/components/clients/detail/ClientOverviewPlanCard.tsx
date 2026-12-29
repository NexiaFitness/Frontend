/**
 * ClientOverviewPlanCard.tsx — Tarjeta de plan activo / empty (pareja visual con alertas).
 */

import React from "react";
import { useNavigateClientFileHref } from "@/hooks/useClientFileNavigate";
import { CalendarRange, ChevronRight } from "lucide-react";
import { ClientNoActivePlanEmpty } from "./ClientNoActivePlanEmpty";
import { Badge } from "@/components/ui/Badge";
import { LoadingSpinner } from "@/components/ui/feedback";
import type { OverviewPlanCompact } from "@/hooks/clients/clientOverviewPulse.types";
import { ClientOverviewQueryError } from "./ClientOverviewQueryError";
import {
    OVERVIEW_ACTION_CARD,
    OVERVIEW_QUERY_ERROR,
    OVERVIEW_ZONE_TITLES,
    clientTabPath,
} from "./clientOverviewPresentation";
import { TYPOGRAPHY } from "@/utils/typography";
import { cn } from "@/lib/utils";

export interface ClientOverviewPlanCardProps {
    clientId: number;
    plan: OverviewPlanCompact;
    isLoading?: boolean;
    isError?: boolean;
    onRetry?: () => void;
    embedded?: boolean;
    /** En Resumen, junto a las alertas: misma altura mínima. */
    paired?: boolean;
    planAlignedWithObjective?: boolean;
    onPlanificar?: () => void;
    onViewPlan?: (planId: number) => void;
}

export const ClientOverviewPlanCard: React.FC<ClientOverviewPlanCardProps> = ({
    clientId,
    plan,
    isLoading = false,
    isError = false,
    onRetry,
    embedded = false,
    paired = false,
    planAlignedWithObjective = false,
    onPlanificar,
    onViewPlan,
}) => {
    const navigateClientFile = useNavigateClientFileHref();
    const shell = cn(
        OVERVIEW_ACTION_CARD,
        embedded && "h-full",
        paired && "min-h-[280px]",
        plan.kind !== "none" && "border-primary/30",
    );

    if (isLoading) {
        return (
            <div className={cn(shell, "flex items-center justify-center")}>
                <LoadingSpinner size="md" />
            </div>
        );
    }

    if (isError) {
        return (
            <ClientOverviewQueryError
                testId="client-overview-plan-error"
                message={OVERVIEW_QUERY_ERROR.plan}
                onRetry={() => onRetry?.()}
                className={cn(embedded && "h-full", paired && "min-h-[280px]")}
            />
        );
    }

    if (plan.kind === "none") {
        return (
            <ClientNoActivePlanEmpty
                onPlanificar={onPlanificar}
                className={cn(embedded && "h-full justify-center", paired && "min-h-[280px]")}
                testId="client-overview-plan-empty"
            />
        );
    }

    const openPlanning = () => {
        if (plan.activePlanId == null) return;
        if (onViewPlan) {
            onViewPlan(plan.activePlanId);
        } else {
            navigateClientFile(clientTabPath(clientId, "planning", { plan: String(plan.activePlanId) }));
        }
    };

    return (
        <button
            type="button"
            data-testid="client-overview-plan-banner"
            onClick={openPlanning}
            className={cn(
                shell,
                "w-full text-left transition-all duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_0_20px_hsl(var(--primary)/0.15)]",
            )}
        >
            <div className="flex h-full flex-col justify-between gap-4">
                <div className="flex items-start gap-3">
                    <div className="shrink-0 rounded-lg bg-primary/20 p-2.5 text-primary">
                        <CalendarRange className="size-5" aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className={TYPOGRAPHY.labelSmall}>
                                {OVERVIEW_ZONE_TITLES.planActive}
                            </p>
                            {plan.activePlanStatus && (
                                <Badge
                                    variant={
                                        plan.activePlanStatus.key === "future"
                                            ? "subtle"
                                            : "subtle-success"
                                    }
                                >
                                    {plan.activePlanStatus.label}
                                </Badge>
                            )}
                            {planAlignedWithObjective && (
                                <Badge variant="subtle-secondary">
                                    {OVERVIEW_ZONE_TITLES.planAlignedBadge}
                                </Badge>
                            )}
                            {plan.kind === "multiple" && plan.planCount != null && (
                                <Badge variant="subtle-secondary">{plan.planCount} planes</Badge>
                            )}
                        </div>
                        <p className="mt-2 text-lg font-semibold text-foreground">
                            {plan.activePlanName}
                        </p>
                        {plan.activePlanDateRange && (
                            <p className="mt-1 text-sm text-muted-foreground">
                                {plan.activePlanDateRange}
                            </p>
                        )}
                    </div>
                    <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                </div>
                <p className="text-xs text-muted-foreground">
                    Abre el detalle en la pestaña Planificación
                </p>
            </div>
        </button>
    );
};
