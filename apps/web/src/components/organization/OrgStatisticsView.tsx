/**
 * OrgStatisticsView.tsx — Estadísticas abierta en la ventana que acaba ayer.
 * Sin gráficos y sin otros rangos.
 */

import type { OrgWindow } from "@nexia/shared";
import { NexiaKpiCard } from "@/components/ui/cards/NexiaKpiCard";
import { ResourceQueryState } from "@/components/ui/feedback";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useOrgPortalPageHeader } from "@/hooks/organization/useOrgPortalPageHeader";
import { OrgCenterAccessDeniedAlert } from "./OrgCenterAccessDeniedAlert";
import { OrgPortalHeader } from "./OrgPortalHeader";
import {
    ORG_PORTAL_META,
    ORG_PORTAL_KPI_GRID,
    ORG_PORTAL_KPI_GRID_CELL,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_STACK,
} from "./organizationPortalPresentation";
import { ORG_STATISTICS_TITLE, windowEmptyNote, windowFigures, windowRangeLabel } from "./orgWindowCopy";

export function OrgStatisticsView({
    row,
    status,
    error,
    onRetry,
    companyWide,
}: {
    row?: OrgWindow;
    status: OrgQueryStatus;
    error: unknown;
    onRetry: () => void;
    companyWide: boolean;
}) {
    const pageHeader = useOrgPortalPageHeader(ORG_STATISTICS_TITLE);
    const range = row != null ? windowRangeLabel(row.start, row.end) : null;
    const scope = companyWide ? "Toda la empresa" : null;
    const subtitle = [scope, range].filter((part) => part != null && part !== "").join(" · ");
    const figures = row != null ? windowFigures(row) : [];
    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <OrgCenterAccessDeniedAlert />
                <OrgPortalHeader
                    eyebrow={pageHeader.eyebrow}
                    title={pageHeader.title}
                    subtitle={subtitle || undefined}
                />
                {status === "error" ? (
                    <ResourceQueryState error={error} resource="generic" onRetry={onRetry} />
                ) : status !== "ready" || row == null ? (
                    <div className={ORG_PORTAL_KPI_GRID}>
                        {Array.from({ length: 3 }, (_, index) => (
                            <div key={index} className={ORG_PORTAL_KPI_GRID_CELL}>
                                <NexiaSkeletonCard className="h-full min-h-[8.5rem]" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        <div className={ORG_PORTAL_KPI_GRID}>
                            {figures.map((figure) => (
                                <div key={figure.label} className={ORG_PORTAL_KPI_GRID_CELL}>
                                    <NexiaKpiCard
                                        label={figure.label}
                                        value={figure.value}
                                        meta={figure.meta}
                                        tone="neutral"
                                    />
                                </div>
                            ))}
                        </div>
                        {windowEmptyNote(row) != null ? (
                            <p className={ORG_PORTAL_META}>{windowEmptyNote(row)}</p>
                        ) : null}
                    </div>
                )}
            </div>
        </div>
    );
}
