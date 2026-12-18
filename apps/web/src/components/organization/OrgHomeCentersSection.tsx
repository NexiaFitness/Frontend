/**
 * OrgHomeCentersSection.tsx — Tarjetas por sede en Inicio empresa (spec 14 §fase 2).
 */

import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import type { SupervisionCenterRow, SupervisionTrainer } from "@nexia/shared";
import { cn } from "@/lib/utils";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { buttonClass } from "@/components/ui/buttons/buttonPresentation";
import { ResourceQueryState } from "@/components/ui/feedback";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { OrgCenterMetricLink } from "./OrgCenterMetricLink";
import { orgCompanyCentersPath, orgCenterHomePath } from "./orgPortalPaths";
import { orgCenterManagerDisplay } from "./orgCentersPresentation";
import { centerRowMetricFigures } from "./orgSupervisionCopy";
import { orgSupervisionMetricValueClass } from "./orgSupervisionMetricPresentation";
import { pickHomeCenterCards, trainerCountForGym } from "./orgHomeCentersModel";
import {
    ORG_HOME_CENTER_CARD,
    ORG_HOME_CENTER_CARD_HEAD,
    ORG_HOME_CENTER_CARD_TITLE,
    ORG_HOME_CENTER_METRIC_LABEL,
    ORG_HOME_CENTER_METRIC_VALUE,
    ORG_HOME_CENTER_METRICS,
    ORG_HOME_CENTER_OPEN,
    ORG_HOME_CENTER_SUBLINE,
    ORG_HOME_CENTERS_BODY,
    ORG_HOME_CENTERS_BLOCK,
    ORG_HOME_CENTERS_GRID,
    ORG_HOME_CENTERS_HEAD,
    ORG_HOME_CENTERS_SECTION_TITLE,
    ORG_HOME_CENTERS_TITLE,
    ORG_HOME_COMPARE_CENTERS,
    ORG_HOME_OPEN_CENTER,
    ORG_HOME_SEE_ALL_CENTERS_PREFIX,
} from "./orgHomeCentersPresentation";
import { orgCountLabel } from "./organizationPortalPresentation";

const METRIC_CLIENTS = "Clientes";
const METRIC_ATTENTION = "Atención";
const METRIC_WITHOUT_TRAINER = "Sin entrenador";
const METRIC_INACTIVE_14D = "Sin entrenar 14 días";

export interface OrgHomeCentersSectionProps {
    rows: SupervisionCenterRow[];
    trainers: SupervisionTrainer[];
    status: OrgQueryStatus;
    error: unknown;
    onRetry: () => void;
}

interface OrgHomeCenterCardProps {
    row: SupervisionCenterRow;
    trainers: SupervisionTrainer[];
}

