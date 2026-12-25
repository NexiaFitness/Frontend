/**
 * OrgTeamView.tsx — Equipo con carga de la semana.
 * Contexto: F1-P5b. La semana incluye a quien ya aceptó y todavía no tiene clientes.
 * Notas de mantenimiento: «sin próxima sesión» solo se tiñe cuando es mayor que cero.
 * «Invitar al equipo» abre el alta de un puesto. No crea un cliente.
 * La oferta de entrenar va bajo el título, no en la fila de ese botón.
 * Dejar de entrenar ocupa ese mismo sitio cuando ya entrena.
 * Por encima de 400: la tabla, las invitaciones y la oferta de entrenar son una sola pantalla.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React, { useMemo } from "react";
import type { OrgProfessionalInvitationPending, SupervisionTrainer } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { NexiaEmptyState, ResourceQueryState } from "@/components/ui/feedback";
import { NexiaFilterBar } from "@/components/ui/filters/NexiaFilterBar";
import { PaginationBar } from "@/components/ui/pagination/PaginationBar";
import { NexiaDataTable, type NexiaDataTableColumn, type NexiaSortDirection } from "@/components/ui/table";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useOrgPortalPageHeader } from "@/hooks/organization/useOrgPortalPageHeader";
import { personLabel, roleLabel } from "./orgSupervisionCopy";
import { teamRowKey } from "./orgSupervisionList";
import { OrgCoachingOffer } from "./OrgCoachingOffer";
import { OrgPortalHeader } from "./OrgPortalHeader";
import {
    ORG_ACCESS_EDIT,
    ORG_REMOVE,
    ORG_REMOVE_TITLE,
    ORG_COACHING_STOP,
    ORG_COLUMN_ACTIONS,
    ORG_COLUMN_CLIENTS,
    ORG_COLUMN_LAST_NAME,
    ORG_COLUMN_NAME,
    ORG_CELL_EMPTY,
    ORG_CENTER_FILTER_ALL,
    ORG_COLUMN_ROLE,
    ORG_COLUMN_SITE,
    ORG_ROLE_FILTER_ALL,
    ORG_ROLE_FILTER_LABEL,
    ORG_COLUMN_UPCOMING,
    ORG_COLUMN_WITHOUT_NEXT,
    ORG_EMPTY_FILTER_BODY,
    ORG_EMPTY_FILTER_TITLE,
    ORG_EMPTY_TEAM_ACTION,
    ORG_EMPTY_TEAM_BODY,
    ORG_EMPTY_TEAM_TITLE,
    ORG_INVITE_CANCEL,
    ORG_INVITE_LINK,
    ORG_INVITE_PENDING,
    ORG_INVITE_RESEND,
    ORG_INVITE_TEAM,
    ORG_FILTER_CLEAR,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_STACK,
    ORG_TEAM_CAPTION,
    ORG_TEAM_SEARCH_LABEL,
    ORG_TEAM_SEARCH_PLACEHOLDER,
    ORG_TEAM_TITLE,
    orgCountLabel,
} from "./organizationPortalPresentation";
import { ORG_PORTAL_PAGE_SIZE, type OrgSort } from "./orgPortalRoster";

export interface OrgTeamViewProps {
    trainers: SupervisionTrainer[];
    totalTrainers: number;
    trainerFigure: number;
    gyms: { id: number; name: string }[];
    showCenterFilter: boolean;
    roleOptions: { value: string; label: string }[];
    role: string;
    centerId: string;
    filteredCount: number;
    query: string;
    sort: OrgSort | null;
    page: number;
    totalPages: number;
    status: OrgQueryStatus;
    error: unknown;
    onQueryChange: (value: string) => void;
    onRoleChange: (value: string) => void;
    onCenterChange: (value: string) => void;
    onSortChange: (columnId: string, direction: NexiaSortDirection) => void;
    onPageChange: (page: number) => void;
    onClear: () => void;
    onRetry: () => void;
    onInvite: () => void;
    pending: OrgProfessionalInvitationPending[];
    invitationBusyId: number | null;
    invitationError: { id: number; message: string } | null;
    invitationLink: { id: number; link: string } | null;
    onResendInvitation: (invitationId: number) => void;
    onCancelInvitation: (invitationId: number) => void;
    coachingOffer: boolean;
    coachingBusy: boolean;
    coachingError: string | null;
    onStartCoaching: () => void;
    coachingStop: boolean;
    onStopCoaching: () => void;
    canEditAccess: boolean;
    onEditAccess: (trainer: SupervisionTrainer) => void;
    canRemove: boolean;
    canRemoveRow: (trainer: SupervisionTrainer) => boolean;
    onRemove: (trainer: SupervisionTrainer) => void;
}

export const OrgTeamView: React.FC<OrgTeamViewProps> = ({
    trainers,
    totalTrainers,
    trainerFigure,
    gyms,
    showCenterFilter,
    roleOptions,
    role,
    centerId,
    filteredCount,
    query,
    sort,
    page,
    totalPages,
    status,
    error,
    onQueryChange,
    onRoleChange,
    onCenterChange,
    onSortChange,
    onPageChange,
    onClear,
    onRetry,
    onInvite,
    pending,
    invitationBusyId,
    invitationError,
    invitationLink,
    onResendInvitation,
    onCancelInvitation,
    coachingOffer,
    coachingBusy,
    coachingError,
    onStartCoaching,
    coachingStop,
    onStopCoaching,
    canEditAccess,
    onEditAccess,
    canRemove,
    canRemoveRow,
    onRemove,
}) => {
    const columns = useMemo<NexiaDataTableColumn<SupervisionTrainer>[]>(
        () => [
            {
                id: "nombre",
                header: ORG_COLUMN_NAME,
                priority: 1,
                sortable: true,
                cell: (trainer) => trainer.nombre,
            },
            {
                id: "apellidos",
                header: ORG_COLUMN_LAST_NAME,
                priority: 1,
                sortable: true,
                listJoinWithPrevious: true,
                cell: (trainer) => trainer.apellidos,
            },
            {
                id: "role",
                header: ORG_COLUMN_ROLE,
                priority: 1,
                sortable: true,
                cell: (trainer) => roleLabel(trainer.role),
            },
            {
                id: "centers",
                header: ORG_COLUMN_SITE,
                priority: 3,
                cell: (trainer) => {
                    if (trainer.access_all_gyms) return ORG_CENTER_FILTER_ALL;
                    const names = trainer.gym_ids
                        .map((id) => gyms.find((gym) => gym.id === id)?.name)
                        .filter((name): name is string => name != null);
                    if (names.length === 0) {
                        return <span className="text-muted-foreground">{ORG_CELL_EMPTY}</span>;
                    }
                    return names.join(", ");
                },
            },
            {
                id: "active_clients",
                header: ORG_COLUMN_CLIENTS,
                priority: 2,
                sortable: true,
                cell: (trainer) => String(trainer.active_clients),
            },
            {
                id: "upcoming",
                header: ORG_COLUMN_UPCOMING,
                priority: 3,
                sortable: true,
                cell: (trainer) => String(trainer.upcoming_sessions_7d),
            },
            {
                id: "without_next",
                header: ORG_COLUMN_WITHOUT_NEXT,
                priority: 3,
                sortable: true,
                cell: (trainer) => (
                    <span className={trainer.clients_without_next_session > 0 ? "text-warning" : undefined}>
                        {trainer.clients_without_next_session}
                    </span>
                ),
            },
            ...(canEditAccess || canRemove
                ? [
                      {
                          id: "access",
                          header: ORG_COLUMN_ACTIONS,
                          priority: 1 as const,
                          cell: (trainer: SupervisionTrainer) =>
                              trainer.user_id == null ? null : (
                                  <span className="flex flex-wrap gap-1">
                                      {canEditAccess ? (
                                          <Button
                                              type="button"
                                              variant="ghost"
                                              size="sm"
                                              onClick={() => onEditAccess(trainer)}
                                              aria-label={`${ORG_ACCESS_EDIT} de ${personLabel(trainer.nombre, trainer.apellidos)}`}
                                          >
                                              {ORG_ACCESS_EDIT}
                                          </Button>
                                      ) : null}
                                      {canRemove && canRemoveRow(trainer) ? (
                                          <Button
                                              type="button"
                                              variant="ghost"
                                              size="sm"
                                              onClick={() => onRemove(trainer)}
                                              aria-label={`${ORG_REMOVE_TITLE} a ${personLabel(trainer.nombre, trainer.apellidos)}`}
                                          >
                                              {ORG_REMOVE}
                                          </Button>
                                      ) : null}
                                  </span>
                              ),
                      },
                  ]
                : []),
        ],
        [canEditAccess, canRemove, canRemoveRow, gyms, onEditAccess, onRemove],
    );

    const rosterEmpty = status === "ready" && totalTrainers === 0;
    const filterEmpty = status === "ready" && totalTrainers > 0 && filteredCount === 0;
    const filtersActive = query.trim().length > 0 || role !== "" || centerId !== "";
    const countSubtitle =
        status === "ready" && trainerFigure > 0
            ? orgCountLabel(trainerFigure, "entrenador", "entrenadores")
            : undefined;
    const pageHeader = useOrgPortalPageHeader(ORG_TEAM_TITLE, countSubtitle);

    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <OrgPortalHeader
                            eyebrow={pageHeader.eyebrow}
                            title={pageHeader.title}
                            subtitle={pageHeader.subtitle}
                        />
                        {status === "ready" && totalTrainers > 0 ? (
                            <Button type="button" onClick={onInvite}>
                                {ORG_INVITE_TEAM}
                            </Button>
                        ) : null}
                    </div>
                    {status === "ready" && coachingOffer ? (
                        <OrgCoachingOffer
                            align="start"
                            busy={coachingBusy}
                            error={coachingError}
                            onStart={onStartCoaching}
                        />
                    ) : null}
                    {status === "ready" && coachingStop ? (
                        <div className="flex flex-col items-start">
                            <Button type="button" variant="ghost" size="sm" onClick={onStopCoaching}>
                                {ORG_COACHING_STOP}
                            </Button>
                        </div>
                    ) : null}
                </div>
                {pending.length > 0 ? (
                    <section className="flex flex-col gap-2">
                        <h2 className="text-sm font-medium text-foreground">{ORG_INVITE_PENDING}</h2>
                        <ul className="flex flex-col gap-2 text-sm">
                            {pending.map((row) => {
                                const busy = invitationBusyId === row.id;
                                return (
                                    <li key={row.id} className="flex flex-col gap-1">
                                        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                                            <span className="text-muted-foreground">
                                                {row.email} · {roleLabel(row.role)}
                                            </span>
                                            <span className="flex flex-wrap gap-1">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    disabled={busy}
                                                    aria-label={`${ORG_INVITE_RESEND} la invitación de ${row.email}`}
                                                    onClick={() => onResendInvitation(row.id)}
                                                >
                                                    {ORG_INVITE_RESEND}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    disabled={busy}
                                                    aria-label={`${ORG_INVITE_CANCEL} la invitación de ${row.email}`}
                                                    onClick={() => onCancelInvitation(row.id)}
                                                >
                                                    {ORG_INVITE_CANCEL}
                                                </Button>
                                            </span>
                                        </div>
                                        {invitationError?.id === row.id ? (
                                            <p className="text-sm text-destructive" role="alert">
                                                {invitationError.message}
                                            </p>
                                        ) : null}
                                        {invitationLink?.id === row.id ? (
                                            <p className="text-sm text-muted-foreground">
                                                {ORG_INVITE_LINK}{" "}
                                                <a className="underline" href={invitationLink.link}>
                                                    {invitationLink.link}
                                                </a>
                                            </p>
                                        ) : null}
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ) : null}
                {status === "error" ? (
                    <ResourceQueryState error={error} resource="generic" onRetry={onRetry} />
                ) : rosterEmpty ? (
                    <NexiaEmptyState
                        title={ORG_EMPTY_TEAM_TITLE}
                        description={ORG_EMPTY_TEAM_BODY}
                        action={
                            <Button type="button" onClick={onInvite}>
                                {ORG_EMPTY_TEAM_ACTION}
                            </Button>
                        }
                    />
                ) : (
                    <>
                        {status === "ready" ? (
                            <NexiaFilterBar
                                search={{
                                    value: query,
                                    onChange: onQueryChange,
                                    label: ORG_TEAM_SEARCH_LABEL,
                                    placeholder: ORG_TEAM_SEARCH_PLACEHOLDER,
                                }}
                                selects={[
                                    {
                                        id: "org-team-role",
                                        label: ORG_ROLE_FILTER_LABEL,
                                        value: role,
                                        onChange: onRoleChange,
                                        options: [{ value: "", label: ORG_ROLE_FILTER_ALL }, ...roleOptions],
                                    },
                                    ...(showCenterFilter
                                        ? [
                                              {
                                                  id: "org-team-center",
                                                  label: ORG_COLUMN_SITE,
                                                  value: centerId,
                                                  onChange: onCenterChange,
                                                  options: [
                                                      { value: "", label: ORG_CENTER_FILTER_ALL },
                                                      ...gyms.map((gym) => ({
                                                          value: String(gym.id),
                                                          label: gym.name,
                                                      })),
                                                  ],
                                              },
                                          ]
                                        : []),
                                ]}
                                onClear={filtersActive ? onClear : undefined}
                                clearLabel={ORG_FILTER_CLEAR}
                                resultLabel={
                                    filtersActive
                                        ? orgCountLabel(filteredCount, "persona", "personas")
                                        : undefined
                                }
                            />
                        ) : null}
                        {filterEmpty ? (
                            <NexiaEmptyState title={ORG_EMPTY_FILTER_TITLE} description={ORG_EMPTY_FILTER_BODY} />
                        ) : (
                            <NexiaDataTable
                                caption={ORG_TEAM_CAPTION}
                                columns={columns}
                                rows={status === "ready" ? trainers : []}
                                getRowKey={(trainer) => teamRowKey(trainer)}
                                getRowLabel={(trainer) => personLabel(trainer.nombre, trainer.apellidos)}
                                sort={sort}
                                onSortChange={onSortChange}
                                status={status === "loading" ? "loading" : "ready"}
                                pagination={
                                    status === "ready" && totalPages > 1 ? (
                                        <PaginationBar
                                            currentPage={page}
                                            totalPages={totalPages}
                                            totalItems={filteredCount}
                                            pageSize={ORG_PORTAL_PAGE_SIZE}
                                            onPageChange={onPageChange}
                                        />
                                    ) : null
                                }
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    );
};
