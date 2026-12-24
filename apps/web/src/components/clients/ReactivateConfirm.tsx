/**
 * ReactivateConfirm.tsx — Volver a dar de alta con el centro y el entrenador de antes.
 * Contexto: sus citas vuelven con el cliente. Si mientras estaba de baja esa hora se ocupó, se
 * cambia o se cancela aquí mismo.
 * Notas de mantenimiento: quien lleva el centro ve el nombre del entrenador. Un entrenador solo
 * recupera a los suyos, así que se le habla de su propia agenda y no se pide la lista del equipo.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import { useSelector } from "react-redux";
import { selectOrgRole } from "@nexia/shared";
import { AppointmentHandoverBlock } from "@/components/organization/AppointmentHandoverBlock";
import { reactivatedLabel } from "@/components/organization/orgClientTransferCopy";
import { useToast } from "@/components/ui/feedback";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import { useClientServiceChange } from "@/hooks/clients/useClientServiceChange";
import { useAppointmentHandover } from "@/hooks/organization/useAppointmentHandover";
import { useOrgTrainerSeats } from "@/hooks/organization/useOrgTrainerSeats";
import { REACTIVATE_SAME_TRAINER, REACTIVATE_TITLE, actionTitle, reactivateBody } from "./clientLeavePresentation";

interface ReactivateConfirmProps {
    orgId: number;
    client: { id: number; name: string };
    previousTrainerId: number | null;
    /** Espacio propio de un entrenador: es dueño, pero quien vuelve es su cliente. */
    personal: boolean;
    onClose: () => void;
}

export const ReactivateConfirm: React.FC<ReactivateConfirmProps> = (props) => {
    const orgRole = useSelector(selectOrgRole);
    const leads = !props.personal && (orgRole === "org_owner" || orgRole === "org_manager");
    return leads ? <ReactivateByLead {...props} /> : <ReactivateDialog {...props} leads={false} trainerName={null} />;
};

const ReactivateByLead: React.FC<ReactivateConfirmProps> = (props) => {
    const { seats } = useOrgTrainerSeats();
    const seat = seats.find((item) => item.trainerId === props.previousTrainerId);
    const trainerName = props.previousTrainerId == null ? null : (seat?.label ?? REACTIVATE_SAME_TRAINER);
    return <ReactivateDialog {...props} leads trainerName={trainerName} />;
};

const ReactivateDialog: React.FC<ReactivateConfirmProps & { leads: boolean; trainerName: string | null }> = ({
    orgId,
    client,
    previousTrainerId,
    leads,
    trainerName,
    onClose,
}) => {
    const { showSuccess } = useToast();
    const service = useClientServiceChange(orgId);
    const handover = useAppointmentHandover({
        orgId,
        clientIds: [client.id],
        active: previousTrainerId != null,
    });
    const busy = service.pending != null;
    const { clashing, changed, passing } = handover.groups;
    const hasBody =
        service.error != null ||
        handover.reading ||
        handover.failed ||
        clashing.length + changed.length + passing.length > 0;

    const confirm = async () => {
        if (!(await service.run("reactivate", client.id, handover.decisions))) {
            handover.refresh();
            return;
        }
        onClose();
        showSuccess(reactivatedLabel(client.name));
    };

    return (
        <NexiaPremiumConfirmModal
            isOpen
            onClose={() => {
                if (!busy) onClose();
            }}
            onConfirm={() => void confirm()}
            isLoading={busy}
            confirmDisabled={!handover.ready}
            confirmVariant="primary"
            title={actionTitle(REACTIVATE_TITLE, client.name)}
            confirmLabel={REACTIVATE_TITLE}
            description={reactivateBody(leads, trainerName)}
            bodyContent={
                hasBody ? (
                    <div className="flex flex-col gap-4">
                        {service.error ? (
                            <p role="alert" className="text-sm text-destructive">
                                {service.error}
                            </p>
                        ) : null}
                        <AppointmentHandoverBlock
                            handover={handover}
                            purpose="volver a dar de alta"
                            trainerName={trainerName}
                            disabled={busy}
                        />
                    </div>
                ) : undefined
            }
        />
    );
};
