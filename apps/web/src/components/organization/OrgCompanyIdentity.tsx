/**
 * OrgCompanyIdentity.tsx — Cabecera no interactiva de la empresa en el sidebar.
 *
 * Contexto: N2. Muestra iniciales y nombre de la org activa (no personal).
 * Notas de mantenimiento: plegado = solo iniciales.
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import React from "react";
import { cn } from "@/lib/utils";
import {
    ORG_SIDEBAR_IDENTITY,
    ORG_SIDEBAR_IDENTITY_INITIALS,
} from "./organizationPortalSidebarPresentation";

function companyInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export interface OrgCompanyIdentityProps {
    companyName: string;
    collapsed: boolean;
    className?: string;
}

export const OrgCompanyIdentity: React.FC<OrgCompanyIdentityProps> = ({
    companyName,
    collapsed,
    className,
}) => (
    <div className={cn(ORG_SIDEBAR_IDENTITY, collapsed && "justify-center px-2", className)}>
        <span className={ORG_SIDEBAR_IDENTITY_INITIALS} aria-hidden>
            {companyInitials(companyName)}
        </span>
        {!collapsed ? (
            <span className="min-w-0 truncate text-sm font-medium text-foreground">{companyName}</span>
        ) : null}
    </div>
);