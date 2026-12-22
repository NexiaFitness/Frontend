/**
 * OrgResponsibleModal.tsx — Asignar o reasignar al responsable de un cliente.
 * Contexto: F1-P4. El pie es Cancelar y el primario. Quien no cubre la sede
 * se ve desactivado, con el motivo.
 * Notas de mantenimiento: no apila otra decisión. Soltar al cliente no está aquí.
 * @author Frontend Team
 * @since 2026-12-04
 */

import React, { useEffect, useState } from "react";
import type { SearchOption } from "@nexia/shared/utils/text/searchText";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback";
import { NexiaSearchPicker } from "@/components/ui/forms";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import {
    ORG_INVITE_CANCEL,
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
    /** Citas de agenda que se quedan con el entrenador anterior. */
    note?: string | null;
    onClose: () => void;
    onSubmit: (trainerId: number) => void;
}

export const OrgResponsibleModal: React.FC<OrgResponsibleModalProps> = ({
    open,
    mode,
    clientName,
    options,
    unavailable,
    sending,
    error,
    note = null,
    onClose,
    onSubmit,
}) => {
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [localError, setLocalError] = useState<string | null>(null);
    const selected = options.find((option) => option.value === selectedId) ?? null;

    useEffect(() => {
        if (!open) return;
        setSelectedId(null);
        setLocalError(null);
    }, [open, clientName, mode]);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (sending) return;
        if (selectedId == null) {
            setLocalError(ORG_RESPONSIBLE_REQUIRED);
            return;
        }
        onSubmit(selectedId);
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
                    <Button type="submit" form="org-responsible-form" isLoading={sending}>
                        {mode}
                    </Button>
                </div>
            }
        >
            <form id="org-responsible-form" className="flex flex-col gap-4" onSubmit={submit}>
                {error != null ? <Alert variant="error" title={error} /> : null}
                {localError != null ? <Alert variant="error" title={localError} /> : null}
                <div className="flex flex-col gap-2">
                    <p className="text-sm font-medium text-foreground">{ORG_RESPONSIBLE_CHOSEN}</p>
                    <p className="text-sm text-muted-foreground">{selected?.label ?? ORG_RESPONSIBLE_REQUIRED}</p>
                    <NexiaSearchPicker
                        title={ORG_RESPONSIBLE_PICK}
                        options={options}
                        unavailable={unavailable}
                        onSelect={(trainerId) => {
                            setSelectedId(trainerId);
                            setLocalError(null);
                        }}
                        searchPlaceholder={ORG_RESPONSIBLE_SEARCH}
                        emptyText={ORG_RESPONSIBLE_EMPTY}
                        triggerLabel={ORG_RESPONSIBLE_PICK}
                        disabled={sending}
                    />
                </div>
                {note != null ? <Alert variant="warning" title={note} compact /> : null}
            </form>
        </NexiaPremiumModal>
    );
};
