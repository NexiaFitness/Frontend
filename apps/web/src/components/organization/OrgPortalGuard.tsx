/**
 * OrgPortalGuard.tsx — Cierra las rutas /dashboard/org al dueño y al gerente.
 * Contexto: F1-P5b. Vive dentro del shell del dashboard. Ajustes, solo el dueño.
 * Notas de mantenimiento: la decisión está en orgPortalAccess. Mientras la
 * lista de orgs no llega, se muestra el esqueleto y no el menú del entrenador.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React, { Suspense } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectActiveOrgId, selectOrgRole, useGetMyOrganizationsQuery } from "@nexia/shared";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import { ResourceQueryState } from "@/components/ui/feedback";
import { ORG_PORTAL_PAGE } from "./organizationPortalPresentation";
import { resolveOrgPortalAccess } from "./orgPortalAccess";
import { OrgPortalCenterOnlyRedirect } from "./OrgPortalCenterOnlyRedirect";

export const OrgPortalGuard: React.FC = () => {
    const location = useLocation();
    const activeOrgId = useSelector(selectActiveOrgId);
    const orgRole = useSelector(selectOrgRole);
    const canManage = orgRole === "org_owner" || orgRole === "org_manager";
    const query = useGetMyOrganizationsQuery(undefined, {
        skip: !canManage || activeOrgId == null,
    });
    const settings =
        location.pathname === "/dashboard/org/settings" ||
        location.pathname.startsWith("/dashboard/org/settings/");
    const decision = resolveOrgPortalAccess({
        activeOrgId,
        orgRole,
        settings,
        organizations: query.data,
        organizationsError: query.isError,
    });

    if (decision.kind === "redirect") {
        return <Navigate to={decision.to} replace />;
    }
    if (decision.kind === "loading") {
        return (
            <div className={ORG_PORTAL_PAGE}>
                <NexiaSkeletonCard />
            </div>
        );
    }
    if (decision.kind === "error") {
        return (
            <div className={ORG_PORTAL_PAGE}>
                <ResourceQueryState error={query.error} resource="generic" onRetry={() => query.refetch()} />
            </div>
        );
    }
    return (
        <OrgPortalCenterOnlyRedirect>
            <Suspense
                fallback={
                    <div className={ORG_PORTAL_PAGE}>
                        <NexiaSkeletonCard />
                    </div>
                }
            >
                <Outlet />
            </Suspense>
        </OrgPortalCenterOnlyRedirect>
    );
};
