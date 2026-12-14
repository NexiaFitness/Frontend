/**
 * useClientServiceStatus.ts — Si el cliente de la ficha sigue de baja.
 */

import { useSelector } from "react-redux";
import { selectActiveOrgId } from "@nexia/shared";
import { useGetClientServiceQuery } from "@nexia/shared/api/relationshipApi";
import type { RootState } from "@nexia/shared/store";
import type { ServiceStatus } from "@nexia/shared/types/clientRelationship";

export function useClientServiceStatus(clientId: number): ServiceStatus | undefined {
    const orgId = useSelector((state: RootState) => selectActiveOrgId(state));
    const query = useGetClientServiceQuery(
        { orgId: orgId ?? 0, clientId },
        { skip: orgId == null || clientId <= 0 },
    );
    return query.data?.service_status;
}
