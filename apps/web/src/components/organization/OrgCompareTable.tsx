/**
 * OrgCompareTable.tsx — Centros en la empresa, entrenadores en un centro.
 */

import { Link, useLocation } from "react-router-dom";
import type { OrgCompare, OrgCompareRow } from "@nexia/shared";
import { ResourceQueryState } from "@/components/ui/feedback";
import { NexiaDataTable, type NexiaDataTableColumn } from "@/components/ui/table";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import {
    compareActiveCell,
    compareComplianceCell,
    compareEmpty,
    compareHistoryNote,
    compareLiveNote,
    compareLowRatingsCell,
    compareNameHeader,
    compareNetCell,
    comparePeriodNote,
    compareRetentionCell,
    compareSatisfactionCell,
    compareSessionsPerClientCell,
    compareTitle,
    compareWithoutNextCell,
    ORG_COMPARE_ACTIVE,
    ORG_COMPARE_COMPLIANCE,
    ORG_COMPARE_LOW_RATINGS,
    ORG_COMPARE_NET,
    ORG_COMPARE_RETENTION,
    ORG_COMPARE_SATISFACTION,
    ORG_COMPARE_SESSIONS,
    ORG_COMPARE_WITHOUT_NEXT,
} from "./orgCompareCopy";
import { OrgCompareComplianceSparkline } from "./OrgCompareComplianceSparkline";
import { orgCenterStatisticsPath, orgCompanyClientsPath } from "./orgPortalPaths";
import { ORG_PORTAL_BLOCK_TITLE, ORG_PORTAL_META, ORG_PORTAL_SECTION } from "./organizationPortalPresentation";

export function OrgCompareTable({
    row,
    status,
    error,
    onRetry,
}: {
    row?: OrgCompare;
    status: OrgQueryStatus;
    error: unknown;
    onRetry: () => void;
}) {
    if (status === "error") {
        return <ResourceQueryState error={error} resource="generic" onRetry={onRetry} />;
    }
    if (status !== "ready" || row == null) {
        return <NexiaSkeletonCard className="min-h-[8.5rem]" />;
    }
    const note = compareLiveNote(row);
    const period = comparePeriodNote(row);
    const history = compareHistoryNote(row);
    return (
        <section className={ORG_PORTAL_SECTION}>
            <h2 className={ORG_PORTAL_BLOCK_TITLE}>{compareTitle(row)}</h2>
            {note != null ? <p className={ORG_PORTAL_META}>{note}</p> : null}
            {history != null ? <p className={ORG_PORTAL_META}>{history}</p> : null}
            {period != null ? <p className={ORG_PORTAL_META}>{period}</p> : null}
            {row.rows.length === 0 ? (
                <p className={ORG_PORTAL_META}>{compareEmpty(row)}</p>
            ) : (
                <CompareGrid row={row} />
            )}
        </section>
    );
}

function CompareGrid({ row }: { row: OrgCompare }) {
    const { search } = useLocation();
    const omitMissing = comparePeriodNote(row) != null;
    const columns = compareColumns(row, search, omitMissing);
    return (
        <NexiaDataTable
            surface="plain"
            caption={compareTitle(row)}
            columns={columns}
            rows={row.rows}
            getRowKey={(item) => String(item.id ?? item.name)}
            getRowLabel={(item) => item.name}
            status="ready"
        />
    );
}

function compareColumns(
    table: OrgCompare,
    search: string,
    omitMissing: boolean,
): NexiaDataTableColumn<OrgCompareRow>[] {
    const base: NexiaDataTableColumn<OrgCompareRow>[] = [
        {
            id: "name",
            header: compareNameHeader(table),
            priority: 1,
            cell: (item) => <NameCell table={table} item={item} search={search} />,
        },
        {
            id: "active",
            header: ORG_COMPARE_ACTIVE,
            priority: 2,
            cell: (item) => <FigureCell figure={compareActiveCell(item, omitMissing)} />,
        },
        {
            id: "net",
            header: ORG_COMPARE_NET,
            priority: 2,
            cell: (item) => <FigureCell figure={compareNetCell(item)} />,
        },
        {
            id: "retention",
            header: ORG_COMPARE_RETENTION,
            priority: 2,
            cell: (item) => <FigureCell figure={compareRetentionCell(item, omitMissing)} />,
        },
        {
            id: "compliance",
            header: ORG_COMPARE_COMPLIANCE,
            priority: 2,
            cell: (item) => <ComplianceCell table={table} item={item} omitMissing={omitMissing} />,
        },
        {
            id: "satisfaction",
            header: ORG_COMPARE_SATISFACTION,
            priority: 2,
            cell: (item) => <FigureCell figure={compareSatisfactionCell(item, omitMissing)} />,
        },
    ];
    if (table.subject === "trainers") {
        return [
            ...base,
            {
                id: "sessions",
                header: ORG_COMPARE_SESSIONS,
                priority: 3,
                cell: (item) => <FigureCell figure={compareSessionsPerClientCell(item)} />,
            },
            {
                id: "without_next",
                header: ORG_COMPARE_WITHOUT_NEXT,
                priority: 3,
                cell: (item) => <FigureCell figure={compareWithoutNextCell(item)} />,
            },
            {
                id: "low_ratings",
                header: ORG_COMPARE_LOW_RATINGS,
                priority: 3,
                cell: (item) => <FigureCell figure={compareLowRatingsCell(item)} />,
            },
        ];
    }
    return base;
}

function NameCell({ table, item, search }: { table: OrgCompare; item: OrgCompareRow; search: string }) {
    if (table.subject === "centers" && item.id != null) {
        const href = `${orgCenterStatisticsPath(item.id)}${search}`;
        return (
            <Link to={href} className="font-medium text-primary hover:underline">
                {item.name}
            </Link>
        );
    }
    if (table.subject === "trainers" && item.id != null) {
        const href = `${orgCompanyClientsPath()}?entrenador=${item.id}`;
        return (
            <Link to={href} className="font-medium text-primary hover:underline">
                {item.name}
            </Link>
        );
    }
    return <span className="font-medium text-foreground">{item.name}</span>;
}

function ComplianceCell({
    table,
    item,
    omitMissing,
}: {
    table: OrgCompare;
    item: OrgCompareRow;
    omitMissing: boolean;
}) {
    const figure = compareComplianceCell(item, omitMissing);
    if (table.subject !== "trainers") {
        return <FigureCell figure={figure} />;
    }
    return (
        <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
            <OrgCompareComplianceSparkline row={item} />
            <FigureCell figure={figure} />
        </div>
    );
}

function FigureCell({ figure }: { figure: { value: string; detail: string | null } }) {
    return (
        <span className="tabular-nums">
            <span className="text-foreground">{figure.value}</span>
            {figure.detail != null ? <span className="text-muted-foreground">{` · ${figure.detail}`}</span> : null}
        </span>
    );
}