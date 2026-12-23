/**
 * OrgRemoveMemberModal.tsx — Quitar un puesto y, si lleva clientes, el destino.
 * Contexto: F1-P4. El aviso de sede sin responsable no bloquea.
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
    ORG_INVITE_CANCEL,
    ORG_REMOVE,
    ORG_REMOVE_GYMS,
    ORG_REMOVE_NONE,
    ORG_REMOVE_TITLE,
    orgRemovalClientLabel,
} from "./organizationPortalPresentation";

export interface OrgRemoveMemberModalProps {
    open: boolean;
    personName: string;
    destination: ClientDestination;
    gymNames: readonly string[];
    options: readonly SearchOption<number>[];
    unavailable: ReadonlyMap<number, string>;
    loading: boolean;
    sending: boolean;
    error: string | null;
    onClose: () => void;
    onSubmit: () => void;
}

export const OrgRemoveMemberModal: React.FC<OrgRemoveMemberModalProps> = ({
    open,
    personName,
    destination,
    gymNames,
    options,
    unavailable,
    loading,
    sending,
    error,
    onClose,
    onSubmit,
}) => {
    const busy = loading || sending;

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!busy) onSubmit();
    };

    return (
        <NexiaPremiumModal
            isOpen={open}
            onClose={onClose}
            isLoading={busy}
            title={ORG_REMOVE_TITLE}
            description={personName}
            footer={
                <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                    <Button type="button" variant="ghost-primary" onClick={onClose} disabled={busy}>
                        {ORG_INVITE_CANCEL}
                    </Button>
                    <Button
                        type="submit"
                        variant="outline-destructive"
                        form="org-remove-member-form"
                        isLoading={sending}
                        disabled={loading || !destination.ready}
                    >
                        {ORG_REMOVE}
                    </Button>
                </div>
            }
        >
            <form id="org-remove-member-form" className="flex flex-col gap-4" onSubmit={submit}>
                {error != null ? <Alert variant="error" title={error} /> : null}
                {loading ? null : destination.needed ? (
                    <p className="text-sm text-foreground">{orgRemovalClientLabel(destination.clientCount)}</p>
                ) : (
                    <p className="text-sm text-muted-foreground">{ORG_REMOVE_NONE}</p>
                )}
                {gymNames.length > 0 ? (
                    <Alert variant="warning" title={ORG_REMOVE_GYMS} description={gymNames.join(", ")} />
                ) : null}
                {destination.needed ? (
                    <OrgClientDestinationFields
                        destination={destination}
                        options={options}
                        unavailable={unavailable}
                        purpose="quitar"
                        disabled={busy}
                    />
                ) : null}
            </form>
        </NexiaPremiumModal>
    );
};
