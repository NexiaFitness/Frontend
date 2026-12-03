/**
 * useOrgCoaching.ts — Activa el entrenamiento en la empresa activa, o lo deja pasar.
 * Contexto: F1-P5b. La casa sigue siendo Inicio. No abre el panel de entrenador.
 * Notas de mantenimiento: el puesto no cambia. «Mi trabajo» sale por has_own_clients.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { useState } from "react";
import { useSelector } from "react-redux";
import {
    selectActiveOrgId,
    selectOrgRole,
    useDismissOrgCoachingOfferMutation,
    useGetMyOrganizationsQuery,
    useStartOrgCoachingMutation,
} from "@nexia/shared";
import type { RootState } from "@nexia/shared/store";
import { ORG_COACHING_FAILED } from "@/components/organization/organizationPortalPresentation";

function readApiDetail(error: unknown, fallback: string): string {
    if (typeof error === "object" && error !== null && "data" in error) {
        const data = (error as { data?: unknown }).data;
        if (typeof data === "string" && data.length > 0) return data;
        if (typeof data === "object" && data !== null && "detail" in data) {
            const detail = (data as { detail?: unknown }).detail;
            if (typeof detail === "string" && detail.length > 0) return detail;
        }
    }
    return fallback;
}

export function useOrgCoaching() {
    const activeOrgId = useSelector((state: RootState) => selectActiveOrgId(state));
    const orgRole = useSelector((state: RootState) => selectOrgRole(state));
    const query = useGetMyOrganizationsQuery(undefined, { skip: activeOrgId == null });
    const membership = query.data?.find((organization) => organization.id === activeOrgId);
    const [startCoaching, startState] = useStartOrgCoachingMutation();
    const [dismissOffer, dismissState] = useDismissOrgCoachingOfferMutation();
    const [error, setError] = useState<string | null>(null);

    const run = async (action: "start" | "dismiss") => {
        if (activeOrgId == null) return;
        setError(null);
        try {
            if (action === "start") await startCoaching(activeOrgId).unwrap();
            else await dismissOffer(activeOrgId).unwrap();
        } catch (caught) {
            setError(readApiDetail(caught, ORG_COACHING_FAILED));
        }
    };

    return {
        ready: membership != null,
        orgRole,
        coachesClients: membership?.coaches_clients === true,
        offerDismissed: membership?.coaching_offer_dismissed === true,
        busy: startState.isLoading || dismissState.isLoading,
        error,
        start: () => void run("start"),
        dismiss: () => void run("dismiss"),
    };
}
