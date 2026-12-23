/**
 * orgClientHistorySections.tsx — Qué secciones tiene la ficha de cliente y cuáles están vacías.
 * Contexto: con datos, una tarjeta; sin datos, una línea dentro de la tarjeta de vacías.
 * Notas de mantenimiento: unas citas que se están leyendo o que han fallado no están vacías. El
 * orden de la lista es el de la pantalla.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import type { OrgClientHistory } from "@nexia/shared";
import type { OrgClientAppointmentsState } from "@/hooks/organization/useOrgClientAppointments";
import { CLIENT_APPOINTMENTS_EMPTY, CLIENT_APPOINTMENTS_TITLE, clientAppointmentsTitle } from "./appointmentHandoverCopy";
import { OrgClientAppointments } from "./OrgClientAppointments";
import { OrgClientComplianceWeeks } from "./OrgClientComplianceWeeks";
import { OrgClientHistoryRow } from "./OrgClientHistoryRow";
import {
    orgClientHistoryEventDate,
    orgClientHistoryEventDetail,
    orgClientHistoryEventLabel,
} from "./orgClientHistoryCopy";
import {
    ORG_CLIENT_HISTORY_FOLLOWED,
    ORG_CLIENT_HISTORY_META,
    ORG_CLIENT_HISTORY_NO_EVENTS,
    ORG_CLIENT_HISTORY_NO_RATINGS,
    ORG_CLIENT_HISTORY_NO_UPCOMING,
    ORG_CLIENT_HISTORY_NO_WEEKS,
    ORG_CLIENT_HISTORY_NOT_FOLLOWED,
    ORG_CLIENT_HISTORY_RATINGS,
    ORG_CLIENT_HISTORY_TIMELINE,
    ORG_CLIENT_HISTORY_UPCOMING,
    ORG_CLIENT_HISTORY_UPCOMING_HINT,
    ORG_CLIENT_HISTORY_WEEKS,
    ORG_CLIENT_HISTORY_WEEKS_HINT,
    orgClientHistoryCount,
    orgClientHistorySessionStatus,
} from "./orgClientHistoryPresentation";

export interface OrgClientHistorySectionModel {
    id: string;
    title: string;
    /** Con texto, no hay nada que enseñar y se dice en una línea. */
    empty: string | null;
    /** En móvil, desplegada al entrar. */
    openFirst?: boolean;
    summary?: string;
    content: React.ReactNode;
}

function appointmentsSection(appointments: OrgClientAppointmentsState): OrgClientHistorySectionModel {
    const count = appointments.items.length;
    const nothing = !appointments.reading && !appointments.failed && count === 0;
    return {
        id: "org-client-appointments",
        title: nothing ? CLIENT_APPOINTMENTS_TITLE : clientAppointmentsTitle(count),
        empty: nothing ? CLIENT_APPOINTMENTS_EMPTY : null,
        openFirst: true,
        content: <OrgClientAppointments appointments={appointments} />,
    };
}

function weeksSection({ compliance_weeks: weeks }: OrgClientHistory): OrgClientHistorySectionModel {
    const withData = weeks.filter((week) => week.compliance_status === "value").length;
    return {
        id: "org-client-weeks",
        title: ORG_CLIENT_HISTORY_WEEKS,
        empty: withData === 0 ? ORG_CLIENT_HISTORY_NO_WEEKS : null,
        summary: orgClientHistoryCount(withData, "semana con dato", "semanas con dato"),
        content: (
            <div className="flex flex-col gap-4">
                <p className={ORG_CLIENT_HISTORY_META}>{ORG_CLIENT_HISTORY_WEEKS_HINT}</p>
                <OrgClientComplianceWeeks weeks={weeks} />
            </div>
        ),
    };
}

function ratingsSection({ ratings }: OrgClientHistory): OrgClientHistorySectionModel {
    return {
        id: "org-client-ratings",
        title: ORG_CLIENT_HISTORY_RATINGS,
        empty: ratings.length === 0 ? ORG_CLIENT_HISTORY_NO_RATINGS : null,
        summary: orgClientHistoryCount(ratings.length, "valoración", "valoraciones"),
        content: (
            <ul className="text-sm">
                {ratings.map((row) => (
                    <OrgClientHistoryRow
                        key={`${row.rated_on}-${row.rating}`}
                        note={row.followed_up ? ORG_CLIENT_HISTORY_FOLLOWED : ORG_CLIENT_HISTORY_NOT_FOLLOWED}
                    >
                        {`${row.rating} / 5 · ${orgClientHistoryEventDate(row.rated_on)}`}
                    </OrgClientHistoryRow>
                ))}
            </ul>
        ),
    };
}

function upcomingSection({ upcoming_sessions: sessions }: OrgClientHistory): OrgClientHistorySectionModel {
    return {
        id: "org-client-upcoming",
        title: ORG_CLIENT_HISTORY_UPCOMING,
        empty: sessions.length === 0 ? ORG_CLIENT_HISTORY_NO_UPCOMING : null,
        summary: orgClientHistoryCount(sessions.length, "sesión", "sesiones"),
        content: (
            <div className="flex flex-col gap-3">
                <p className={ORG_CLIENT_HISTORY_META}>{ORG_CLIENT_HISTORY_UPCOMING_HINT}</p>
                <ul className="text-sm">
                    {sessions.map((session, index) => (
                        <OrgClientHistoryRow
                            key={`${session.session_on}-${session.kind}-${index}`}
                            note={orgClientHistorySessionStatus(session.status)}
                        >
                            {`${orgClientHistoryEventDate(session.session_on)} · ${session.kind === "training" ? "Entreno" : "Sesión"}`}
                        </OrgClientHistoryRow>
                    ))}
                </ul>
            </div>
        ),
    };
}

function eventsSection({ events }: OrgClientHistory): OrgClientHistorySectionModel {
    return {
        id: "org-client-company",
        title: ORG_CLIENT_HISTORY_TIMELINE,
        empty: events.length === 0 ? ORG_CLIENT_HISTORY_NO_EVENTS : null,
        summary: orgClientHistoryCount(events.length, "cambio", "cambios"),
        content: (
            <ol className="text-sm">
                {events.map((event) => {
                    const detail = orgClientHistoryEventDetail(event);
                    return (
                        <OrgClientHistoryRow
                            key={`${event.occurred_at}-${event.event_type}`}
                            note={orgClientHistoryEventDate(event.occurred_at)}
                        >
                            <span className="font-medium">{orgClientHistoryEventLabel(event.event_type)}</span>
                            {detail.length > 0 ? ` · ${detail}` : ""}
                        </OrgClientHistoryRow>
                    );
                })}
            </ol>
        ),
    };
}

export function orgClientHistorySections(
    history: OrgClientHistory,
    appointments: OrgClientAppointmentsState,
): OrgClientHistorySectionModel[] {
    return [
        appointmentsSection(appointments),
        weeksSection(history),
        ratingsSection(history),
        upcomingSection(history),
        eventsSection(history),
    ];
}
