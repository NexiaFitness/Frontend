/**
 * ScheduledSessionSummarySheet.tsx — Resumen de una cita en hoja inferior.
 * Contexto: en móvil el toque abre el resumen; Editar lleva a la página de edición.
 * Notas de mantenimiento: escritorio no monta esta hoja. Cerrar y el fondo cierran sin navegar.
 * @author Frontend Team
 * @since 9.3.0
 */

import React from "react";
import {
    appointmentClientLabel,
    scheduledSessionTypeLabel,
    sessionLocationLabel,
    type ScheduledSession,
} from "@nexia/shared/types/scheduling";
import { Button } from "@/components/ui/buttons";
import { BottomSheet } from "@/components/ui/layout/BottomSheet";
import {
    scheduledSessionDay,
    scheduledSessionHour,
    scheduledSessionStatus,
} from "./scheduledSessionPresentation";
import {
    TRAINER_AGENDA_COPY,
    TRAINER_AGENDA_SHEET_FACT,
    TRAINER_AGENDA_SHEET_FACTS,
    TRAINER_AGENDA_SHEET_FOOTER,
    TRAINER_AGENDA_SHEET_LABEL,
    TRAINER_AGENDA_SHEET_LINK,
    TRAINER_AGENDA_SHEET_VALUE,
    TRAINER_AGENDA_WIDE,
} from "./trainerAgendaPresentation";

export interface ScheduledSessionSummarySheetProps {
    session: ScheduledSession | null;
    onClose: () => void;
    onEdit: (session: ScheduledSession) => void;
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className={TRAINER_AGENDA_SHEET_FACT}>
            <dt className={TRAINER_AGENDA_SHEET_LABEL}>{label}</dt>
            <dd className={TRAINER_AGENDA_SHEET_VALUE}>{children}</dd>
        </div>
    );
}

export const ScheduledSessionSummarySheet: React.FC<ScheduledSessionSummarySheetProps> = ({
    session,
    onClose,
    onEdit,
}) => {
    if (session == null) return null;

    const status = scheduledSessionStatus(session.status);
    const when = `${scheduledSessionDay(session, {
        weekday: "long",
        day: "numeric",
        month: "long",
    })} · ${scheduledSessionHour(session)}–${session.end_time.slice(0, 5)}`;
    const meetingLink = session.meeting_link?.trim() ?? "";

    return (
        <BottomSheet
            isOpen
            onClose={onClose}
            title={appointmentClientLabel(session)}
            subtitle={when}
            footer={
                <div className={TRAINER_AGENDA_SHEET_FOOTER}>
                    <Button type="button" variant="ghost-primary" className={TRAINER_AGENDA_WIDE} onClick={onClose}>
                        {TRAINER_AGENDA_COPY.close}
                    </Button>
                    <Button type="button" variant="primary" className={TRAINER_AGENDA_WIDE} onClick={() => onEdit(session)}>
                        {TRAINER_AGENDA_COPY.edit}
                    </Button>
                </div>
            }
        >
            <dl className={TRAINER_AGENDA_SHEET_FACTS}>
                <Fact label="Tipo">{scheduledSessionTypeLabel(session.session_type)}</Fact>
                <Fact label="Estado">{status.label}</Fact>
                {session.location ? <Fact label="Lugar">{sessionLocationLabel(session.location)}</Fact> : null}
                {meetingLink ? (
                    <Fact label={TRAINER_AGENDA_COPY.meetingLink}>
                        <a
                            href={meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={TRAINER_AGENDA_SHEET_LINK}
                        >
                            {TRAINER_AGENDA_COPY.joinMeeting}
                        </a>
                    </Fact>
                ) : null}
                {session.notes?.trim() ? <Fact label="Notas">{session.notes}</Fact> : null}
            </dl>
        </BottomSheet>
    );
};
