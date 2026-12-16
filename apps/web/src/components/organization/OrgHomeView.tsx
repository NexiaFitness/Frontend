/**
 * OrgHomeView.tsx — Inicio: cuatro cifras, la cola y el equipo de la semana.
 * Contexto: F1-P5b. Las cifras son las de PD-DIR-01. No hay botón de asignar.
 * Notas de mantenimiento: la cola de esta página ya viene cortada a ocho.
 * La tabla entra plana: el cristal es el de la sección. La fila es el enlace.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { Activity, Star, UserRound, Users, type LucideIcon } from "lucide-react";
import type {
    OrgWindow,
    SupervisionCenterRow,
    SupervisionHome,
    SupervisionQueueItem,
    SupervisionTrainer,
} from "@nexia/shared";
import { buttonClass } from "@/components/ui/buttons/buttonPresentation";
import { NexiaKpiCard } from "@/components/ui/cards/NexiaKpiCard";
import { NexiaEmptyState, ResourceQueryState } from "@/components/ui/feedback";
import { Badge } from "@/components/ui/Badge";
import { NexiaSkeletonCard, NexiaSkeletonRow } from "@/components/ui/skeleton";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { NexiaDataTable, type NexiaDataTableColumn } from "@/components/ui/table";
import { NEXIA_TONE_BADGE_VARIANT } from "@/components/ui/tone/tonePresentation";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useOrgPortalPageHeader } from "@/hooks/organization/useOrgPortalPageHeader";
import { useOrgCenterRoute } from "@/hooks/organization/useOrgCenterRoute";
import { orgPortalPathForSection } from "./orgPortalPaths";
import { OrgCenterAccessDeniedAlert } from "./OrgCenterAccessDeniedAlert";
import { OrgCoachingOffer } from "./OrgCoachingOffer";
import { OrgHomeCentersSection } from "./OrgHomeCentersSection";
import { orgSupervisionMetricValueClass } from "./orgSupervisionMetricPresentation";
import { OrgPortalHeader } from "./OrgPortalHeader";
import {
    homeFigures,
    homeQueueColumnIds,
    homeQueueShowsCenter,
    homeTeamIdleCopy,
    orgHomeKpiIconTone,
    personLabel,
    queueFactLabel,
    queueRowLabel,
    queueTrainer,
    queueViewerTrainerId,
    reasonLabel,
    roleLabel,
    severityTone,
} from "./orgSupervisionCopy";
import { closedHomeFigures, ORG_WINDOW_LINK } from "./orgWindowCopy";
import {
    ORG_HOME_ACTIVE,
    ORG_HOME_COL_CENTER,
    ORG_HOME_COL_CLIENT,
    ORG_HOME_COL_REASON,
    ORG_HOME_COL_TRAINER,
    ORG_HOME_EMPTY_QUEUE_BODY,
    ORG_HOME_TITLE,
    ORG_HOME_EMPTY_QUEUE_TITLE,
    ORG_HOME_EMPTY_TEAM_BODY,
    ORG_HOME_QUEUE,
    ORG_HOME_QUEUE_TITLE,
    ORG_HOME_SEE_ALL,
    ORG_HOME_SEE_TEAM,
    ORG_HOME_SPLIT,
    ORG_HOME_TEAM_TITLE,
    ORG_PORTAL_HEADER_LINK,
    ORG_PORTAL_KPI_GRID,
    ORG_PORTAL_KPI_GRID_CELL,
    ORG_PORTAL_META,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_ROW,
    ORG_PORTAL_SECTION,
    ORG_QUEUE_TRAINER_CLASS,
    ORG_PORTAL_SECTION_HEAD,
    ORG_PORTAL_SECTION_TITLE,
    ORG_PORTAL_STACK,
    orgCountLabel,
} from "./organizationPortalPresentation";

const FIGURE_ICONS: LucideIcon[] = [UserRound, Users, Activity, Star];

export interface OrgHomeViewProps {
    orgName: string;
    home?: SupervisionHome;
    trainers: SupervisionTrainer[];
    gymCount: number;
    homeStatus: OrgQueryStatus;
    teamStatus: OrgQueryStatus;
    homeError: unknown;
    teamError: unknown;
    onRetryHome: () => void;
    onRetryTeam: () => void;
    coachingOffer: boolean;
    coachingBusy: boolean;
    coachingError: string | null;
    onStartCoaching: () => void;
    onDismissCoaching: () => void;
    showHomeCenters: boolean;
    centerRows: SupervisionCenterRow[];
    centersStatus: OrgQueryStatus;
    centersError: unknown;
    onRetryCenters: () => void;
    viewerUserId: number | null;
    today?: Date;
    windowRow?: OrgWindow;
    windowStatus: OrgQueryStatus;
    statisticsPath: string;
}

export const OrgHomeView: React.FC<OrgHomeViewProps> = ({
    orgName: _orgName,
    home,
    trainers,
    gymCount,
    homeStatus,
    teamStatus,
    homeError,
    teamError,
    onRetryHome,
    onRetryTeam,
    coachingOffer,
    coachingBusy,
    coachingError,
    onStartCoaching,
    onDismissCoaching,
    showHomeCenters,
    centerRows,
    centersStatus,
    centersError,
    onRetryCenters,
    viewerUserId,
    today = new Date(),
    windowRow,
    windowStatus,
    statisticsPath,
}) => {
    const { gymId, isCenterScope } = useOrgCenterRoute();
    const clientsAttentionPath = `${orgPortalPathForSection("clients", gymId)}?vista=atencion`;
    const clientsPausedPath = `${orgPortalPathForSection("clients", gymId)}?vista=en-pausa`;
    const teamPath = orgPortalPathForSection("team", gymId);
    const pageHeader = useOrgPortalPageHeader(ORG_HOME_TITLE);
    const gymCountMeta = isCenterScope ? null : gymCount > 1 ? gymCount : null;
    const windowSettled = windowStatus === "ready" || windowStatus === "error";
    const figures =
        homeStatus === "ready" && home != null && windowSettled
            ? [...homeFigures(home, gymCountMeta), ...closedHomeFigures(windowRow)]
            : [];
    const showQueueCenter = homeQueueShowsCenter(isCenterScope, gymCount);
    const viewerTrainerId = queueViewerTrainerId(trainers, viewerUserId);
    const queueColumns = useMemo(
        () => buildQueueColumns(showQueueCenter, viewerTrainerId, today),
        [showQueueCenter, viewerTrainerId, today],
    );

    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <OrgCenterAccessDeniedAlert />
                <OrgPortalHeader
                    eyebrow={pageHeader.eyebrow}
                    title={pageHeader.title}
                    subtitle={isCenterScope ? undefined : pageHeader.subtitle}
                    action={
                        <Link to={statisticsPath} className={ORG_PORTAL_HEADER_LINK}>
                            {ORG_WINDOW_LINK}
                        </Link>
                    }
                />
                {homeStatus === "error" ? (
                    <ResourceQueryState error={homeError} resource="generic" onRetry={onRetryHome} />
                ) : (
                    <div className={ORG_PORTAL_KPI_GRID}>
                        {homeStatus !== "ready"
                            ? figuresOrSkeleton()
                            : figures.map((figure, index) => {
                                  const card = (
                                      <NexiaKpiCard
                                          label={figure.label}
                                          value={figure.value}
                                          meta={figure.meta}
                                          caption={figure.caption}
                                          captionCompact={figure.captionCompact}
                                          tone={orgHomeKpiIconTone(index, figure.tone)}
                                          valueClassName={
                                              figure.paintValue
                                                  ? orgSupervisionMetricValueClass(figure.tone)
                                                  : undefined
                                          }
                                          trend={figure.trend}
                                          center
                                          icon={FIGURE_ICONS[index]}
                                      />
                                  );
                                  if (index === 0) {
                                      return (
                                          <a
                                              key={figure.label}
                                              href="#requiere-atencion"
                                              className={`${ORG_PORTAL_KPI_GRID_CELL} block rounded-xl`}
                                          >
                                              {card}
                                          </a>
                                      );
                                  }
                                  if (
                                      figure.label === ORG_HOME_ACTIVE &&
                                      (home?.paused_clients ?? 0) > 0
                                  ) {
                                      return (
                                          <Link
                                              key={figure.label}
                                              to={clientsPausedPath}
                                              className={`${ORG_PORTAL_KPI_GRID_CELL} block rounded-xl`}
                                          >
                                              {card}
                                          </Link>
                                      );
                                  }
                                  return (
                                      <div key={figure.label} className={ORG_PORTAL_KPI_GRID_CELL}>
                                          {card}
                                      </div>
                                  );
                              })}
                    </div>
                )}
                {showHomeCenters ? (
                    <OrgHomeCentersSection
                        rows={centerRows}
                        trainers={trainers}
                        status={centersStatus}
                        error={centersError}
                        onRetry={onRetryCenters}
                    />
                ) : null}
                <div className={ORG_HOME_SPLIT}>
                    <section id="requiere-atencion" className={`${ORG_PORTAL_SECTION} ${ORG_HOME_QUEUE}`}>
                        <NexiaGlassAccentRim />
                        <div className={ORG_PORTAL_SECTION_HEAD}>
                            <h2 className={ORG_PORTAL_SECTION_TITLE}>{ORG_HOME_QUEUE_TITLE}</h2>
                            {homeStatus === "ready" && home != null && home.queue_total > home.queue.length ? (
                                <Link
                                    to={clientsAttentionPath}
                                    className={buttonClass("ghost-primary", "sm")}
                                >
                                    {`${ORG_HOME_SEE_ALL} (${home.queue_total})`}
                                </Link>
                            ) : null}
                        </div>
                        {homeStatus === "error" ? null : homeStatus !== "ready" || home == null ? (
                            <div className="space-y-2">
                                {Array.from({ length: 4 }, (_, index) => (
                                    <NexiaSkeletonRow key={index} />
                                ))}
                            </div>
                        ) : home.queue.length === 0 ? (
                            <NexiaEmptyState
                                density="compact"
                                title={ORG_HOME_EMPTY_QUEUE_TITLE}
                                description={ORG_HOME_EMPTY_QUEUE_BODY}
                                action={
                                    coachingOffer ? (
                                        <OrgCoachingOffer
                                            busy={coachingBusy}
                                            error={coachingError}
                                            onStart={onStartCoaching}
                                            onDismiss={onDismissCoaching}
                                        />
                                    ) : undefined
                                }
                            />
                        ) : (
                            <NexiaDataTable
                                caption={ORG_HOME_QUEUE_TITLE}
                                columns={queueColumns}
                                rows={home.queue}
                                getRowKey={(item) => String(item.client_id)}
                                getRowLabel={queueRowLabel}
                                getRowHref={(item) =>
                                    `${orgPortalPathForSection("clients", gymId)}?cliente=${item.client_id}`
                                }
                                surface="plain"
                            />
                        )}
                    </section>
                    <section className={ORG_PORTAL_SECTION}>
                        <NexiaGlassAccentRim />
                        <div className={`${ORG_PORTAL_SECTION_HEAD} items-center`}>
                            <h2 className={ORG_PORTAL_SECTION_TITLE}>{ORG_HOME_TEAM_TITLE}</h2>
                            <Link to={teamPath} className={ORG_PORTAL_HEADER_LINK}>
                                {ORG_HOME_SEE_TEAM}
                            </Link>
                        </div>
                        {teamStatus === "error" ? (
                            <ResourceQueryState error={teamError} resource="generic" onRetry={onRetryTeam} />
                        ) : teamStatus !== "ready" ? (
                            <div className="space-y-2">
                                {Array.from({ length: 3 }, (_, index) => (
                                    <NexiaSkeletonRow key={index} />
                                ))}
                            </div>
                        ) : trainers.length === 0 ? (
                            (home?.scope_staff_count ?? 0) > 0 ? (
                                <p className={ORG_PORTAL_META}>
                                    {homeTeamIdleCopy(isCenterScope)}{" "}
                                    <Link to={teamPath} className={ORG_PORTAL_HEADER_LINK}>
                                        {ORG_HOME_SEE_TEAM}
                                    </Link>
                                </p>
                            ) : (
                                <p className={ORG_PORTAL_META}>{ORG_HOME_EMPTY_TEAM_BODY}</p>
                            )
                        ) : (
                            <ul>
                                {trainers.map((trainer) => (
                                    <li key={trainer.user_id ?? trainer.trainer_id ?? "sin-id"} className={ORG_PORTAL_ROW}>
                                        <p className="font-medium">{personLabel(trainer.nombre, trainer.apellidos)}</p>
                                        <p className={ORG_PORTAL_META}>
                                            {roleLabel(trainer.role)}
                                            {` · ${orgCountLabel(trainer.active_clients, "cliente", "clientes")}`}
                                            {` · ${orgCountLabel(trainer.upcoming_sessions_7d, "sesión", "sesiones")} en 7 días`}
                                        </p>
                                        {trainer.clients_without_next_session > 0 ? (
                                            <p className="text-sm text-warning">
                                                {orgCountLabel(
                                                    trainer.clients_without_next_session,
                                                    "sin próxima sesión",
                                                    "sin próxima sesión",
                                                )}
                                            </p>
                                        ) : null}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
};

function buildQueueColumns(
    showCenter: boolean,
    viewerTrainerId: number | null,
    today: Date,
): NexiaDataTableColumn<SupervisionQueueItem>[] {
    const columns: Record<string, NexiaDataTableColumn<SupervisionQueueItem>> = {
        client: {
            id: "client",
            header: ORG_HOME_COL_CLIENT,
            priority: 1,
            cell: (item) => personLabel(item.nombre, item.apellidos),
        },
        reason: {
            id: "reason",
            header: ORG_HOME_COL_REASON,
            priority: 1,
            cell: (item) => <QueueReason item={item} today={today} />,
        },
        trainer: {
            id: "trainer",
            header: ORG_HOME_COL_TRAINER,
            priority: 2,
            cell: (item) => {
                const trainer = queueTrainer(item, viewerTrainerId);
                return <span className={ORG_QUEUE_TRAINER_CLASS[trainer.kind]}>{trainer.label}</span>;
            },
        },
        center: {
            id: "center",
            header: ORG_HOME_COL_CENTER,
            priority: 3,
            cell: (item) => item.home_gym_name ?? "—",
        },
    };
    return homeQueueColumnIds(showCenter).flatMap((id) => {
        const column = columns[id];
        return column ? [column] : [];
    });
}

function QueueReason({ item, today }: { item: SupervisionQueueItem; today: Date }) {
    const fact = queueFactLabel(item, today);
    return (
        <span className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-0.5">
            <Badge className="w-fit shrink-0" variant={NEXIA_TONE_BADGE_VARIANT[severityTone(item.severity)]}>
                {reasonLabel(item.code)}
            </Badge>
            {fact ? <span className={ORG_PORTAL_META}>{fact}</span> : null}
        </span>
    );
}

function figuresOrSkeleton() {
    return Array.from({ length: 4 }, (_, index) => (
        <div key={index} className={ORG_PORTAL_KPI_GRID_CELL}>
            <NexiaSkeletonCard className="h-full min-h-[8.5rem]" />
        </div>
    ));
}
