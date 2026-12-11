/**
 * OrgCentersPage.tsx — Comparativa de centros (modo empresa).
 */

import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { OrgRole } from "@nexia/shared";
import { selectOrgRole } from "@nexia/shared";
import { OrgCentersView } from "@/components/organization/OrgCentersView";
import { useOrgCenters } from "@/hooks/organization/useOrgCenters";
import { useOrgPortalNavModel } from "@/hooks/organization/useOrgPortalNavModel";
import { orgCenterHomePath } from "@/components/organization/orgPortalPaths";

export default function OrgCentersPage() {
    const nav = useOrgPortalNavModel();
    const centers = useOrgCenters();
    const orgRole = useSelector(selectOrgRole) as OrgRole | null;

    if (nav.isCenterOnlyAccount) {
        const gymId = nav.gyms[0]?.id;
        if (gymId != null) return <Navigate to={orgCenterHomePath(gymId)} replace />;
    }

    if (!nav.canAccessCompanyShell) {
        return <Navigate to="/dashboard/org" replace />;
    }

    return (
        <OrgCentersView
            rows={centers.centers?.rows ?? []}
            totals={centers.centers?.totals ?? null}
            status={centers.status}
            error={centers.error}
            onRetry={centers.retry}
            showSettingsLink={orgRole === "org_owner"}
        />
    );
}