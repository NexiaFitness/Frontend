/**
 * OrgCenterSelector.tsx — Selector de centro en la barra lateral (≥2 visibles).
 */

import React from "react";
import { Building2 } from "lucide-react";
import { ContextScopeMenu } from "@/components/ui/layout/ContextScopeMenu";
import { useOrgCompany } from "@/hooks/organization/useOrgCompany";
import { useOrgCenterSwitch } from "@/hooks/organization/useOrgCenterSwitch";
import {
    ORG_CENTER_SELECTOR_ALL,
    ORG_CENTER_SELECTOR_LABEL,
    ORG_CENTER_SELECTOR_PLACEHOLDER,
} from "./organizationPortalPresentation";

export interface OrgCenterSelectorProps {
    compact: boolean;
    onPinnedChange?: (pinned: boolean) => void;
}

export const OrgCenterSelector: React.FC<OrgCenterSelectorProps> = ({ compact, onPinnedChange }) => {
    const { org, gymsQuery } = useOrgCompany();
    const { activeGymId, enterCenter, enterCompany } = useOrgCenterSwitch();
    const gyms = gymsQuery.data ?? [];

    if (org == null || org.is_personal || gyms.length < 2) return null;

    const active = gyms.find((gym) => gym.id === activeGymId);
    const label =
        active != null ? active.name : activeGymId == null ? ORG_CENTER_SELECTOR_ALL : ORG_CENTER_SELECTOR_PLACEHOLDER;

    return (
        <ContextScopeMenu
            compact={compact}
            icon={Building2}
            label={label}
            menuAriaLabel={ORG_CENTER_SELECTOR_LABEL}
            onPinnedChange={onPinnedChange}
            items={[
                {
                    id: "company",
                    label: ORG_CENTER_SELECTOR_ALL,
                    current: activeGymId == null,
                    onSelect: enterCompany,
                },
                ...gyms.map((gym) => ({
                    id: String(gym.id),
                    label: gym.name,
                    current: gym.id === activeGymId,
                    onSelect: () => enterCenter(gym.id),
                })),
            ]}
        />
    );
};