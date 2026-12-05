/**
 * OrgRemoveMemberModal.tsx — Quitar un puesto y, si lleva clientes, el destino.
 * Contexto: F1-P4. El aviso de sede sin responsable no bloquea.
 * Notas de mantenimiento: sin clientes no pide destino. Las sesiones no se borran.
 * @author Frontend Team
 * @since 2026-12-04
 */

import React, { useEffect, useState } from "react";
import type { SearchOption } from "@nexia/shared/utils/text/searchText";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback";
import { Checkbox, NexiaSearchPicker } from "@/components/ui/forms";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import {
    ORG_INVITE_CANCEL,
    ORG_REMOVE,
    ORG_REMOVE_DESTINATION,
    ORG_REMOVE_GYMS,
    ORG_REMOVE_NONE,
    ORG_REMOVE_RELEASE,
    ORG_REMOVE_TITLE,
    ORG_RESPONSIBLE_CHOSEN,
    ORG_RESPONSIBLE_EMPTY,
    ORG_RESPONSIBLE_PICK,
    ORG_RESPONSIBLE_SEARCH,
    orgRemovalClientLabel,
} from "./organizationPortalPresentation";

export interface OrgRemoveMemberModalProps {
    open: boolean;
    personName: string;
    clientCount: number;
    gymNames: readonly string[];
    options: readonly SearchOption<number>[];
    unavailable: ReadonlyMap<number, string>;
    loading: boolean;
    sending: boolean;
    error: string | null;
    onClose: () => void;
    onSubmit: (choice: { release: boolean; trainerId: number | null }) => void;
}

export const OrgRemoveMemberModal: React.FC<OrgRemoveMemberModalProps> = ({
    open,
    personName,
    clientCount,
    gymNames,
    options,
    unavailable,
    loading,
    sending,
    error,
    onClose,
    onSubmit,
}) => {
    const [release, setRelease] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [localError, setLocalError] = useState<string | null>(null);
    const needsDestination = clientCount > 0;
    const selected = options.find((option) => option.value === selectedId) ?? null;
    const busy = loading || sending;

    useEffect(() => {
        if (!open) return;
        setRelease(false);
        setSelectedId(null);
        setLocalError(null);
    }, [open, personName]);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (busy) return;
        if (needsDestination && !release && selectedId == null) {
            setLocalError(ORG_REMOVE_DESTINATION);
            return;
        }
        onSubmit({ release: needsDestination && release, trainerId: release ? null : selectedId });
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
                    <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
                        {ORG_INVITE_CANCEL}
                    </Button>
                    <Button type="submit" form="org-remove-member-form" isLoading={sending} disabled={loading}>
                        {ORG_REMOVE}
                    </Button>
                </div>
            }
        >
            <form id="org-remove-member-form" className="flex flex-col gap-4" onSubmit={submit}>
                {error != null ? <Alert variant="error" title={error} /> : null}
                {localError != null ? <Alert variant="error" title={localError} /> : null}
                {loading ? null : needsDestination ? (
                    <p className="text-sm text-foreground">{orgRemovalClientLabel(clientCount)}</p>
                ) : (
                    <p className="text-sm text-muted-foreground">{ORG_REMOVE_NONE}</p>
                )}
                {gymNames.length > 0 ? (
                    <Alert variant="warning" title={ORG_REMOVE_GYMS} description={gymNames.join(", ")} />
                ) : null}
                {needsDestination ? (
                    <>
                        <Checkbox
                            label={ORG_REMOVE_RELEASE}
                            checked={release}
                            disabled={busy}
                            onChange={(event) => {
                                setRelease(event.target.checked);
                                setLocalError(null);
                            }}
                        />
                        {release ? null : (
                            <div className="flex flex-col gap-2">
                                <p className="text-sm font-medium text-foreground">{ORG_RESPONSIBLE_CHOSEN}</p>
                                <p className="text-sm text-muted-foreground">
                                    {selected?.label ?? ORG_REMOVE_DESTINATION}
                                </p>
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
                                    disabled={busy}
                                />
                            </div>
                        )}
                    </>
                ) : null}
            </form>
        </NexiaPremiumModal>
    );
};
