/**
 * OrgCenterIdentity.tsx — Cabecera no interactiva del centro en sidebar (N2B).
 *
 * Contexto: modo centro en OrgPortalNavView. Etiqueta «Centro» + nombre (2 líneas).
 * Notas de mantenimiento: iniciales en barra 4rem.
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import React from "react";
import { cn } from "@/lib/utils";
import {
    ORG_SIDEBAR_CENTER_IDENTITY_INITIALS,
    ORG_SIDEBAR_CENTER_IDENTITY_LABEL,
    ORG_SIDEBAR_CENTER_IDENTITY_NAME,
    ORG_SIDEBAR_SECTION_CENTRO,
    ORG_SIDEBAR_IDENTITY,
} from "./organizationPortalSidebarPresentation";

function centerInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export interface OrgCenterIdentityProps {
    centerName: string;
    collapsed: boolean;
    className?: string;
}

export const OrgCenterIdentity: React.FC<OrgCenterIdentityProps> = ({
    centerName,
    collapsed,
    className,
}) => (
    <div className={cn(ORG_SIDEBAR_IDENTITY, collapsed && "justify-center px-2", className)}>
        <span className={ORG_SIDEBAR_CENTER_IDENTITY_INITIALS} aria-hidden title={centerName}>
            {centerInitials(centerName)}
        </span>
        {!collapsed ? (
            <div className="min-w-0 flex-1">
                <p className={ORG_SIDEBAR_CENTER_IDENTITY_LABEL}>{ORG_SIDEBAR_SECTION_CENTRO}</p>
                <p className={ORG_SIDEBAR_CENTER_IDENTITY_NAME} title={centerName}>
                    {centerName}
                </p>
            </div>
        ) : null}
    </div>
);