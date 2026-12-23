/**
 * OrgStopCoachingModal.tsx — Dejar de entrenar y, si lleva clientes, el destino.
 * Contexto: F1-FICHA-CONTEXTO. El puesto de administrador o de responsable sigue.
 * Notas de mantenimiento: sin clientes no pide destino. Las sesiones no se borran.
 * @author Frontend Team
 * @since 2026-12-04
 */

import React from "react";
import type { SearchOption } from "@nexia/shared/utils/text/searchText";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import type { ClientDestination } from "@/hooks/organization/useClientDestination";
import { OrgClientDestinationFields } from "./OrgClientDestinationFields";
import {
    ORG_COACHING_STOP_CONFIRM,
    ORG_COACHING_STOP_NONE,
    ORG_COACHING_STOP_TITLE,
    ORG_INVITE_CANCEL,
    orgOwnClientLabel,
} from "./organizationPortalPresentation";

export interface OrgStopCoachingModalProps {
    open: boolean;
    destination: ClientDestination;
    options: readonly SearchOption<number>[];
    unavailable: ReadonlyMap<number, string>;
    loading: boolean;
    sending: boolean;
    error: string | null;
    onClose: () => void;
    onSubmit: () => void;
}

export const OrgStopCoachingModal: React.FC<OrgStopCoachingModalProps> = ({
    open,
    destination,
    options,
    unavailable,
    loading,
    sending,
    error,
    onClose,
    onSubmit,
}) => {
    const busy = loading || sending;
    const summary = loading
        ? undefined
        : destination.needed
          ? orgOwnClientLabel(destination.clientCount)
          : ORG_COACHING_STOP_NONE;

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!busy) onSubmit();
    };

    return (
        <NexiaPremiumModal
            isOpen={open}
            onClose={onClose}
            isLoading={busy}
            title={ORG_COACHING_STOP_TITLE}
            description={summary}
            footer={
                <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                    <Button type="button" variant="ghost-primary" onClick={onClose} disabled={busy}>
                        {ORG_INVITE_CANCEL}
                    </Button>
                    <Button
                        type="submit"
                        form="org-stop-coaching-form"
                        variant="outline-destructive"
                        isLoading={sending}
                        disabled={loading || !destination.ready}
                    >
                        {ORG_COACHING_STOP_CONFIRM}
                    </Button>
                </div>
            }
        >
            <form id="org-stop-coaching-form" className="flex flex-col gap-4" onSubmit={submit}>
                {error != null ? <Alert variant="error" title={error} /> : null}
                {destination.needed ? (
                    <OrgClientDestinationFields
                        destination={destination}
                        options={options}
                        unavailable={unavailable}
                        purpose="dejar de entrenar"
                        disabled={busy}
                    />
                ) : null}
            </form>
        </NexiaPremiumModal>
    );
};
