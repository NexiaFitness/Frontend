/**
 * OrgHomeView.tsx — Inicio del portal: las cinco cifras del dashboard.
 * Contexto: F1-P5b. Cristal y esqueleto. Sin cola y sin las cifras de CF2.
 * Notas de mantenimiento: el tono es neutro porque un conteo no dice si va bien.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { Calendar, ClipboardList, Play, UserRound, Users, type LucideIcon } from "lucide-react";
import type { OrgDashboardMetrics } from "@nexia/shared";
import { NexiaKpiCard } from "@/components/ui/cards/NexiaKpiCard";
import { ResourceQueryState } from "@/components/ui/feedback";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { OrgPortalHeader } from "./OrgPortalHeader";
import {
    ORG_HOME_METRICS,
    ORG_HOME_TITLE,
    ORG_PORTAL_KPI_GRID,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_STACK,
} from "./organizationPortalPresentation";

const METRIC_ICONS: Record<(typeof ORG_HOME_METRICS)[number]["key"], LucideIcon> = {
    total_trainers: UserRound,
    total_clients: Users,
    total_training_plans: ClipboardList,
    total_training_sessions: Play,
    total_standalone_sessions: Calendar,
};

export interface OrgHomeViewProps {
    orgName: string;
    metrics?: OrgDashboardMetrics;
    status: OrgQueryStatus;
    error: unknown;
    onRetry: () => void;
}

export const OrgHomeView: React.FC<OrgHomeViewProps> = ({ orgName, metrics, status, error, onRetry }) => (
    <div className={ORG_PORTAL_PAGE}>
        <div className={ORG_PORTAL_STACK}>
            <OrgPortalHeader title={ORG_HOME_TITLE} subtitle={orgName} />
            {status === "error" ? (
                <ResourceQueryState error={error} resource="generic" onRetry={onRetry} />
            ) : (
                <div className={ORG_PORTAL_KPI_GRID}>
                    {status === "loading" || metrics == null
                        ? ORG_HOME_METRICS.map((metric) => <NexiaSkeletonCard key={metric.key} />)
                        : ORG_HOME_METRICS.map((metric) => (
                              <NexiaKpiCard
                                  key={metric.key}
                                  label={metric.label}
                                  value={String(metrics[metric.key])}
                                  icon={METRIC_ICONS[metric.key]}
                              />
                          ))}
                </div>
            )}
        </div>
    </div>
);
