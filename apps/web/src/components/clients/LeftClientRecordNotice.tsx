/**
 * LeftClientRecordNotice.tsx — La ficha de quien está de baja, en solo lectura.
 */

import React, { useState } from "react";
import { useSelector } from "react-redux";
import { getMutationErrorMessage, selectActiveOrgId } from "@nexia/shared";
import { useReactivateClientMutation } from "@nexia/shared/api/relationshipApi";
import type { RootState } from "@nexia/shared/store";
import { Button } from "@/components/ui/buttons";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import { useClientServiceStatus } from "@/hooks/clients/useClientServiceStatus";
import { LEFT_RECORD_TITLE, REACTIVATE_BODY, REACTIVATE_TITLE } from "./clientLeavePresentation";

export const LeftClientRecordNotice: React.FC<{ clientId: number; name: string }> = ({
    clientId,
    name,
}) => {
    const orgId = useSelector((state: RootState) => selectActiveOrgId(state));
    const status = useClientServiceStatus(clientId);
    const [open, setOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [reactivate, mutation] = useReactivateClientMutation();

    if (status !== "left" || orgId == null) return null;

    async function confirm() {
        if (orgId == null) return;
        setError(null);
        try {
            await reactivate({
                orgId,
                clientId,
                requestId: crypto.randomUUID(),
            }).unwrap();
            setOpen(false);
        } catch (caught) {
            setError(getMutationErrorMessage(caught));
        }
    }

    return (
        <>
            <Alert
                variant="info"
                title={LEFT_RECORD_TITLE}
                description={REACTIVATE_BODY}
                action={
                    <Button type="button" variant="ghost-primary" onClick={() => setOpen(true)}>
                        {REACTIVATE_TITLE}
                    </Button>
                }
            />
            <NexiaPremiumConfirmModal
                isOpen={open}
                onClose={() => setOpen(false)}
                onConfirm={() => void confirm()}
                title={REACTIVATE_TITLE}
                description={`${name}. ${REACTIVATE_BODY}`}
                confirmLabel={REACTIVATE_TITLE}
                isLoading={mutation.isLoading}
                bodyContent={
                    error ? (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    ) : null
                }
            />
        </>
    );
};
