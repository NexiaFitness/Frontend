/**
 * useOrgGymArchive.ts — Confirma y archiva un centro sin clientes (C4).
 */

import { useState } from "react";
import { useArchiveOrgGymMutation, type OrgGymSummary } from "@nexia/shared";
import { ORG_GYM_ARCHIVE_FAILED } from "@/components/organization/organizationPortalPresentation";
import { readOrgApiError } from "./useOrgGymForm";
import { useOrgCompany } from "./useOrgCompany";

export function useOrgGymArchive() {
    const { activeOrgId } = useOrgCompany();
    const [target, setTarget] = useState<OrgGymSummary | null>(null);
    const [archive, archiveState] = useArchiveOrgGymMutation();

    const close = () => {
        setTarget(null);
        archiveState.reset();
    };

    const confirm = async () => {
        if (activeOrgId == null || target == null || archiveState.isLoading) return;
        try {
            await archive({ orgId: activeOrgId, gymId: target.id }).unwrap();
            close();
        } catch {
            // Error shown in modal.
        }
    };

    return {
        target,
        open: target != null,
        sending: archiveState.isLoading,
        error: archiveState.isError
            ? readOrgApiError(archiveState.error, ORG_GYM_ARCHIVE_FAILED)
            : null,
        openArchive: (gym: OrgGymSummary) => {
            archiveState.reset();
            setTarget(gym);
        },
        close,
        confirm,
    };
}

export function canArchiveOrgGym(gym: OrgGymSummary, activeGymCount: number): boolean {
    return activeGymCount > 1 && gym.client_count === 0;
}