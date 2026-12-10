/**
 * OrgPortalNavView.tsx — Árbol de navegación portal empresa (sidebar y drawer).
 *
 * Contexto: N2. Empresa, Centros (acordeón / flyout plegado), Mi trabajo, Ajustes.
 * Notas de mantenimiento: flyout en 4rem no muta ancho del shell.
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { MapPin } from "lucide-react";
import {
    orgCenterClientsPath,
    orgCenterHomePath,
    orgCenterTeamPath,
} from "@/components/organization/orgPortalPaths";
import { OrgCompanyIdentity } from "@/components/organization/OrgCompanyIdentity";
import {
    ORG_SIDEBAR_ATTENTION_SLOT,
    ORG_SIDEBAR_CENTER_ACTIVE_DOT,
    ORG_SIDEBAR_CENTER_ROW,
    ORG_SIDEBAR_CENTER_SUB_LINK,
    ORG_SIDEBAR_CENTERS_GROUP,
    ORG_SIDEBAR_DISCLOSURE_BUTTON,
    ORG_SIDEBAR_FLYOUT_PANEL,
    ORG_SIDEBAR_OWN_WORK,
    ORG_SIDEBAR_SECTION_EMPRESA,
    ORG_SIDEBAR_SECTION_LABEL,
    orgPortalNavLinkClass,
} from "@/components/organization/organizationPortalSidebarPresentation";
import {
    isOrgCenterLinkActive,
    isOrgCompanyLinkActive,
    useOrgPortalNavModel,
} from "@/hooks/organization/useOrgPortalNavModel";
import { cn } from "@/lib/utils";

export interface OrgPortalNavViewProps {
    surface: "sidebar" | "drawer";
    isCollapsed: boolean;
    onAfterNavigate?: () => void;
}

function centerPathsForGym(gymId: number): { home: string; clients: string; team: string } {
    return {
        home: orgCenterHomePath(gymId),
        clients: orgCenterClientsPath(gymId),
        team: orgCenterTeamPath(gymId),
    };
}

export const OrgPortalNavView: React.FC<OrgPortalNavViewProps> = ({
    surface,
    isCollapsed,
    onAfterNavigate,
}) => {
    const navigate = useNavigate();
    const model = useOrgPortalNavModel();
    const centersPanelId = useId();
    const flyoutTriggerRef = useRef<HTMLButtonElement>(null);
    const flyoutRef = useRef<HTMLDivElement>(null);
    const [flyoutCoords, setFlyoutCoords] = useState({ top: 0, left: 0 });

    useEffect(() => {
        if (!model.centersFlyoutOpen || flyoutTriggerRef.current == null) return;
        const r = flyoutTriggerRef.current.getBoundingClientRect();
        setFlyoutCoords({ top: r.top, left: r.right });
    }, [model.centersFlyoutOpen]);

    useEffect(() => {
        if (!model.centersFlyoutOpen) return undefined;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                model.setCentersFlyoutOpen(false);
                flyoutTriggerRef.current?.focus();
            }
        };
        const onPointer = (event: MouseEvent) => {
            const t = event.target as Node;
            if (flyoutRef.current?.contains(t)) return;
            if (flyoutTriggerRef.current?.contains(t)) return;
            model.setCentersFlyoutOpen(false);
        };
        document.addEventListener("keydown", onKey);
        document.addEventListener("mousedown", onPointer);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("mousedown", onPointer);
        };
    }, [model.centersFlyoutOpen, model]);

    const followLink = () => onAfterNavigate?.();

    const renderCompanyLinks = () =>
        model.companyLinks.map((item) => {
            const Icon = item.icon;
            const active = isOrgCompanyLinkActive(model.pathname, item.path);
            return (
                <li key={item.path}>
                    <Link
                        to={item.path}
                        onClick={followLink}
                        aria-current={active ? "page" : undefined}
                        title={isCollapsed && surface === "sidebar" ? item.label : undefined}
                        className={orgPortalNavLinkClass(active, isCollapsed && surface === "sidebar", surface)}
                    >
                        <Icon className="h-5 w-5 shrink-0" aria-hidden />
                        {!(isCollapsed && surface === "sidebar") ? (
                            <span className="truncate">{item.label}</span>
                        ) : null}
                    </Link>
                </li>
            );
        });

    const renderCenterSubLinks = (gymId: number) => {
        const paths = centerPathsForGym(gymId);
        const items = [
            { label: model.companyLinks[0].label, path: paths.home, icon: model.companyLinks[0].icon },
            { label: model.companyLinks[1].label, path: paths.clients, icon: model.companyLinks[1].icon },
            { label: model.companyLinks[2].label, path: paths.team, icon: model.companyLinks[2].icon },
        ];
        return (
            <ul className="flex flex-col gap-0.5 pb-1">
                {items.map((item) => {
                    const Icon = item.icon;
                    const active = isOrgCenterLinkActive(model.pathname, item.path);
                    return (
                        <li key={item.path}>
                            <Link
                                to={item.path}
                                onClick={followLink}
                                aria-current={active ? "page" : undefined}
                                className={ORG_SIDEBAR_CENTER_SUB_LINK(active)}
                            >
                                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                                <span className="truncate">{item.label}</span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        );
    };

    const renderGymRows = (inFlyout: boolean) =>
        model.gyms.map((gym) => {
            const isActiveGym = model.activeGymId === gym.id;
            const showSub = isActiveGym && !inFlyout;
            return (
                <li key={gym.id}>
                    <button
                        type="button"
                        className={ORG_SIDEBAR_CENTER_ROW}
                        onClick={() => {
                            if (isActiveGym) return;
                            const paths = centerPathsForGym(gym.id);
                            void navigate(paths.home);
                            followLink();
                            if (inFlyout) model.setCentersFlyoutOpen(false);
                        }}
                    >
                        <span className="min-w-0 flex-1 truncate text-left">{gym.name}</span>
                        <span className={ORG_SIDEBAR_ATTENTION_SLOT} aria-hidden />
                    </button>
                    {showSub ? renderCenterSubLinks(gym.id) : null}
                </li>
            );
        });

    const centersFlyout =
        model.centersFlyoutOpen && isCollapsed && surface === "sidebar" ? (
            <div
                ref={flyoutRef}
                id={centersPanelId}
                className={ORG_SIDEBAR_FLYOUT_PANEL}
                style={{ top: flyoutCoords.top, left: flyoutCoords.left }}
            >
                <p className={cn(ORG_SIDEBAR_SECTION_LABEL, "pt-1")}>{ORG_SIDEBAR_CENTERS_GROUP}</p>
                <ul>{renderGymRows(true)}</ul>
            </div>
        ) : null;

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            {surface === "sidebar" ? (
                <OrgCompanyIdentity companyName={model.orgName} collapsed={isCollapsed} />
            ) : (
                <OrgCompanyIdentity companyName={model.orgName} collapsed={false} className="mb-4 rounded-lg border border-border/40" />
            )}

            <nav className={cn("flex flex-1 flex-col gap-1 overflow-y-auto py-2", surface === "sidebar" ? "px-2" : "")}>
                {!(isCollapsed && surface === "sidebar") ? (
                    <p className={ORG_SIDEBAR_SECTION_LABEL}>{ORG_SIDEBAR_SECTION_EMPRESA}</p>
                ) : null}
                <ul className="flex flex-col gap-1">{renderCompanyLinks()}</ul>

                {model.showCentersGroup ? (
                    <div className="mt-2">
                        {isCollapsed && surface === "sidebar" ? (
                            <button
                                ref={flyoutTriggerRef}
                                type="button"
                                className={cn(ORG_SIDEBAR_DISCLOSURE_BUTTON, "relative justify-center px-0")}
                                aria-expanded={model.centersFlyoutOpen}
                                aria-controls={centersPanelId}
                                aria-label={ORG_SIDEBAR_CENTERS_GROUP}
                                onClick={() => model.setCentersFlyoutOpen((prev) => !prev)}
                            >
                                <span className="relative inline-flex">
                                    <MapPin className="h-5 w-5 shrink-0" aria-hidden />
                                    {model.activeGymId != null ? (
                                        <span className={ORG_SIDEBAR_CENTER_ACTIVE_DOT} />
                                    ) : null}
                                </span>
                            </button>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    className={ORG_SIDEBAR_DISCLOSURE_BUTTON}
                                    aria-expanded={model.centersGroupOpen}
                                    aria-controls={centersPanelId}
                                    onClick={() => model.setCentersGroupOpen((prev) => !prev)}
                                >
                                    <MapPin className="h-5 w-5 shrink-0" aria-hidden />
                                    <span className="flex-1 truncate text-left">{ORG_SIDEBAR_CENTERS_GROUP}</span>
                                    {model.activeGymId != null ? (
                                        <span className={ORG_SIDEBAR_CENTER_ACTIVE_DOT} aria-hidden />
                                    ) : null}
                                </button>
                                {model.centersGroupOpen ? (
                                    <ul id={centersPanelId}>
                                        {renderGymRows(false)}
                                    </ul>
                                ) : null}
                            </>
                        )}
                    </div>
                ) : null}

                {model.ownWorkLinks.length > 0 ? (
                    <>
                        <p className={ORG_SIDEBAR_SECTION_LABEL}>{ORG_SIDEBAR_OWN_WORK}</p>
                        <ul className="flex flex-col gap-1">
                            {model.ownWorkLinks.map((item) => {
                                const Icon = item.icon;
                                const active =
                                    model.pathname === item.path ||
                                    model.pathname.startsWith(`${item.path}/`);
                                return (
                                    <li key={item.path}>
                                        <Link
                                            to={item.path}
                                            onClick={followLink}
                                            aria-current={active ? "page" : undefined}
                                            className={orgPortalNavLinkClass(
                                                active,
                                                isCollapsed && surface === "sidebar",
                                                surface,
                                            )}
                                        >
                                            <Icon className="h-5 w-5 shrink-0" aria-hidden />
                                            {!(isCollapsed && surface === "sidebar") ? (
                                                <span className="truncate">{item.label}</span>
                                            ) : null}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                ) : null}

                {model.settingsItem != null ? (
                    <ul className="mt-auto flex flex-col gap-1 pt-4">
                        <li>
                            <Link
                                to={model.settingsItem.path}
                                onClick={followLink}
                                aria-current={
                                    isOrgCompanyLinkActive(model.pathname, model.settingsItem.path)
                                        ? "page"
                                        : undefined
                                }
                                className={orgPortalNavLinkClass(
                                    isOrgCompanyLinkActive(model.pathname, model.settingsItem.path),
                                    isCollapsed && surface === "sidebar",
                                    surface,
                                )}
                            >
                                <model.settingsItem.icon className="h-5 w-5 shrink-0" aria-hidden />
                                {!(isCollapsed && surface === "sidebar") ? (
                                    <span className="truncate">{model.settingsItem.label}</span>
                                ) : null}
                            </Link>
                        </li>
                    </ul>
                ) : null}
            </nav>

            {centersFlyout != null ? createPortal(centersFlyout, document.body) : null}
        </div>
    );
};