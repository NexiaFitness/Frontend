/**
 * TrainerClientsRoute.tsx — /dashboard/clients según el contexto activo.
 * Contexto: el dueño o gerente sin clientes propios no tiene roster de entrenador.
 * Esa ruta abre la lista de la empresa, o la del único centro si solo ve uno.
 * Notas de mantenimiento: la decisión está en resolveTrainerClientsListRedirect.
 * @author Frontend Team
 * @since 2026-12-25
 */

import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@nexia/shared/store";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import { ResourceQueryState } from "@/components/ui/feedback";
import { ClientList } from "@/pages/clients/ClientList";
import { useOrgCompany } from "@/hooks/organization/useOrgCompany";
import { resolveTrainerClientsListRedirect } from "@/components/organization/trainerClientsListRedirect";
import { ORG_PORTAL_PAGE } from "@/components/organization/organizationPortalPresentation";

export const TrainerClientsRoute: React.FC = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const { activeOrgId, orgRole, orgsQuery, gymsQuery } = useOrgCompany();
    const decision = resolveTrainerClientsListRedirect({
        userRole: user?.role,
        orgRole,
        activeOrgId,
        organizations: orgsQuery.data,
        gyms: gymsQuery.data,
    });

    if (orgsQuery.isError || gymsQuery.isError) {
        return (
            <div className={ORG_PORTAL_PAGE}>
                <ResourceQueryState
                    error={orgsQuery.error ?? gymsQuery.error}
                    resource="generic"
                    onRetry={() => {
                        void orgsQuery.refetch();
                        void gymsQuery.refetch();
                    }}
                />
            </div>
        );
    }
    if (decision.kind === "loading") {
        return (
            <div className={ORG_PORTAL_PAGE}>
                <NexiaSkeletonCard />
            </div>
        );
    }
    if (decision.kind === "redirect") {
        return <Navigate to={decision.to} replace />;
    }
    return <ClientList />;
};
