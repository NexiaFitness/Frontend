/**
 * OrgHomeView.tsx — Inicio: cuatro cifras, cola y equipo de la semana.
 * Contexto: F1-P5b. Las cifras son las de PD-DIR-01. No hay botón de asignar.
 * Notas de mantenimiento: la cola de esta página ya viene cortada a ocho.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { Link } from "react-router-dom";
import { Activity, Star, UserRound, Users, type LucideIcon } from "lucide-react";
import type { SupervisionCenterRow, SupervisionHome, SupervisionTrainer } from "@nexia/shared";
import { buttonClass } from "@/components/ui/buttons/buttonPresentation";
import { NexiaKpiCard } from "@/components/ui/cards/NexiaKpiCard";
import { NexiaEmptyState, ResourceQueryState } from "@/components/ui/feedback";
import { Badge } from "@/components/ui/Badge";
import { NexiaSkeletonCard, NexiaSkeletonRow } from "@/components/ui/skeleton";
import { NEXIA_TONE_BADGE_VARIANT } from "@/components/ui/tone/tonePresentation";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useOrgPortalPageHeader } from "@/hooks/organization/useOrgPortalPageHeader";
import { useOrgCenterRoute } from "@/hooks/organization/useOrgCenterRoute";
import { orgPortalPathForSection } from "./orgPortalPaths";
import { OrgCenterAccessDeniedAlert } from "./OrgCenterAccessDeniedAlert";
import { OrgCoachingOffer } from "./OrgCoachingOffer";
import { OrgHomeCentersSection } from "./OrgHomeCentersSection";
import { OrgPortalHeader } from "./OrgPortalHeader";
import {
    homeFigures,
    orgHomeKpiIconTone,
    lastSessionLabel,
    personLabel,
    reasonLabel,
    roleLabel,
    severityTone,
} from "./orgSupervisionCopy";
import {
    ORG_HOME_EMPTY_QUEUE_BODY,
    ORG_HOME_TITLE,
    ORG_HOME_EMPTY_QUEUE_TITLE,
    ORG_HOME_EMPTY_TEAM_BODY,
    ORG_HOME_QUEUE,
    ORG_HOME_QUEUE_TITLE,
    ORG_HOME_SEE_ALL,
    ORG_HOME_SEE_CLIENT,
    ORG_HOME_SEE_TEAM,
    ORG_HOME_SPLIT,
    ORG_HOME_TEAM_TITLE,
    ORG_NO_TRAINER,
    ORG_PORTAL_KPI_GRID,
    ORG_PORTAL_KPI_GRID_CELL,
    ORG_PORTAL_META,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_ROW,
    ORG_PORTAL_ROW_MAIN,
    ORG_PORTAL_SECTION,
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
    today?: Date;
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
    today = new Date(),
}) => {
    const { gymId, isCenterScope } = useOrgCenterRoute();
    const clientsAttentionPath = `${orgPortalPathForSection("clients", gymId)}?vista=atencion`;
    const teamPath = orgPortalPathForSection("team", gymId);
    const pageHeader = useOrgPortalPageHeader(ORG_HOME_TITLE);
    const gymCountMeta = isCenterScope ? null : gymCount > 1 ? gymCount : null;
    const figures = homeStatus === "ready" && home != null ? homeFigures(home, gymCountMeta) : [];

    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <OrgCenterAccessDeniedAlert />
                <OrgPortalHeader
                    eyebrow={pageHeader.eyebrow}
                    title={pageHeader.title}
                    subtitle={isCenterScope ? undefined : pageHeader.subtitle}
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
                                          tone={orgHomeKpiIconTone(index, figure.tone)}
                                          icon={FIGURE_ICONS[index]}
                                      />
                                  );
                                  if (index !== 0) {
                                      return (
                                          <div key={figure.label} className={ORG_PORTAL_KPI_GRID_CELL}>
                                              {card}
                                          </div>
                                      );
                                  }
                                  return (
                                      <a
                                          key={figure.label}
                                          href="#requiere-atencion"
                                          className={`${ORG_PORTAL_KPI_GRID_CELL} block rounded-xl`}
                                      >
                                          {card}
                                      </a>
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
                            <ul>
                                {home.queue.map((item) => (
                                    <li key={item.client_id} className={ORG_PORTAL_ROW}>
                                        <div className={ORG_PORTAL_ROW_MAIN}>
                                            <div className="min-w-0">
                                                <p className="truncate font-medium">
                                                    {personLabel(item.nombre, item.apellidos)}
                                                </p>
                                                <p className={ORG_PORTAL_META}>
                                                    {item.trainer_id == null
                                                        ? ORG_NO_TRAINER
                                                        : personLabel(item.trainer_nombre ?? "", item.trainer_apellidos ?? "")}
                                                    {item.home_gym_name ? ` · ${item.home_gym_name}` : ""}
                                                    {item.since ? ` · ${lastSessionLabel(item.since, today)}` : ""}
                                                </p>
                                            </div>
                                            <Link
                                                to={`${orgPortalPathForSection("clients", gymId)}?cliente=${item.client_id}`}
                                                className={buttonClass("ghost-primary", "sm")}
                                            >
                                                {ORG_HOME_SEE_CLIENT}
                                            </Link>
                                        </div>
                                        <Badge variant={NEXIA_TONE_BADGE_VARIANT[severityTone(item.severity)]}>
                                            {reasonLabel(item.code)}
                                        </Badge>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                    <section className={ORG_PORTAL_SECTION}>
                        <div className={ORG_PORTAL_SECTION_HEAD}>
                            <h2 className={ORG_PORTAL_SECTION_TITLE}>{ORG_HOME_TEAM_TITLE}</h2>
                            <Link to={teamPath} className={buttonClass("ghost", "sm")}>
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
                            <p className={ORG_PORTAL_META}>{ORG_HOME_EMPTY_TEAM_BODY}</p>
                        ) : (
                            <ul>
                                {trainers.map((trainer) => (
                                    <li key={trainer.trainer_id} className={ORG_PORTAL_ROW}>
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

function figuresOrSkeleton() {
    return Array.from({ length: 4 }, (_, index) => (
        <div key={index} className={ORG_PORTAL_KPI_GRID_CELL}>
            <NexiaSkeletonCard className="h-full min-h-[8.5rem]" />
        </div>
    ));
}
