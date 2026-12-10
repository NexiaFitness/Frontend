/**
 * OrgCenterScopeBanner.tsx — Franja de alcance por centro (solo «Ver toda la empresa»).
 */

import React from "react";
import { formatCenterScopeFraction, useGetOrgSupervisionHomeQuery } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { useOrgCenterRoute } from "@/hooks/organization/useOrgCenterRoute";
import { useOrgCenterSwitch } from "@/hooks/organization/useOrgCenterSwitch";
import { useOrgCompany } from "@/hooks/organization/useOrgCompany";
import { orgSupervisionQuery } from "@/hooks/organization/orgSupervisionScope";
import {
    ORG_CENTER_SCOPE_BANNER_CLASS,
    ORG_CENTER_SCOPE_SEE_ALL,
    orgCenterScopeBannerText,
} from "./organizationPortalPresentation";

export const OrgCenterScopeBanner: React.FC = () => {
    const { gymId, gymName, isCenterScope } = useOrgCenterRoute();
    const { activeOrgId, org } = useOrgCompany();
    const { enterCompany } = useOrgCenterSwitch();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const homeQuery = useGetOrgSupervisionHomeQuery(
        orgSupervisionQuery(activeOrgId ?? 0, gymId),
        { skip: !companyReady || !isCenterScope || gymId == null },
    );

    if (!isCenterScope || gymId == null || gymName.length === 0) return null;
    if (homeQuery.isLoading || homeQuery.data == null) return null;

    const scopeTotal = homeQuery.data.scope_active_clients ?? homeQuery.data.active_clients;
    const fraction = formatCenterScopeFraction(homeQuery.data.active_clients, scopeTotal);
    const audience = org?.access_all_gyms === true ? "company" : "visible_centers";

    return (
        <div className={ORG_CENTER_SCOPE_BANNER_CLASS}>
            <p className="text-sm text-foreground">
                {orgCenterScopeBannerText(gymName, fraction, audience)}
            </p>
            <Button type="button" variant="ghost-primary" onClick={enterCompany}>
                {ORG_CENTER_SCOPE_SEE_ALL}
            </Button>
        </div>
    );
};