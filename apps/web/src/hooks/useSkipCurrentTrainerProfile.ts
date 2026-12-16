/**
 * useSkipCurrentTrainerProfile.ts — No pedir /trainers/profile sin fila Trainer.
 * Contexto: dueños de empresa con coaches_clients=false (portal org).
 */

import { useSelector } from "react-redux";
import { selectActiveOrgId, selectOrgRole } from "@nexia/shared";
import type { RootState } from "@nexia/shared/store";
import { useOrgCoaching } from "@/hooks/organization/useOrgCoaching";

export function useSkipCurrentTrainerProfile(): boolean {
    const activeOrgId = useSelector((state: RootState) => selectActiveOrgId(state));
    const orgRole = useSelector((state: RootState) => selectOrgRole(state));
    const { coachesClients, ready } = useOrgCoaching();
    const inCompanyPortal =
        activeOrgId != null && (orgRole === "org_owner" || orgRole === "org_manager");
    if (!inCompanyPortal) {
        return false;
    }
    if (!ready) {
        return true;
    }
    return !coachesClients;
}