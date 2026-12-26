/**
 * AppointmentStatusSection.tsx — En qué estado está la cita y qué se puede hacer con ella.
 * Contexto: Editar cita. Sustituye a la lista de estados: un botón por acción, y desde cualquier
 * estado se puede volver atrás (appointmentStatus en shared).
 * Notas de mantenimiento: cada botón guarda al momento, y lo escrito con él. Solo cancelar pide
 * confirmación, y no guarda nada más. Un botón apagado dice siempre por qué. Al usarlo desaparece:
 * el foco pasa al título (useFocusHome).
 * @author Frontend Team
 * @since 9.2.0
 */

import React, { useRef, useState } from "react";
import type { AppointmentFormState } from "@nexia/shared/hooks/scheduling/useAppointmentForm";
import type { SessionStatus } from "@nexia/shared/types/scheduling";
import {
    appointmentActions,
    appointmentStatusHint,
    type AppointmentAction,
} from "@nexia/shared/utils/scheduling/appointmentStatus";
import { cn } from "@/lib/utils";
import { Button, type ButtonVariant } from "@/components/ui/buttons";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import { NEXIA_FOCUS_HOME } from "@/components/ui/surface/layerPresentation";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { useFocusHome } from "@/hooks/ui/useFocusHome";
import { scheduledSessionStatus } from "./scheduledSessionPresentation";
import {
    APPOINTMENT_CARD,
    APPOINTMENT_CARD_TITLE,
    APPOINTMENT_COPY,
    APPOINTMENT_MUTED,
    APPOINTMENT_STATUS_ACTIONS,
    APPOINTMENT_STATUS_NOTES,
    APPOINTMENT_STATUS_ROW,
    APPOINTMENT_STATUS_TAG,
    APPOINTMENT_WIDE_BUTTON,
    appointmentNotYetText,
} from "./appointmentFormPresentation";

const BUTTON: Record<AppointmentAction["weight"], ButtonVariant> = {
    main: "outline-primary",
    other: "ghost-primary",
    cancel: "outline-destructive",
};

interface AppointmentStatusSectionProps {
    status: SessionStatus;
    isSaving: boolean;
    form: AppointmentFormState;
    onAction: (action: AppointmentAction) => void;
}

export const AppointmentStatusSection: React.FC<AppointmentStatusSectionProps> = ({
    status,
    isSaving,
    form,
    onAction,
}) => {
    const zoneRef = useRef<HTMLElement>(null);
    useFocusHome(zoneRef);
    const [asked, setAsked] = useState<AppointmentAction | null>(null);
    const look = scheduledSessionStatus(status);
    const actions = appointmentActions(status);
    const blocks = actions.map(({ to }) => form.blockedAs(to));
    const notes = [
        blocks.includes("notYet") ? appointmentNotYetText(form.draft) : null,
        blocks.includes("taken") ? APPOINTMENT_COPY.takenAction : null,
    ].filter((note) => note != null);
    if (notes.length === 0) notes.push(appointmentStatusHint(status));
    if (form.isChanged) notes.push(APPOINTMENT_COPY.savesChanges);
    return (
        <section ref={zoneRef} className={APPOINTMENT_CARD} aria-label={APPOINTMENT_COPY.status}>
            <NexiaGlassAccentRim />
            <h2 data-focus-home tabIndex={-1} className={cn(APPOINTMENT_CARD_TITLE, NEXIA_FOCUS_HOME)}>
                {APPOINTMENT_COPY.status}
            </h2>
            <div className={APPOINTMENT_STATUS_ROW}>
                <span className={cn(APPOINTMENT_STATUS_TAG, look.tag)}>{look.label}</span>
            </div>
            <div className={APPOINTMENT_STATUS_NOTES}>
                {notes.map((note) => (
                    <p key={note} className={APPOINTMENT_MUTED}>
                        {note}
                    </p>
                ))}
            </div>
            <div className={APPOINTMENT_STATUS_ACTIONS}>
                {actions.map((action, index) => (
                    <Button
                        key={action.to}
                        type="button"
                        variant={BUTTON[action.weight]}
                        size="sm"
                        className={APPOINTMENT_WIDE_BUTTON}
                        disabled={isSaving || blocks[index] != null}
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
                description={
                    form.isChanged
                        ? `${APPOINTMENT_COPY.cancelAsk} ${APPOINTMENT_COPY.cancelKeeps}`
                        : APPOINTMENT_COPY.cancelAsk
                }
                confirmLabel="Cancelar cita"
                cancelLabel="Volver"
            />
        </section>
    );
};
