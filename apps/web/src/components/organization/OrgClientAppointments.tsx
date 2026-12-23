/**
 * OrgClientAppointments.tsx — Citas por delante en la ficha de cliente de la empresa.
 * Contexto: quien lleva el centro las ve y puede cancelarlas, tenga o no entrenador el cliente.
 * Notas de mantenimiento: cancelar abre una sola confirmación. La sección que lo envuelve está en
 * OrgClientHistoryView, para plegarse en móvil como las demás.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import { appointmentKey } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals/NexiaPremiumConfirmModal";
import type { OrgClientAppointmentsState } from "@/hooks/organization/useOrgClientAppointments";
import { AppointmentRow } from "./AppointmentRow";
import {
    APPOINTMENTS_FAILED,
    APPOINTMENTS_READING,
    APPOINTMENTS_RETRY,
    APPOINTMENT_CANCEL,
    CLIENT_APPOINTMENTS_EMPTY,
    CLIENT_APPOINTMENT_KEEP,
    detailLabel,
    whenLabel,
} from "./appointmentHandoverCopy";
import { APPOINTMENT_DETAIL, APPOINTMENT_ERROR, APPOINTMENT_LIST } from "./appointmentHandoverPresentation";

interface OrgClientAppointmentsProps {
    appointments: OrgClientAppointmentsState;
}

export const OrgClientAppointments: React.FC<OrgClientAppointmentsProps> = ({ appointments }) => {
    const { items, target } = appointments;

    if (appointments.reading) {
        return (
            <p className={APPOINTMENT_DETAIL} role="status">
                {APPOINTMENTS_READING}
            </p>
        );
    }
    if (appointments.failed) {
        return (
            <Alert
                variant="error"
                compact
                title={APPOINTMENTS_FAILED}
                action={
                    <Button type="button" variant="ghost-primary" onClick={appointments.retry}>
                        {APPOINTMENTS_RETRY}
                    </Button>
                }
            />
        );
    }
    return (
        <>
            {items.length === 0 ? (
                <p className={APPOINTMENT_DETAIL}>{CLIENT_APPOINTMENTS_EMPTY}</p>
            ) : (
                <ul className={APPOINTMENT_LIST}>
                    {items.map((item) => (
                        <AppointmentRow
                            key={appointmentKey(item)}
                            item={item}
                            actions={
                                <Button
                                    type="button"
                                    variant="ghost-primary"
                                    aria-label={`${APPOINTMENT_CANCEL}: ${whenLabel(item)}`}
                                    onClick={() => appointments.ask(item)}
                                >
                                    {APPOINTMENT_CANCEL}
                                </Button>
                            }
                        />
                    ))}
                </ul>
            )}
            <NexiaPremiumConfirmModal
                isOpen={target != null}
                onClose={() => {
                    if (!appointments.cancelling) appointments.ask(null);
                }}
                onConfirm={() => void appointments.confirm()}
                isLoading={appointments.cancelling}
                title={APPOINTMENT_CANCEL}
                description={target == null ? null : `${whenLabel(target)}. ${detailLabel(target, true)}.`}
                cancelLabel={CLIENT_APPOINTMENT_KEEP}
                confirmLabel={APPOINTMENT_CANCEL}
                bodyContent={
                    appointments.error == null ? undefined : (
                        <p role="alert" className={APPOINTMENT_ERROR}>
                            {appointments.error}
                        </p>
                    )
                }
            />
        </>
    );
};
