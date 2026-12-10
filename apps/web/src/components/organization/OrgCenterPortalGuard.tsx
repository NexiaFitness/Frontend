/**
 * OrgCenterPortalGuard.tsx — Rutas /dashboard/org/centros/:gymId visibles para el caller.
 */

import React, { Suspense } from "react";
import { Navigate, Outlet, useLocation, useParams } from "react-router-dom";
import { resolveVisibleGym } from "@nexia/shared";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import { ResourceQueryState } from "@/components/ui/feedback";
import { ORG_PORTAL_PAGE } from "./organizationPortalPresentation";
import { orgCompanyHomePath, parseOrgCenterGymId } from "./orgPortalPaths";
import { useOrgCompany } from "@/hooks/organization/useOrgCompany";

export const OrgCenterPortalGuard: React.FC = () => {
    const { gymId: gymIdRaw } = useParams();
    const location = useLocation();
  const parsed = parseOrgCenterGymId(location.pathname);
    const gymId = Number(gymIdRaw ?? parsed);
    const { gymsQuery } = useOrgCompany();

    if (gymsQuery.isLoading || gymsQuery.data == null) {
        return (
            <div className={ORG_PORTAL_PAGE}>
                <NexiaSkeletonCard />
            </div>
        );
    }
    if (gymsQuery.isError) {
        return (
            <div className={ORG_PORTAL_PAGE}>
                <ResourceQueryState error={gymsQuery.error} resource="generic" onRetry={() => gymsQuery.refetch()} />
            </div>
        );
    }

    const decision = resolveVisibleGym(gymsQuery.data, gymId);
    if (decision.kind !== "ok") {
        return (
            <Navigate
                to={orgCompanyHomePath()}
                replace
                state={{ centerAccessDenied: true }}
            />
        );
    }

    return (
        <Suspense
            fallback={
                <div className={ORG_PORTAL_PAGE}>
                    <NexiaSkeletonCard />
                </div>
            }
        >
            <Outlet />
        </Suspense>
    );
};