/**
 * ClientOverviewLoadBridge.tsx — Últimas cargas, máximo 2 señales (UX-OVERVIEW v2 F2).
 */

import React from "react";
import { Link } from "react-router-dom";
import { Activity, AlertTriangle, Info } from "lucide-react";
import type {
    ClientLoadInsights,
    ClientLoadSignal,
} from "@nexia/shared/types/clientLoadInsights";
import { LoadingSpinner } from "@/components/ui/feedback";
import { ClientOverviewQueryError } from "./ClientOverviewQueryError";
import {
    OVERVIEW_ACTIVITY_LABELS,
    OVERVIEW_HOVER_CARD,
    OVERVIEW_QUERY_ERROR,
    OVERVIEW_SECTION_SHELL,
    clientTabPath,
    formatOverviewRecentLoad,
} from "./clientOverviewPresentation";
import { PLATFORM_LINK_PRIMARY } from "@/components/ui/surface/platformPremiumPresentation";
import { TYPOGRAPHY } from "@/utils/typography";
import { cn } from "@/lib/utils";

const MAX_SIGNALS = 2;

export interface ClientOverviewLoadBridgeProps {
    clientId: number;
    loadInsights: ClientLoadInsights | null | undefined;
    isLoading?: boolean;
    isError?: boolean;
    onRetry?: () => void;
}

function SignalIcon({ signal }: { signal: ClientLoadSignal }) {
    if (signal.severity === "warning") {
        return <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />;
    }
    return <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />;
}

export const ClientOverviewLoadBridge: React.FC<ClientOverviewLoadBridgeProps> = ({
    clientId,
    loadInsights,
    isLoading = false,
    isError = false,
    onRetry,
}) => {
    if (isLoading) {
        return (
            <div
                className={cn(OVERVIEW_SECTION_SHELL, "flex items-center justify-center py-10")}
                data-testid="client-overview-load-bridge"
            >
                <LoadingSpinner size="md" />
            </div>
        );
    }

    if (isError) {
        return (
            <ClientOverviewQueryError
                testId="client-overview-load-bridge"
                message={OVERVIEW_QUERY_ERROR.loadBridge}
                onRetry={() => onRetry?.()}
            />
        );
    }

    if (!loadInsights) {
        return null;
    }

    const signals = loadInsights.signals.slice(0, MAX_SIGNALS);
    const hasSignals = signals.length > 0;
    const recentLoads = loadInsights.recent_loads.slice(0, MAX_SIGNALS);
    const gymHistoryHref = clientTabPath(clientId, "progress", { subtab: "performance" });

    if (!hasSignals && recentLoads.length === 0) {
        return (
            <div className={OVERVIEW_SECTION_SHELL} data-testid="client-overview-load-bridge">
                <div className="flex items-center gap-2">
                    <Activity className="size-5 text-muted-foreground" aria-hidden />
                    <h4 className={`${TYPOGRAPHY.dashboardViewHeading} text-foreground`}>
                        {OVERVIEW_ACTIVITY_LABELS.loadBridge}
                    </h4>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                    {OVERVIEW_ACTIVITY_LABELS.loadEmpty}
                </p>
            </div>
        );
    }

    if (!hasSignals) {
        return (
            <div
                className={cn(OVERVIEW_SECTION_SHELL, OVERVIEW_HOVER_CARD, "h-full space-y-4")}
                data-testid="client-overview-load-bridge"
            >
                <div className="flex items-center gap-2">
                    <Activity className="size-5 text-primary" aria-hidden />
                    <h4 className={`${TYPOGRAPHY.dashboardViewHeading} text-foreground`}>
                        {OVERVIEW_ACTIVITY_LABELS.loadBridge}
                    </h4>
                </div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {OVERVIEW_ACTIVITY_LABELS.loadRecent}
                </p>
                <ul className="space-y-2">
                    {recentLoads.map((load) => (
                        <li
                            key={`${load.exercise_id}-${load.performed_at}`}
                            className="rounded-md border border-border bg-muted/30 p-3"
                        >
                            <p className="text-sm font-medium text-foreground">
                                {formatOverviewRecentLoad(load)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {new Date(`${load.performed_at}T12:00:00`).toLocaleDateString(
                                    "es-ES",
                                    { day: "numeric", month: "short" },
                                )}
                            </p>
                        </li>
                    ))}
                </ul>
                <Link to={gymHistoryHref} className={PLATFORM_LINK_PRIMARY}>
                    {OVERVIEW_ACTIVITY_LABELS.gymHistoryLink}
                </Link>
            </div>
        );
    }

    return (
        <div
            className={cn(OVERVIEW_SECTION_SHELL, OVERVIEW_HOVER_CARD, "h-full space-y-4")}
            data-testid="client-overview-load-bridge"
        >
            <div className="flex items-center gap-2">
                <Activity className="size-5 text-primary" aria-hidden />
                <h4 className={`${TYPOGRAPHY.dashboardViewHeading} text-foreground`}>
                    {OVERVIEW_ACTIVITY_LABELS.loadBridge}
                </h4>
            </div>

            <ul className="space-y-2">
                {signals.map((signal) => (
                    <li
                        key={`${signal.signal_type}-${signal.exercise_id}`}
                        className={cn(
                            "flex items-start gap-2 rounded-md border border-border bg-muted/30 p-3",
                            signal.severity === "warning" &&
                                "border-l-[3px] border-l-warning",
                            signal.severity !== "warning" &&
                                "border-l-[3px] border-l-primary bg-primary/10",
                        )}
                    >
                        <SignalIcon signal={signal} />
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground">
                                {signal.exercise_name}
                            </p>
                            <p className="text-sm text-muted-foreground">{signal.message}</p>
                        </div>
                    </li>
                ))}
            </ul>

            <Link to={gymHistoryHref} className={PLATFORM_LINK_PRIMARY}>
                {OVERVIEW_ACTIVITY_LABELS.gymHistoryLink}
            </Link>
        </div>
    );
};
