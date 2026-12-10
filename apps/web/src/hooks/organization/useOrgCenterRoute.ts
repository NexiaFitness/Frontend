/**
 * useOrgCenterRoute.ts — Centro activo según la ruta (no query sede).
 */

import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { parseOrgCenterGymId } from "@/components/organization/orgPortalPaths";
import { useOrgCompany } from "./useOrgCompany";

export function useOrgCenterRoute() {
    const location = useLocation();
    const { gymsQuery } = useOrgCompany();
    const gymId = useMemo(
        () => parseOrgCenterGymId(location.pathname),
        [location.pathname],
    );
    const gym = gymsQuery.data?.find((item) => item.id === gymId) ?? null;

    return {
        gymId,
        gymName: gym?.name ?? "",
        isCenterScope: gymId != null,
    };
}