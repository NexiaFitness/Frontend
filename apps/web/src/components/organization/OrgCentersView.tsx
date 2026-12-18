/**
 * OrgCentersView.tsx — Directorio operativo de centros (spec 19 §3.6).
 */

import React, { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { SupervisionCenterMetrics, SupervisionCenterRow } from "@nexia/shared";
import { buttonClass } from "@/components/ui/buttons/buttonPresentation";
import { NexiaEmptyState, ResourceQueryState } from "@/components/ui/feedback";
import {
    NexiaDataTable,
    type NexiaDataTableColumn,
    type NexiaDataTableSort,
    type NexiaSortDirection,
} from "@/components/ui/table";
import { sortNexiaDataTableRows } from "@/components/ui/table/nexiaDataTableParts";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useOrgPortalPageHeader } from "@/hooks/organization/useOrgPortalPageHeader";
import { orgCompanySettingsPath, orgCenterHomePath } from "./orgPortalPaths";
import { orgSupervisionMetricValueClass } from "./orgSupervisionMetricPresentation";
import {
    centerAttentionCountCell,
    centerInactive14dCell,
    centerWithoutTrainerCell,
    ORG_CENTERS_COL_ATTENTION,
    ORG_CENTERS_COL_CLIENTS,
    ORG_CENTERS_COL_INACTIVE_14D,
    ORG_CENTERS_COL_WITHOUT_TRAINER,
    ORG_CENTERS_EMPTY_BODY,
    ORG_CENTERS_EMPTY_SETTINGS,
    ORG_CENTERS_EMPTY_TITLE,
    ORG_CENTERS_TITLE,
    ORG_CENTERS_TOTAL_LABEL,
    orgCenterManagerDisplay,
    orgCenterRowLabel,
} from "./orgCentersPresentation";
import { OrgCenterMetricLink } from "./OrgCenterMetricLink";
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
    const [sort, setSort] = useState<NexiaDataTableSort | null>(null);
    const onSortChange = useCallback((columnId: string, direction: NexiaSortDirection) => {
        setSort({ columnId, direction });
    }, []);

    const columns = useMemo<NexiaDataTableColumn<SupervisionCenterRow>[]>(
        () => [
            {
                id: "center",
                header: "Centro",
                priority: 1,
                sortable: true,
                sortValue: (row: SupervisionCenterRow) => orgCenterRowLabel(row),
                cell: (row) => {
                    const label = orgCenterRowLabel(row);
                    if (row.gym_name === ORG_CENTERS_TOTAL_LABEL || row.gym_id == null) {
                        return <span className="text-foreground font-medium">{label}</span>;
                    }
                    return (
                        <Link to={orgCenterHomePath(row.gym_id)} className="font-medium text-primary hover:underline">
                            {label}
                        </Link>
                    );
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
            {
                id: "active",
                header: ORG_CENTERS_COL_CLIENTS,
                priority: 2,
                sortable: true,
                sortValue: (row: SupervisionCenterRow) => row.active_clients,
                cell: (row) => String(row.active_clients),
            },
            {
                id: "attention",
                header: ORG_CENTERS_COL_ATTENTION,
                priority: 2,
                sortable: true,
                sortValue: (row: SupervisionCenterRow) => row.attention_count,
                cell: (row) => {
                    const figure = centerAttentionCountCell(row);
                    const toneClass = orgSupervisionMetricValueClass(figure.tone);
                    if (row.attention_count <= 0) {
                        return <span className={toneClass}>{figure.value}</span>;
                    }
                    return (
                        <OrgCenterMetricLink
                            gymId={row.gym_name === ORG_CENTERS_TOTAL_LABEL ? null : row.gym_id}
                            vista="atencion"
                            count={row.attention_count}
                            label={figure.value}
                            className={toneClass}
                        />
                    );
                },
            },
            {
                id: "without_trainer",
                header: ORG_CENTERS_COL_WITHOUT_TRAINER,
                priority: 2,
                sortable: true,
                sortValue: (row: SupervisionCenterRow) => row.without_trainer_count,
                cell: (row) => {
                    const figure = centerWithoutTrainerCell(row);
                    const toneClass = orgSupervisionMetricValueClass(figure.tone);
                    if (row.without_trainer_count <= 0) {
                        return <span className={toneClass}>{figure.value}</span>;
                    }
                    return (
                        <OrgCenterMetricLink
                            gymId={row.gym_name === ORG_CENTERS_TOTAL_LABEL ? null : row.gym_id}
                            vista="sin-entrenador"
                            count={row.without_trainer_count}
                            label={figure.value}
                            className={toneClass}
                        />
                    );
                },
            },
            {
                id: "inactive_14d",
                header: ORG_CENTERS_COL_INACTIVE_14D,
                priority: 2,
                sortable: true,
                sortValue: (row: SupervisionCenterRow) => row.inactive_14d_count,
                cell: (row) => {
                    const figure = centerInactive14dCell(row);
                    const toneClass = orgSupervisionMetricValueClass(figure.tone);
                    if (row.inactive_14d_count <= 0) {
                        return <span className={toneClass}>{figure.value}</span>;
                    }
                    return (
                        <OrgCenterMetricLink
                            gymId={row.gym_name === ORG_CENTERS_TOTAL_LABEL ? null : row.gym_id}
                            vista="sin-entrenar-14d"
                            count={row.inactive_14d_count}
                            label={figure.value}
                            className={toneClass}
                        />
                    );
                },
            },
        ],
        [],
    );

    const sortedCenterRows = useMemo(
        () => sortNexiaDataTableRows(rows, columns, sort),
        [rows, columns, sort],
    );

    const tableRows: SupervisionCenterRow[] = useMemo(() => {
        const dataRows = sortedCenterRows;
        if (totals == null) return dataRows;
        return [
            ...dataRows,
            {
                ...totals,
                gym_id: null,
                gym_name: ORG_CENTERS_TOTAL_LABEL,
                managers: [],
            },
        ];
    }, [sortedCenterRows, totals]);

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
                            surface="plain"
                            caption={ORG_CENTERS_TITLE}
                            columns={columns}
                            rows={tableRows}
                            getRowKey={(row) =>
                                row.gym_name === ORG_CENTERS_TOTAL_LABEL
                                    ? "total"
                                    : String(row.gym_id ?? "unassigned")
                            }
                            getRowLabel={(row) => orgCenterRowLabel(row)}
                            sort={sort}
                            onSortChange={onSortChange}
                            status="ready"
                        />
                    </section>
                )}
            </div>
        </div>
    );
};