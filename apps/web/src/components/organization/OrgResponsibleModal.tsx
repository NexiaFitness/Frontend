/**
 * OrgResponsibleModal.tsx — Asignar o reasignar al responsable de un cliente.
 * Contexto: F1-P4. El pie es Cancelar y el primario. Quien no cubre la sede
 * se ve desactivado, con el motivo.
 * Notas de mantenimiento: no apila otra decisión. Las citas que coinciden se resuelven dentro.
 * @author Frontend Team
 * @since 2026-12-04
 */

import React from "react";
import type { SearchOption } from "@nexia/shared/utils/text/searchText";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback";
import { NexiaSearchPicker } from "@/components/ui/forms";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import type { AppointmentHandover } from "@/hooks/organization/useAppointmentHandover";
import { AppointmentHandoverBlock } from "./AppointmentHandoverBlock";
import {
    ORG_INVITE_CANCEL,
    ORG_PORTAL_META,
    ORG_RESPONSIBLE_CHOSEN,
    ORG_RESPONSIBLE_EMPTY,
    ORG_RESPONSIBLE_PICK,
    ORG_RESPONSIBLE_REQUIRED,
    ORG_RESPONSIBLE_SEARCH,
} from "./organizationPortalPresentation";

export interface OrgResponsibleModalProps {
    open: boolean;
    mode: "Asignar" | "Reasignar";
    clientName: string;
    options: readonly SearchOption<number>[];
    unavailable: ReadonlyMap<number, string>;
    sending: boolean;
    error: string | null;
    /** El elegido. */
    trainerName: string | null;
    /** Se intentó guardar sin elegir. */
    missing: boolean;
    handover: AppointmentHandover;
    onChoose: (trainerId: number) => void;
    onClose: () => void;
    onSubmit: () => void;
}

export const OrgResponsibleModal: React.FC<OrgResponsibleModalProps> = ({
    open,
    mode,
    clientName,
    options,
    unavailable,
    sending,
    error,
    trainerName,
    missing,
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
            title={mode}
            description={clientName}
            footer={
                <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                    <Button type="button" variant="ghost" onClick={onClose} disabled={sending}>
                        {ORG_INVITE_CANCEL}
                    </Button>
                    <Button type="submit" form="org-responsible-form" isLoading={sending} disabled={!handover.ready}>
                        {mode}
                    </Button>
                </div>
            }
        >
            <form id="org-responsible-form" className="flex flex-col gap-4" onSubmit={submit}>
                {error != null ? <Alert variant="error" title={error} /> : null}
                <div className="flex flex-col gap-2">
                    <p className="text-sm font-medium text-foreground">{ORG_RESPONSIBLE_CHOSEN}</p>
                    <p
                        className={missing ? "text-sm text-destructive" : ORG_PORTAL_META}
                        role={missing ? "alert" : undefined}
                    >
                        {trainerName ?? ORG_RESPONSIBLE_REQUIRED}
                    </p>
                    <NexiaSearchPicker
                        title={ORG_RESPONSIBLE_PICK}
                        options={options}
                        unavailable={unavailable}
                        onSelect={onChoose}
                        searchPlaceholder={ORG_RESPONSIBLE_SEARCH}
                        emptyText={ORG_RESPONSIBLE_EMPTY}
                        triggerLabel={ORG_RESPONSIBLE_PICK}
                        disabled={sending}
                    />
                </div>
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
