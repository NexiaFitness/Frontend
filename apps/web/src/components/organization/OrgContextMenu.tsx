/**
 * OrgContextMenu.tsx — Lista de contextos y puerta de «Crear empresa».
 */

import React, { useState } from "react";
import { Building2 } from "lucide-react";
import type { OrganizationWithRoleOut } from "@nexia/shared";
import { ContextScopeMenu } from "@/components/ui/layout/ContextScopeMenu";
import { orderContextOrganizations } from "./orgPortalAccess";
import { contextOptionLabel } from "./orgContextLabel";
import { OrgCreateCompanyModal } from "./OrgCreateCompanyModal";
import {
    ORG_CONTEXT_CREATE,
    ORG_CONTEXT_PLACEHOLDER,
} from "./organizationPortalPresentation";

export interface OrgContextMenuProps {
    compact: boolean;
    organizations: readonly OrganizationWithRoleOut[];
    activeOrgId: number | null;
    switching: boolean;
    creating: boolean;
    switchError: string | null;
    createError: string | null;
    listError: string | null;
    onEnter: (org: OrganizationWithRoleOut) => Promise<boolean>;
    onCreate: (name: string) => Promise<boolean>;
    onPrepareCreate: () => void;
    onPinnedChange?: (pinned: boolean) => void;
    onSettled?: () => void;
}

export const OrgContextMenu: React.FC<OrgContextMenuProps> = ({
    compact,
    organizations,
    activeOrgId,
    switching,
    creating,
    switchError,
    createError,
    listError,
    onEnter,
    onCreate,
    onPrepareCreate,
    onPinnedChange,
    onSettled,
}) => {
    const [createOpen, setCreateOpen] = useState(false);
    const busy = switching || creating;
    const active = organizations.find((organization) => organization.id === activeOrgId);
    const label = active != null ? contextOptionLabel(active) : ORG_CONTEXT_PLACEHOLDER;
    const choices = orderContextOrganizations(organizations);

    const pick = async (org: OrganizationWithRoleOut) => {
        const moved = await onEnter(org);
        if (!moved) return;
        onSettled?.();
    };

    const openCreate = () => {
        onPrepareCreate();
        setCreateOpen(true);
    };

    const submitCreate = async (name: string) => {
        const created = await onCreate(name);
        if (!created) return;
        setCreateOpen(false);
        onSettled?.();
    };

    return (
        <>
            <ContextScopeMenu
                compact={compact}
                icon={Building2}
                label={label}
                menuAriaLabel={ORG_CONTEXT_PLACEHOLDER}
                disabled={busy}
                error={listError ?? switchError}
                onPinnedChange={onPinnedChange}
                items={choices.map((organization) => ({
                    id: String(organization.id),
                    label: contextOptionLabel(organization),
                    current: organization.id === activeOrgId,
                    onSelect: () => void pick(organization),
                }))}
                footer={
                    <>
                        <div role="separator" className="my-1 border-t border-border" />
                        <button
                            type="button"
                            role="menuitem"
                            disabled={busy}
                            onClick={openCreate}
                            className="w-full rounded-md px-3 py-2 text-left text-sm text-foreground hover:bg-accent"
                        >
                            {ORG_CONTEXT_CREATE}
                        </button>
                    </>
                }
            />
            <OrgCreateCompanyModal
                open={createOpen}
                sending={creating}
                error={createError}
                onClose={() => setCreateOpen(false)}
                onSubmit={(name) => void submitCreate(name)}
            />
        </>
    );
};