const OrgHomeCenterCard: React.FC<OrgHomeCenterCardProps> = ({ row, trainers }) => {
    const gymId = row.gym_id;
    if (gymId == null) return null;
    const manager = orgCenterManagerDisplay(row.managers);
    const trainerCount = trainerCountForGym(trainers, gymId);
    const metrics = centerRowMetricFigures(row);

    return (
        <article className={ORG_HOME_CENTER_CARD}>
            <NexiaGlassAccentRim />
            <div className={ORG_HOME_CENTER_CARD_HEAD}>
                <Link
                    to={orgCenterHomePath(gymId)}
                    className="flex min-h-touch min-w-0 flex-1 items-center justify-between gap-2 text-inherit no-underline hover:text-primary"
                    aria-label={`${ORG_HOME_OPEN_CENTER}: ${row.gym_name}`}
                >
                    <h3 className={ORG_HOME_CENTER_CARD_TITLE}>{row.gym_name}</h3>
                    <span className={ORG_HOME_CENTER_OPEN}>
                        {ORG_HOME_OPEN_CENTER}
                        <ChevronRight className="size-4" aria-hidden />
                    </span>
                </Link>
            </div>
            <p className={ORG_HOME_CENTER_SUBLINE} title={manager.title}>
                {manager.label}
                {trainerCount > 0
                    ? ` · ${orgCountLabel(trainerCount, "entrenador", "entrenadores")}`
                    : ""}
            </p>
            <div className={ORG_HOME_CENTER_METRICS}>
                <div>
                    <p
                        className={cn(
                            ORG_HOME_CENTER_METRIC_VALUE,
                            orgSupervisionMetricValueClass(metrics.clients.tone),
                        )}
                    >
                        {metrics.clients.value}
                    </p>
                    <p className={ORG_HOME_CENTER_METRIC_LABEL}>{METRIC_CLIENTS}</p>
                </div>
                <div>
                    <OrgCenterMetricLink
                        gymId={gymId}
                        vista="atencion"
                        count={row.attention_count}
                        label={metrics.attention.value}
                        className={cn(
                            ORG_HOME_CENTER_METRIC_VALUE,
                            orgSupervisionMetricValueClass(metrics.attention.tone),
                        )}
                    />
                    <p className={ORG_HOME_CENTER_METRIC_LABEL}>{METRIC_ATTENTION}</p>
                </div>
                <div>
                    <OrgCenterMetricLink
                        gymId={gymId}
                        vista="sin-entrenador"
                        count={row.without_trainer_count}
                        label={metrics.withoutTrainer.value}
                        className={cn(
                            ORG_HOME_CENTER_METRIC_VALUE,
                            orgSupervisionMetricValueClass(metrics.withoutTrainer.tone),
                        )}
                    />
                    <p className={ORG_HOME_CENTER_METRIC_LABEL}>{METRIC_WITHOUT_TRAINER}</p>
                </div>
                <div>
                    <OrgCenterMetricLink
                        gymId={gymId}
                        vista="sin-entrenar-14d"
                        count={row.inactive_14d_count}
                        label={metrics.inactive14d.value}
                        className={cn(
                            ORG_HOME_CENTER_METRIC_VALUE,
                            orgSupervisionMetricValueClass(metrics.inactive14d.tone),
                        )}
                    />
                    <p className={ORG_HOME_CENTER_METRIC_LABEL}>{METRIC_INACTIVE_14D}</p>
                </div>
            </div>
        </article>
    );
};

export const OrgHomeCentersSection: React.FC<OrgHomeCentersSectionProps> = ({
    rows,
    trainers,
    status,
    error,
    onRetry,
}) => {
    const { preview, totalAssignable, showSeeAll } = useMemo(() => pickHomeCenterCards(rows), [rows]);

    return (
        <section className={ORG_HOME_CENTERS_BLOCK}>
            <div className={ORG_HOME_CENTERS_HEAD}>
                <h2 className={ORG_HOME_CENTERS_SECTION_TITLE}>{ORG_HOME_CENTERS_TITLE}</h2>
                <Link to={orgCompanyCentersPath()} className={buttonClass("ghost-primary", "sm")}>
                    {ORG_HOME_COMPARE_CENTERS}
                </Link>
            </div>
            <div className={ORG_HOME_CENTERS_BODY}>
                {status === "error" ? (
                    <ResourceQueryState error={error} resource="generic" onRetry={onRetry} />
                ) : status !== "ready" ? (
                    <div className={ORG_HOME_CENTERS_GRID}>
                        {Array.from({ length: 2 }, (_, index) => (
                            <NexiaSkeletonCard key={index} className="min-h-[11rem]" />
                        ))}
                    </div>
                ) : (
                    <>
                        <div className={ORG_HOME_CENTERS_GRID}>
                            {preview.map((row) => (
                                <OrgHomeCenterCard key={row.gym_id ?? row.gym_name} row={row} trainers={trainers} />
                            ))}
                        </div>
                        {showSeeAll ? (
                            <Link to={orgCompanyCentersPath()} className={buttonClass("ghost-primary", "sm")}>
                                {`${ORG_HOME_SEE_ALL_CENTERS_PREFIX} (${totalAssignable})`}
                            </Link>
                        ) : null}
                    </>
                )}
            </div>
        </section>
    );
};