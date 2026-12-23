/**
 * OrgResponsibleModal.tsx — Asignar o reasignar al responsable de un cliente.
 * Contexto: F1-P4. El pie es Cancelar y el primario. Quien no cubre la sede
 * se ve desactivado, con el motivo.
 * Notas de mantenimiento: no apila otra decisión. Las citas que coinciden se resuelven dentro.
 * El primario se activa al elegir entrenador y no quedar citas por resolver.
 * @author Frontend Team
 * @since 2026-12-04
 */

import React from "react";
import type { SearchOption } from "@nexia/shared/utils/text/searchText";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import type { AppointmentHandover } from "@/hooks/organization/useAppointmentHandover";
import { AppointmentHandoverBlock } from "./AppointmentHandoverBlock";
import { OrgTrainerPickerField } from "./OrgTrainerPickerField";
import {
    ORG_COLUMN_TRAINER,
    ORG_INVITE_CANCEL,
    ORG_RESPONSIBLE_REQUIRED,
} from "./organizationPortalPresentation";
import { currentTrainerLabel, ORG_TRAINER_NEW, responsibleTitle } from "./orgTrainerPresentation";

export interface OrgResponsibleModalProps {
    open: boolean;
    mode: "Asignar" | "Reasignar";
    clientName: string;
    /** Quien lo lleva ahora. */
    currentTrainerName: string | null;
    options: readonly SearchOption<number>[];
    unavailable: ReadonlyMap<number, string>;
    /** Los entrenadores aún se están leyendo. */
    reading?: boolean;
    sending: boolean;
    error: string | null;
    /** El elegido. */
    trainerId: number | null;
    trainerName: string | null;
    handover: AppointmentHandover;
    onChoose: (trainerId: number) => void;
    onClose: () => void;
    onSubmit: () => void;
}

export const OrgResponsibleModal: React.FC<OrgResponsibleModalProps> = ({
    open,
    mode,
    clientName,
    currentTrainerName,
    options,
    unavailable,
    reading,
    sending,
    error,
    trainerId,
    trainerName,
    handover,
    onChoose,
    onClose,
    onSubmit,
}) => {
    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        onSubmit();
    };

    return (
        <NexiaPremiumModal
            isOpen={open}
            onClose={onClose}
            isLoading={sending}
            title={responsibleTitle(mode, clientName)}
            description={currentTrainerLabel(currentTrainerName)}
            footer={
                <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                    <Button type="button" variant="ghost-primary" onClick={onClose} disabled={sending}>
                        {ORG_INVITE_CANCEL}
                    </Button>
                    <Button
                        type="submit"
                        form="org-responsible-form"
                        isLoading={sending}
                        disabled={trainerId == null || !handover.ready}
                    >
                        {mode}
                    </Button>
                </div>
            }
        >
            <form id="org-responsible-form" className="flex flex-col gap-4" onSubmit={submit}>
                {error != null ? <Alert variant="error" title={error} /> : null}
                <OrgTrainerPickerField
                    legend={mode === "Asignar" ? ORG_COLUMN_TRAINER : ORG_TRAINER_NEW}
                    options={options}
                    unavailable={unavailable}
                    trainerId={trainerId}
                    prompt={ORG_RESPONSIBLE_REQUIRED}
                    disabled={sending}
                    reading={reading}
                    onChoose={onChoose}
                />
                <AppointmentHandoverBlock
                    handover={handover}
                    purpose={mode === "Asignar" ? "asignar" : "reasignar"}
                    trainerName={trainerName}
                    disabled={sending}
                />
            </form>
        </NexiaPremiumModal>
    );
};
