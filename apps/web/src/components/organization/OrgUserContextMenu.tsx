/**
 * OrgUserContextMenu.tsx — Panel de cambio de contexto y alta de empresa (navbar).
 *
 * Contexto: sustituye OrgContextMenu en navbar (N1). Reutiliza useOrgContextSwitch
 * y OrgCreateCompanyModal. Sin ContextScopeMenu.
 * Notas de mantenimiento: cerrar panel y devolver foco vía onClose desde el trigger.
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Alert } from "@/components/ui/feedback";
import {
    NAVBAR_USER_MENU_ITEM,
    NAVBAR_USER_MENU_ITEM_CURRENT,
    NAVBAR_USER_MENU_PANEL,
    NAVBAR_USER_MENU_SEPARATOR,
} from "@/components/ui/layout/navbar/navbarUserMenuPresentation";
import { orderContextOrganizations } from "./orgPortalAccess";
import { contextOptionLabel } from "./orgContextLabel";
import { OrgCreateCompanyModal } from "./OrgCreateCompanyModal";
import {
    ORG_CONTEXT_CREATE_ANOTHER,
    ORG_CONTEXT_PLACEHOLDER,
} from "./organizationPortalPresentation";
import { useOrgContextSwitch } from "@/hooks/organization/useOrgContextSwitch";
import { cn } from "@/lib/utils";

export interface OrgUserContextMenuProps {
    open: boolean;
    onClose: () => void;
    anchorRef: React.RefObject<HTMLElement | null>;
    onSettled?: () => void;
}

export const OrgUserContextMenu: React.FC<OrgUserContextMenuProps> = ({
    open,
    onClose,
    anchorRef,
    onSettled,
}) => {
    const panelRef = useRef<HTMLDivElement>(null);
    const [coords, setCoords] = useState({ top: 0, left: 0 });
    const [createOpen, setCreateOpen] = useState(false);
    const context = useOrgContextSwitch();
    const busy = context.switching || context.creating;

    useEffect(() => {
        if (!open || anchorRef.current == null) return;
        const r = anchorRef.current.getBoundingClientRect();
        const width = Math.min(window.innerWidth - 16, 288);
        let left = r.right - width;
        left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
        setCoords({ top: r.bottom + 4, left });
    }, [open, anchorRef]);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
                anchorRef.current?.focus();
            }
        };
        const onPointer = (event: MouseEvent) => {
            const t = event.target as Node;
            if (panelRef.current?.contains(t)) return;
            if (anchorRef.current?.contains(t)) return;
            onClose();
            anchorRef.current?.focus();
        };
        document.addEventListener("keydown", onKey);
        document.addEventListener("mousedown", onPointer);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("mousedown", onPointer);
        };
    }, [open, onClose, anchorRef]);

    if (!context.enabled) return null;

    const choices = orderContextOrganizations(context.organizations);

    const pick = async (orgId: number) => {
        const org = context.organizations.find((item) => item.id === orgId);
        if (org == null) return;
        const moved = await context.enter(org);
        if (!moved) return;
        onClose();
        onSettled?.();
        anchorRef.current?.focus();
    };

    const openCreate = () => {
        context.clearCreateError();
        setCreateOpen(true);
    };

    const submitCreate = async (name: string) => {
        const created = await context.create(name);
        if (!created) return;
        setCreateOpen(false);
        onClose();
        onSettled?.();
    };

    const panel = open ? (
        <div
            ref={panelRef}
            role="menu"
            aria-label={ORG_CONTEXT_PLACEHOLDER}
            className={NAVBAR_USER_MENU_PANEL}
            style={{ top: coords.top, left: coords.left }}
        >
            {context.listError != null ? (
                <Alert variant="error" title={context.listError} className="m-2" />
            ) : null}
            {context.switchError != null ? (
                <Alert variant="error" title={context.switchError} className="m-2" />
            ) : null}
            {choices.map((organization) => (
                <button
                    key={organization.id}
                    type="button"
                    role="menuitem"
                    disabled={busy}
                    className={cn(
                        organization.id === context.activeOrgId
                            ? NAVBAR_USER_MENU_ITEM_CURRENT
                            : NAVBAR_USER_MENU_ITEM,
                    )}
                    onClick={() => void pick(organization.id)}
                >
                    {contextOptionLabel(organization)}
                </button>
            ))}
            <div role="separator" className={NAVBAR_USER_MENU_SEPARATOR} />
            <button
                type="button"
                role="menuitem"
                disabled={busy}
                className={NAVBAR_USER_MENU_ITEM}
                onClick={openCreate}
            >
                {ORG_CONTEXT_CREATE_ANOTHER}
            </button>
        </div>
    ) : null;

    return (
        <>
            {panel != null ? createPortal(panel, document.body) : null}
            <OrgCreateCompanyModal
                open={createOpen}
                sending={context.creating}
                error={context.createError}
                onClose={() => setCreateOpen(false)}
                onSubmit={(name) => void submitCreate(name)}
            />
        </>
    );
};