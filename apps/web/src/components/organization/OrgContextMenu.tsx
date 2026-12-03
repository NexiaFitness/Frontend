/**
 * OrgContextMenu.tsx — Lista de contextos y puerta de «Crear empresa».
 * Contexto: F1-P5b. Va en la cabecera del menú. Se ve con un solo contexto.
 * Notas de mantenimiento: el componente pinta. La sesión la cambia el hook.
 * @author Frontend Team
 * @since 2026-12-03
 */

import React, { useEffect, useId, useRef, useState } from "react";
import { Building2, ChevronsUpDown } from "lucide-react";
import type { OrganizationWithRoleOut } from "@nexia/shared";
import { cn } from "@/lib/utils";
import { Alert } from "@/components/ui/feedback";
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
    const [open, setOpen] = useState(false);
    const [createOpen, setCreateOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const menuId = useId();
    const busy = switching || creating;
    const active = organizations.find((organization) => organization.id === activeOrgId);
    const label = active != null ? contextOptionLabel(active) : ORG_CONTEXT_PLACEHOLDER;
    const choices = orderContextOrganizations(organizations);
    const showLabel = !compact || open;

    const setMenu = (next: boolean) => {
        setOpen(next);
        onPinnedChange?.(next);
    };

    useEffect(() => {
        if (!open) return undefined;
        const close = () => {
            setOpen(false);
            onPinnedChange?.(false);
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") close();
        };
        const onPointer = (event: MouseEvent) => {
            if (rootRef.current != null && !rootRef.current.contains(event.target as Node)) {
                close();
            }
        };
        document.addEventListener("keydown", onKey);
        document.addEventListener("mousedown", onPointer);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("mousedown", onPointer);
        };
    }, [open, onPinnedChange]);

    const pick = async (org: OrganizationWithRoleOut) => {
        const moved = await onEnter(org);
        if (!moved) return;
        setMenu(false);
        onSettled?.();
    };

    const openCreate = () => {
        onPrepareCreate();
        setCreateOpen(true);
        setMenu(false);
    };

    const submitCreate = async (name: string) => {
        const created = await onCreate(name);
        if (!created) return;
        setCreateOpen(false);
        onSettled?.();
    };

    return (
        <div ref={rootRef} className="min-w-0">
            <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={menuId}
                aria-label={label}
                disabled={busy}
                onClick={() => setMenu(!open)}
                className={cn(
                    "flex items-center rounded-md text-sm text-foreground transition-colors duration-150 hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    showLabel ? "w-full gap-2 px-3 py-2.5 text-left" : "mx-auto h-10 w-10 justify-center",
                )}
            >
                {showLabel ? (
                    <span className="min-w-0 flex-1 truncate">{label}</span>
                ) : (
                    <Building2 className="h-5 w-5 shrink-0" aria-hidden />
                )}
                {showLabel ? <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden /> : null}
            </button>
            {open ? (
                <div id={menuId} role="menu" aria-label={ORG_CONTEXT_PLACEHOLDER} className="mt-1 flex flex-col gap-1">
                    {listError != null ? <Alert variant="error" title={listError} /> : null}
                    {switchError != null ? <Alert variant="error" title={switchError} /> : null}
                    {choices.map((organization) => {
                        const current = organization.id === activeOrgId;
                        return (
                            <button
                                key={organization.id}
                                type="button"
                                role="menuitem"
                                aria-current={current ? "true" : undefined}
                                disabled={busy}
                                onClick={() => void pick(organization)}
                                className={cn(
                                    "w-full truncate rounded-md px-3 py-2 text-left text-sm transition-colors duration-150",
                                    current
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-accent hover:text-foreground",
                                )}
                            >
                                {contextOptionLabel(organization)}
                            </button>
                        );
                    })}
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
                </div>
            ) : null}
            <OrgCreateCompanyModal
                open={createOpen}
                sending={creating}
                error={createError}
                onClose={() => setCreateOpen(false)}
                onSubmit={(name) => void submitCreate(name)}
            />
        </div>
    );
};
