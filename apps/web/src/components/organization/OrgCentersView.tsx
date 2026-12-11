/**
 * OrgCentersView.tsx — Comparativa por centro (bloque 4).
 */

import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import type { SupervisionCenterMetrics, SupervisionCenterRow } from "@nexia/shared";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/buttons/buttonPresentation";
import { NexiaEmptyState, ResourceQueryState } from "@/components/ui/feedback";
import { NexiaDataTable, type NexiaDataTableColumn } from "@/components/ui/table";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useOrgPortalPageHeader } from "@/hooks/organization/useOrgPortalPageHeader";
import { orgCompanySettingsPath, orgCenterHomePath } from "./orgPortalPaths";
import {
    supervisionAttentionFigure,
    supervisionAttentionUrgentFromCenter,
    supervisionComplianceFigure,
    supervisionSatisfactionFigure,
} from "./orgSupervisionCopy";
import {
    orgSupervisionAttentionBadgeVariant,
    orgSupervisionMetricValueClass,
} from "./orgSupervisionMetricPresentation";
import {
    ORG_CENTERS_EMPTY_BODY,
    ORG_CENTERS_EMPTY_SETTINGS,
    ORG_CENTERS_EMPTY_TITLE,
    ORG_CENTERS_TITLE,
    ORG_CENTERS_TOTAL_LABEL,
    orgCenterManagerDisplay,
    orgCenterRowLabel,
} from "./orgCentersPresentation";
import { OrgPortalHeader } from "./OrgPortalHeader";
import { ORG_PORTAL_PAGE, ORG_PORTAL_SECTION, ORG_PORTAL_STACK } from "./organizationPortalPresentation";

export interface OrgCentersViewProps {
    rows: SupervisionCenterRow[];
    totals: SupervisionCenterMetrics | null;
    status: OrgQueryStatus;
    error: unknown;
    onRetry: () => void;
    showSettingsLink: boolean;
}

export const OrgCentersView: React.FC<OrgCentersViewProps> = ({
    rows,
    totals,
    status,
    error,
    onRetry,
    showSettingsLink,
}) => {
    const header = useOrgPortalPageHeader(ORG_CENTERS_TITLE);

    const columns = useMemo<NexiaDataTableColumn<SupervisionCenterRow>[]>(
        () => [
            {
                id: "center",
                header: "Centro",
                priority: 1,
                cell: (row) => {
                    const label = orgCenterRowLabel(row);
                    if (row.gym_name === ORG_CENTERS_TOTAL_LABEL || row.gym_id == null) {
                        return <span className="text-foreground">{label}</span>;
                    }
                    return (
                        <Link to={orgCenterHomePath(row.gym_id)} className="font-medium text-primary hover:underline">
                            {label}
                        </Link>
                    );
                },
            },
            {
                id: "active",
                header: "Activos",
                priority: 2,
                cell: (row) => String(row.active_clients),
            },
            {
                id: "attention",
                header: "Requieren atención",
                priority: 2,
                cell: (row) => {
                    const figure = supervisionAttentionFigure(
                        row.attention_count,
                        supervisionAttentionUrgentFromCenter(row),
                    );
                    if (row.attention_count > 0) {
                        return (
                            <Badge variant={orgSupervisionAttentionBadgeVariant(figure.tone)}>
                                {figure.value}
                            </Badge>
                        );
                    }
                    return <span className={orgSupervisionMetricValueClass(figure.tone)}>{figure.value}</span>;
                },
            },
            {
                id: "compliance",
                header: "Cumplimiento 28 días",
                priority: 2,
                cell: (row) => {
                    const figure = supervisionComplianceFigure(row, {
                        emptyLabel: "—",
                        tableInsufficient: true,
                    });
                    return <span className={orgSupervisionMetricValueClass(figure.tone)}>{figure.value}</span>;
                },
            },
            {
                id: "satisfaction",
                header: "Satisfacción 28 días",
                priority: 3,
                cell: (row) => {
                    const figure = supervisionSatisfactionFigure(row, "—");
                    return <span className={orgSupervisionMetricValueClass(figure.tone)}>{figure.value}</span>;
                },
            },
            {
                id: "manager",
                header: "Responsable",
                priority: 2,
                cell: (row) => {
                    if (row.gym_name === ORG_CENTERS_TOTAL_LABEL || row.gym_id == null) {
                        return <span className="text-muted-foreground">—</span>;
                    }
                    const { label, title } = orgCenterManagerDisplay(row.managers);
                    return (
                        <span
                            className={row.managers.length === 0 ? "text-muted-foreground" : undefined}
                            title={title}
                        >
                            {label}
                        </span>
                    );
                },
            },
        ],
        [],
    );

    const tableRows: SupervisionCenterRow[] =
        totals != null
            ? [
                  ...rows,
                  {
                      ...totals,
                      gym_id: null,
                      gym_name: ORG_CENTERS_TOTAL_LABEL,
                      managers: [],
                  },
              ]
            : rows;

    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <OrgPortalHeader eyebrow={header.eyebrow} title={header.title} subtitle={header.subtitle} />
                {status === "error" ? (
                    <ResourceQueryState error={error} resource="generic" onRetry={onRetry} />
                ) : status !== "ready" ? (
                    <NexiaSkeletonCard />
                ) : rows.length === 0 && totals == null ? (
                    <NexiaEmptyState
                        title={ORG_CENTERS_EMPTY_TITLE}
                        description={ORG_CENTERS_EMPTY_BODY}
                        action={
                            showSettingsLink ? (
                                <Link to={orgCompanySettingsPath()} className={buttonClass("primary", "sm")}>
                                    {ORG_CENTERS_EMPTY_SETTINGS}
                                </Link>
                            ) : undefined
                        }
                    />
                ) : (
                    <section className={ORG_PORTAL_SECTION}>
                        <NexiaDataTable
                            caption={ORG_CENTERS_TITLE}
                            columns={columns}
                            rows={tableRows}
                            getRowKey={(row) =>
                                row.gym_name === ORG_CENTERS_TOTAL_LABEL
                                    ? "total"
                                    : String(row.gym_id ?? "unassigned")
                            }
                            getRowLabel={(row) => orgCenterRowLabel(row)}
                            status="ready"
                        />
                    </section>
                )}
            </div>
        </div>
    );
};