/**
 * AppBottomNav.tsx — Barra inferior común para shells móviles bajo lg.
 * Contexto: el atleta, el entrenador y la empresa comparten cromado; cambian destinos e iconos.
 * Notas de mantenimiento: publica la altura real para que pies fijos y avisos no tapen contenido.
 * @author Frontend Team
 * @since 2026-12-25
 */

import React, { useLayoutEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    APP_BOTTOM_NAV,
    APP_BOTTOM_NAV_DIVIDER,
    APP_BOTTOM_NAV_HEIGHT_VAR,
    APP_BOTTOM_NAV_LINK_ACTIVE,
    APP_BOTTOM_NAV_LINK_ATHLETE,
    APP_BOTTOM_NAV_LINK_IDLE,
    APP_BOTTOM_NAV_LINK_PLATFORM,
    APP_BOTTOM_NAV_LIST,
    ATHLETE_BOTTOM_NAV_HEIGHT_VAR,
} from "./appMobileShellPresentation";

export interface AppBottomNavItem {
    to: string;
    label: string;
    icon: LucideIcon;
    end?: boolean;
    isActive?: (pathname: string, routerActive: boolean) => boolean;
}

export interface AppBottomNavProps {
    items: AppBottomNavItem[];
    ariaLabel: string;
    touch?: "athlete" | "platform";
    more?: {
        label: string;
        active: boolean;
        expanded: boolean;
        onOpen: () => void;
    };
    publishAthleteHeight?: boolean;
}

export const AppBottomNav: React.FC<AppBottomNavProps> = ({
    items,
    ariaLabel,
    touch = "platform",
    more,
    publishAthleteHeight = false,
}) => {
    const navRef = useRef<HTMLElement>(null);
    const { pathname } = useLocation();
    const linkClass = touch === "athlete" ? APP_BOTTOM_NAV_LINK_ATHLETE : APP_BOTTOM_NAV_LINK_PLATFORM;

    useLayoutEffect(() => {
        const nav = navRef.current;
        if (!nav) return undefined;
        const publish = (): void => {
            const height = `${nav.offsetHeight}px`;
            document.documentElement.style.setProperty(APP_BOTTOM_NAV_HEIGHT_VAR, height);
            if (publishAthleteHeight) {
                document.documentElement.style.setProperty(ATHLETE_BOTTOM_NAV_HEIGHT_VAR, height);
            }
        };
        publish();
        const observer = new ResizeObserver(publish);
        observer.observe(nav);
        return () => {
            observer.disconnect();
            document.documentElement.style.removeProperty(APP_BOTTOM_NAV_HEIGHT_VAR);
            if (publishAthleteHeight) {
                document.documentElement.style.removeProperty(ATHLETE_BOTTOM_NAV_HEIGHT_VAR);
            }
        };
    }, [publishAthleteHeight]);

    return (
        <nav ref={navRef} className={APP_BOTTOM_NAV} aria-label={ariaLabel}>
            <div className={APP_BOTTOM_NAV_DIVIDER} aria-hidden />
            <ul className={APP_BOTTOM_NAV_LIST}>
                {items.map(({ to, label, icon: Icon, end, isActive: isActiveOverride }) => (
                    <li key={to} className="flex min-w-0 flex-1">
                        <NavLink
                            to={to}
                            end={end}
                            className={({ isActive }) => {
                                const active = isActiveOverride
                                    ? isActiveOverride(pathname, isActive)
                                    : isActive;
                                return cn(
                                    linkClass,
                                    active ? APP_BOTTOM_NAV_LINK_ACTIVE : APP_BOTTOM_NAV_LINK_IDLE,
                                );
                            }}
                        >
                            <Icon className="size-5 shrink-0" aria-hidden />
                            <span className="max-w-full truncate text-center">{label}</span>
                        </NavLink>
                    </li>
                ))}
                {more ? (
                    <li className="flex min-w-0 flex-1">
                        <button
                            type="button"
                            className={cn(
                                linkClass,
                                more.active || more.expanded
                                    ? APP_BOTTOM_NAV_LINK_ACTIVE
                                    : APP_BOTTOM_NAV_LINK_IDLE,
                            )}
                            aria-expanded={more.expanded}
                            aria-haspopup="dialog"
                            onClick={more.onOpen}
                        >
                            <MoreHorizontal className="size-5 shrink-0" aria-hidden />
                            <span className="max-w-full truncate text-center">{more.label}</span>
                        </button>
                    </li>
                ) : null}
            </ul>
        </nav>
    );
};
