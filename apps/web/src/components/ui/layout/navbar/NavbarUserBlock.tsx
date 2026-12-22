/**
 * NavbarUserBlock.tsx — Usuario en navbar (nombre, avatar, menú de contexto org).
 *
 * Contexto: dashboard. Entrenadores abren menú de contexto / crear empresa (N1).
 * Notas de mantenimiento: atleta y admin solo presentación; sin menú org.
 * El botón nombra a la persona: bajo sm el nombre visible se oculta y las iniciales son decorativas.
 *
 * @author Frontend Team
 * @since v1.0.0
 * @updated 2026-12-10 — Menú de contexto en navbar
 */

import React, { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import clsx from "clsx";
import type { User } from "@nexia/shared/types/auth";
import { showsContextSelector } from "@/components/organization/orgPortalAccess";
import { OrgUserContextMenu } from "@/components/organization/OrgUserContextMenu";
import { NAVBAR_USER_MENU_CHEVRON, NAVBAR_USER_MENU_TRIGGER } from "./navbarUserMenuPresentation";

export interface NavbarUserBlockProps {
    user: User | null;
    className?: string;
}

function getInitials(nombre: string, apellidos: string): string {
    const n = (nombre?.trim() || "").charAt(0).toUpperCase();
    const a = (apellidos?.trim() || "").charAt(0).toUpperCase();
    return n && a ? `${n}${a}` : n || a || "";
}

export const NavbarUserBlock: React.FC<NavbarUserBlockProps> = ({ user, className }) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const triggerRef = useRef<HTMLButtonElement>(null);

    if (!user) {
        return null;
    }

    const displayName = [user.nombre, user.apellidos].filter(Boolean).join(" ");
    const initials = getInitials(user.nombre, user.apellidos);
    const contextMenuEnabled = showsContextSelector(user.role);

    const inner = (
        <>
            <span
                className="hidden sm:block text-sm text-sidebar-foreground truncate max-w-[140px]"
                title={displayName}
            >
                {displayName}
            </span>
            <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary text-sm font-medium"
                aria-hidden="true"
            >
                {initials}
            </span>
        </>
    );

    if (!contextMenuEnabled) {
        return (
            <div
                className={clsx("flex items-center gap-3 shrink-0", className)}
                data-slot="navbar-user-block"
                data-testid="navbar-user-block"
            >
                {inner}
            </div>
        );
    }

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                className={clsx(NAVBAR_USER_MENU_TRIGGER, "shrink-0", className)}
                data-slot="navbar-user-block"
                data-testid="navbar-user-block"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label={displayName.length > 0 ? displayName : initials}
                onClick={() => setMenuOpen((prev) => !prev)}
            >
                {inner}
                <ChevronDown className={NAVBAR_USER_MENU_CHEVRON} aria-hidden />
            </button>
            <OrgUserContextMenu
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                anchorRef={triggerRef}
            />
        </>
    );
};