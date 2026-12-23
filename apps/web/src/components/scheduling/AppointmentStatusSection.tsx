/**
 * AppointmentStatusSection.tsx — En qué estado está la cita y qué se puede hacer con ella.
 * Contexto: Editar cita. Sustituye a la lista de estados: un botón por acción, y desde cualquier
 * estado se puede volver atrás (appointmentStatus en shared).
 * Notas de mantenimiento: cada botón guarda al momento. Solo cancelar pide confirmación.
 * @author Frontend Team
 * @since 9.2.0
 */

import React, { useState } from "react";
import type { SessionStatus } from "@nexia/shared/types/scheduling";
import {
    appointmentActions,
    appointmentStatusHint,
    type AppointmentAction,
} from "@nexia/shared/utils/scheduling/appointmentStatus";
import { cn } from "@/lib/utils";
import { Button, type ButtonVariant } from "@/components/ui/buttons";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import { scheduledSessionStatus } from "./scheduledSessionPresentation";
import {
    APPOINTMENT_CARD,
    APPOINTMENT_CARD_TITLE,
    APPOINTMENT_COPY,
    APPOINTMENT_MUTED,
    APPOINTMENT_STATUS_ACTIONS,
    APPOINTMENT_STATUS_ROW,
    APPOINTMENT_STATUS_TAG,
    APPOINTMENT_WIDE_BUTTON,
} from "./appointmentFormPresentation";

const BUTTON: Record<AppointmentAction["weight"], ButtonVariant> = {
    main: "outline-primary",
    other: "ghost-primary",
    cancel: "outline-destructive",
};

interface AppointmentStatusSectionProps {
    status: SessionStatus;
    isSaving: boolean;
    /** Si la hora elegida deja ponerla en ese estado. */
    fitsAs: (status: SessionStatus) => boolean;
    onAction: (action: AppointmentAction) => void;
}

export const AppointmentStatusSection: React.FC<AppointmentStatusSectionProps> = ({
    status,
    isSaving,
    fitsAs,
    onAction,
}) => {
    const [asked, setAsked] = useState<AppointmentAction | null>(null);
    const look = scheduledSessionStatus(status);
    const actions = appointmentActions(status);
    const isHourTaken = actions.some(({ to }) => !fitsAs(to));
    return (
        <section className={APPOINTMENT_CARD} aria-label={APPOINTMENT_COPY.status}>
            <h2 className={APPOINTMENT_CARD_TITLE}>{APPOINTMENT_COPY.status}</h2>
            <div className={APPOINTMENT_STATUS_ROW}>
                <span className={cn(APPOINTMENT_STATUS_TAG, look.tag)}>{look.label}</span>
                <p className={APPOINTMENT_MUTED}>
                    {isHourTaken ? APPOINTMENT_COPY.takenAction : appointmentStatusHint(status)}
                </p>
            </div>
            <div className={APPOINTMENT_STATUS_ACTIONS}>
                {actions.map((action) => (
                    <Button
                        key={action.to}
                        type="button"
                        variant={BUTTON[action.weight]}
                        size="sm"
                        className={APPOINTMENT_WIDE_BUTTON}
                        disabled={isSaving || !fitsAs(action.to)}
                        onClick={() => (action.weight === "cancel" ? setAsked(action) : onAction(action))}
                    >
                        {action.label}
                    </Button>
                ))}
            </div>
            <NexiaPremiumConfirmModal
                isOpen={asked != null}
                onClose={() => setAsked(null)}
                onConfirm={() => {
                    if (asked) onAction(asked);
                    setAsked(null);
                }}
                title="¿Cancelar esta cita?"
                description="Deja libre su hora en la agenda. Podrás volver a agendarla desde aquí."
                confirmLabel="Cancelar cita"
                cancelLabel="Volver"
            />
        </section>
    );
};
