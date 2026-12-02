/**
 * TrainerOrCompanyHome.tsx — Índice /dashboard del entrenador o de la empresa.
 * Contexto: F1-P5b. El registro y el login dejan al usuario en /dashboard.
 * Si la org activa es una empresa y el puesto es de dirección, esa casa es el
 * portal. Si no, sigue el panel del entrenador.
 * Notas de mantenimiento: mientras no se sabe si la org es personal, no se
 * pinta el panel del entrenador: ese panel pide un perfil que el director
 * sin clientes no tiene.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectActiveOrgId, selectOrgRole, useGetMyOrganizationsQuery } from "@nexia/shared";
import type { RootState } from "@nexia/shared/store";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import { ResourceQueryState } from "@/components/ui/feedback";
import { companyPortalIsHome } from "./orgPortalAccess";
import { ORG_PORTAL_PAGE } from "./organizationPortalPresentation";

const TrainerDashboard = lazyWithRetry(() =>
    import("@/pages/dashboard/trainer/TrainerDashboard").then((module) => ({
        default: module.TrainerDashboard,
    })),
);

export const TrainerOrCompanyHome: React.FC = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const activeOrgId = useSelector(selectActiveOrgId);
    const orgRole = useSelector(selectOrgRole);
    const mayDirect =
        user?.role === "trainer" &&
        (orgRole === "org_owner" || orgRole === "org_manager") &&
        activeOrgId != null;
    const query = useGetMyOrganizationsQuery(undefined, { skip: !mayDirect });

    if (mayDirect) {
        if (query.isError) {
            return (
                <div className={ORG_PORTAL_PAGE}>
                    <ResourceQueryState error={query.error} resource="generic" onRetry={() => query.refetch()} />
                </div>
            );
        }
        if (query.data == null) {
            return (
                <div className={ORG_PORTAL_PAGE}>
                    <NexiaSkeletonCard />
                </div>
            );
        }
        if (
            companyPortalIsHome({
                userRole: user?.role,
                orgRole,
                activeOrgId,
                organizations: query.data,
            })
        ) {
            return <Navigate to="/dashboard/org" replace />;
        }
    }

    return <TrainerDashboard />;
};
