/**
 * AppMoreSheet.tsx — Hoja «Más» de la barra inferior (entrenador y empresa).
 * Contexto: destinos que no caben en la barra. Una sola capa: no se apila con otra hoja.
 * Notas de mantenimiento: el cambio de espacio sigue en el selector de cabecera, no aquí.
 * La hoja no se cierra al pulsar «Cerrar sesión»: el botón vive dentro y su confirmación
 * desaparecería con ella. Al confirmar, la navegación desmonta el shell.
 * @author Frontend Team
 * @since 2026-12-25
 */

import React from "react";
import { NavLink } from "react-router-dom";
import { Download } from "lucide-react";
import { BottomSheet } from "@/components/ui/layout/BottomSheet";
import { LogoutButton } from "@/components/ui/buttons";
import { cn } from "@/lib/utils";
import type { PlatformMobileNavLink } from "@/config/platformMobileNav";
import { isPlatformNavPathActive } from "@/config/platformMobileNav";
import {
    APP_MORE_SHEET_LINK,
    APP_MORE_SHEET_LINK_ACTIVE,
    APP_MORE_SHEET_LIST,
    APP_MORE_SHEET_SECTION,
} from "./appMobileShellPresentation";

export interface AppMoreSheetProps {
    isOpen: boolean;
    onClose: () => void;
    items: PlatformMobileNavLink[];
    pathname: string;
    onInstallApp?: () => void;
}

export const AppMoreSheet: React.FC<AppMoreSheetProps> = ({
    isOpen,
    onClose,
    items,
    pathname,
    onInstallApp,
}) => {
    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} title="Más">
            <nav className={APP_MORE_SHEET_LIST} aria-label="Más destinos">
                {onInstallApp ? (
                    <button
                        type="button"
                        onClick={onInstallApp}
                        className={APP_MORE_SHEET_LINK}
                    >
                        <Download className="size-5 shrink-0" aria-hidden />
                        <span>Instalar app</span>
                    </button>
                ) : null}
                {items.map((item, index) => {
                    const Icon = item.icon;
                    const active = isPlatformNavPathActive(pathname, item);
                    const showSection =
                        item.section != null && item.section !== items[index - 1]?.section;
                    return (
                        <React.Fragment key={`${item.to}-${item.label}`}>
                            {showSection ? (
                                <p className={APP_MORE_SHEET_SECTION}>{item.section}</p>
                            ) : null}
                            <NavLink
                                to={item.to}
                                onClick={onClose}
                                className={cn(
                                    APP_MORE_SHEET_LINK,
                                    active && APP_MORE_SHEET_LINK_ACTIVE,
                                )}
                            >
                                <Icon className="size-5 shrink-0" aria-hidden />
                                <span>{item.label}</span>
                            </NavLink>
                        </React.Fragment>
                    );
                })}
            </nav>
            <div className="mt-4 border-t border-border/50 pt-4">
                <LogoutButton
                    variant="outline-destructive"
                    confirmationRequired
                    showUserName={false}
                    className="min-h-touch w-full"
                />
            </div>
        </BottomSheet>
    );
};
