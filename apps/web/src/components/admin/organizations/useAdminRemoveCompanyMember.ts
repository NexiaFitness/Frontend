/**
 * useAdminRemoveCompanyMember.ts — Baja de un puesto de empresa (B-38).
 */

import { useCallback, useMemo, useState } from "react";
import { useRemoveOrganizationMemberMutation } from "@nexia/shared/api/adminOrganizationsApi";
import { validateAdminReason } from "@nexia/shared/utils/adminUsers/adminUserPermissions";
import { parseAdminUsersApiError } from "@nexia/shared/utils/adminUsers/parseAdminUsersApiError";

export interface RemoveMemberTarget {
    userId: number;
    label: string;
}

export function useAdminRemoveCompanyMember(orgId: number) {
    const [target, setTarget] = useState<RemoveMemberTarget | null>(null);
    const [reason, setReason] = useState("");
    const [formError, setFormError] = useState<string | undefined>();
    const [removeMember, state] = useRemoveOrganizationMemberMutation();

    const reasonError = useMemo(
        () => (target == null ? undefined : validateAdminReason(reason)),
        [reason, target]
    );
    const canSubmit = target != null && reasonError == null && !state.isLoading;

    const open = useCallback((next: RemoveMemberTarget) => {
        setReason("");
        setFormError(undefined);
        setTarget(next);
    }, []);

    const close = useCallback(() => {
        if (state.isLoading) return;
        setTarget(null);
        setReason("");
        setFormError(undefined);
    }, [state.isLoading]);

    const submit = useCallback(async () => {
        if (!target || reasonError != null) return;
        setFormError(undefined);
        try {
            await removeMember({
                orgId,
                userId: target.userId,
                reason: reason.trim(),
            }).unwrap();
            setTarget(null);
            setReason("");
        } catch (error) {
            const parsed = parseAdminUsersApiError(error);
            setFormError(
                parsed.form === "ADMIN_REASON_REQUIRED"
                    ? "El motivo debe tener al menos 5 caracteres."
                    : (parsed.form ?? "No se pudo quitar el puesto.")
            );
        }
    }, [orgId, reason, reasonError, removeMember, target]);

    return {
        target,
        reason,
        setReason,
        reasonError: target == null ? undefined : reasonError,
        formError,
        canSubmit,
        isLoading: state.isLoading,
        open,
        close,
        submit,
    };
}
