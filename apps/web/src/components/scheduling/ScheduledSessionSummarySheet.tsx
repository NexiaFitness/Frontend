/**
 * ScheduledSessionSummarySheet.tsx — Resumen de una cita en hoja inferior.
 * Contexto: en móvil el toque abre el resumen; Editar lleva a la página de edición.
 * Notas de mantenimiento: escritorio no monta esta hoja. Las notas de la cita se muestran
 * como notas de la cita, sin leyendas internas.
 * @author Frontend Team
 * @since 2026-12-25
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

export interface ScheduledSessionSummarySheetProps {
    session: ScheduledSession | null;
    onClose: () => void;
    onEdit: (session: ScheduledSession) => void;
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex items-baseline justify-between gap-4 border-t border-border/60 py-3 first:border-t-0">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-right text-sm font-medium text-foreground">{children}</dd>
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

    return (
        <BottomSheet
            isOpen
            onClose={onClose}
            title={appointmentClientLabel(session)}
            subtitle={when}
            footer={
                <Button
                    type="button"
                    className="min-h-touch w-full"
                    onClick={() => onEdit(session)}
                >
                    Editar
                </Button>
            }
        >
            <dl>
                <Fact label="Tipo">{scheduledSessionTypeLabel(session.session_type)}</Fact>
                <Fact label="Estado">{status.label}</Fact>
                {session.location ? (
                    <Fact label="Lugar">{sessionLocationLabel(session.location)}</Fact>
                ) : null}
                {session.notes?.trim() ? <Fact label="Notas">{session.notes}</Fact> : null}
            </dl>
        </BottomSheet>
    );
};
