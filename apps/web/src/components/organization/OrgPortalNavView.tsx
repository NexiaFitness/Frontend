/**
 * OrgPortalNavView.tsx — Navegación portal empresa sidebar y drawer (N2B).
 *
 * Contexto: modos empresa | centro; disclosure Centros de un nivel; flyout en 4rem.
 * Notas de mantenimiento: flyout no muta ancho del shell (B1 en DashboardSidebar).
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, MapPin } from "lucide-react";
import { useGetOrgSupervisionCentersQuery } from "@nexia/shared";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/buttons/Button";
import {
    orgCenterHomePath,
    orgCompanyCentersPath,
} from "@/components/organization/orgPortalPaths";
import {
    ORG_SIDEBAR_MAX_CENTER_ROWS,
    ORG_SIDEBAR_VER_ALL_CENTERS,
    orgCenterAttentionAriaLabel,
} from "@/components/organization/orgCentersPresentation";
import { useOrgCompany } from "@/hooks/organization/useOrgCompany";
import { OrgCenterIdentity } from "@/components/organization/OrgCenterIdentity";
import { OrgCompanyIdentity } from "@/components/organization/OrgCompanyIdentity";
import {
    ORG_SIDEBAR_ATTENTION_SLOT,
    ORG_SIDEBAR_BACK_BUTTON,
    ORG_SIDEBAR_BACK_LABEL,
    ORG_SIDEBAR_BACK_ORG_NAME,
    ORG_SIDEBAR_BACK_SLOT,
    ORG_SIDEBAR_CENTER_ROW,
    ORG_SIDEBAR_CENTER_ROW_NAME,
    ORG_SIDEBAR_CENTERS_GROUP,
    ORG_SIDEBAR_DISCLOSURE_BUTTON,
    ORG_SIDEBAR_DISCLOSURE_CHEVRON,
    ORG_SIDEBAR_DISCLOSURE_CHEVRON_OPEN,
    ORG_SIDEBAR_DISCLOSURE_COUNT,
    ORG_SIDEBAR_FLYOUT_PANEL,
    ORG_SIDEBAR_NAV_LIST,
    ORG_SIDEBAR_OWN_WORK,
    ORG_SIDEBAR_SECTION_CENTRO,
    ORG_SIDEBAR_SECTION_EMPRESA,
    ORG_SIDEBAR_SECTION_LABEL,
    ORG_SIDEBAR_SECTION_SLOT,
    ORG_SIDEBAR_SECTION_SLOT_LABEL,
    orgPortalNavLinkClass,
} from "@/components/organization/organizationPortalSidebarPresentation";
import {
    centerPathForSection,
    companyPathForSection,
    isOrgCenterNavItemActive,
    isOrgCentersGroupActive,
    isOrgCompanyNavItemActive,
    type OrgPortalNavSection,
    useOrgPortalNavModel,
} from "@/hooks/organization/useOrgPortalNavModel";
import { useOrgCenterSwitch } from "@/hooks/organization/useOrgCenterSwitch";
import { cn } from "@/lib/utils";

export interface OrgPortalNavViewProps {
    surface: "sidebar" | "drawer";
    isCollapsed: boolean;
    onAfterNavigate?: () => void;
}

const SECTIONS: OrgPortalNavSection[] = ["home", "clients", "team", "statistics"];

export const OrgPortalNavView: React.FC<OrgPortalNavViewProps> = ({
    surface,
    isCollapsed,
    onAfterNavigate,
}) => {
    const navigate = useNavigate();
    const model = useOrgPortalNavModel();
    const { activeOrgId } = useOrgCompany();
    const centersQuery = useGetOrgSupervisionCentersQuery(activeOrgId ?? 0, {
        skip: !model.canAccessCompanyShell || !model.showCentersGroup || activeOrgId == null,
    });
    const attentionByGym = useMemo(() => {
        const map = new Map<number, number>();
        for (const row of centersQuery.data?.rows ?? []) {
            if (row.gym_id != null) map.set(row.gym_id, row.attention_count);
        }
        return map;
    }, [centersQuery.data?.rows]);
    const sidebarGyms = useMemo(() => {
        if (model.gyms.length <= ORG_SIDEBAR_MAX_CENTER_ROWS) return model.gyms;
        return model.gyms.slice(0, ORG_SIDEBAR_MAX_CENTER_ROWS);
    }, [model.gyms]);
    const showVerAllCenters = model.visibleGymCount > ORG_SIDEBAR_MAX_CENTER_ROWS;
    const { enterCompany } = useOrgCenterSwitch();
    const centersPanelId = useId();
    const flyoutTriggerRef = useRef<HTMLButtonElement>(null);
    const flyoutRef = useRef<HTMLDivElement>(null);
    const [flyoutCoords, setFlyoutCoords] = useState({ top: 0, left: 0 });
    const railCollapsed = isCollapsed && surface === "sidebar";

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

    const renderSectionLinks = (mode: "company" | "center", gymId: number | null) =>
        SECTIONS.map((section, index) => {
            const item = model.companyLinks[index];
            const Icon = item.icon;
            const path =
                mode === "company" || gymId == null
                    ? companyPathForSection(section)
                    : centerPathForSection(gymId, section);
            const active =
                mode === "company" || gymId == null
                    ? isOrgCompanyNavItemActive(model.pathname, section)
                    : isOrgCenterNavItemActive(model.pathname, gymId, section);
            return (
                <li key={path}>
                    <Link
                        to={path}
                        onClick={followLink}
                        aria-current={active ? "page" : undefined}
                        title={railCollapsed ? item.label : undefined}
                        className={orgPortalNavLinkClass(active, railCollapsed, surface)}
                    >
                        <Icon className="h-5 w-5 shrink-0" aria-hidden />
                        {!railCollapsed ? <span className="truncate">{item.label}</span> : null}
                    </Link>
                </li>
            );
        });

    const renderAttentionBadge = (gymId: number, inFlyout: boolean) => {
        const showBadge = (railCollapsed && inFlyout) || (!railCollapsed && !inFlyout);
        if (!showBadge) {
            return <span className={ORG_SIDEBAR_ATTENTION_SLOT} aria-hidden />;
        }
        const count = attentionByGym.get(gymId) ?? 0;
        if (count <= 0) {
            return <span className={ORG_SIDEBAR_ATTENTION_SLOT} aria-hidden />;
        }
        return (
            <Badge variant="destructive" className={ORG_SIDEBAR_ATTENTION_SLOT} aria-label={orgCenterAttentionAriaLabel(count)}>
                {count}
            </Badge>
        );
    };

    const renderGymRows = (inFlyout: boolean) => (
        <>
            {sidebarGyms.map((gym) => (
                <li key={gym.id}>
                    <button
                        type="button"
                        className={ORG_SIDEBAR_CENTER_ROW}
                        title={gym.name}
                        onClick={() => {
                            void navigate(orgCenterHomePath(gym.id));
                            followLink();
                            if (inFlyout) model.setCentersFlyoutOpen(false);
                        }}
                    >
                        <span className={ORG_SIDEBAR_CENTER_ROW_NAME}>{gym.name}</span>
                        {renderAttentionBadge(gym.id, inFlyout)}
                    </button>
                </li>
            ))}
            {showVerAllCenters && !railCollapsed && !inFlyout ? (
                <li>
                    <Link
                        to={orgCompanyCentersPath()}
                        className={ORG_SIDEBAR_CENTER_ROW}
                        onClick={followLink}
                    >
                        <span className="text-sm font-medium text-primary">{ORG_SIDEBAR_VER_ALL_CENTERS}</span>
                    </Link>
                </li>
            ) : null}
            {showVerAllCenters && inFlyout ? (
                <li>
                    <Link
                        to={orgCompanyCentersPath()}
                        className={ORG_SIDEBAR_CENTER_ROW}
                        onClick={() => {
                            followLink();
                            model.setCentersFlyoutOpen(false);
                        }}
                    >
                        <span className="text-sm font-medium text-primary">{ORG_SIDEBAR_VER_ALL_CENTERS}</span>
                    </Link>
                </li>
            ) : null}
        </>
    );

    const centersFlyout =
        model.shellMode === "company" &&
        model.centersFlyoutOpen &&
        railCollapsed ? (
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

    const renderCentersGroup = () => {
        if (!model.showCentersGroup || model.shellMode !== "company") return null;
        const centersCurrent = isOrgCentersGroupActive(model.pathname);

        if (railCollapsed) {
            return (
                <li>
                    <button
                        ref={flyoutTriggerRef}
                        type="button"
                        className={cn(
                            ORG_SIDEBAR_DISCLOSURE_BUTTON,
                            "justify-center pl-[14px] pr-[14px]",
                            centersCurrent && "bg-primary/10 text-primary",
                        )}
                        aria-expanded={model.centersFlyoutOpen}
                        aria-controls={centersPanelId}
                        aria-current={centersCurrent ? "page" : undefined}
                        aria-label={ORG_SIDEBAR_CENTERS_GROUP}
                        onClick={() => model.setCentersFlyoutOpen((prev) => !prev)}
                    >
                        <MapPin className="h-5 w-5 shrink-0" aria-hidden />
                    </button>
                </li>
            );
        }

        return (
            <li>
                <button
                    type="button"
                    aria-expanded={model.centersGroupOpen}
                    aria-controls={centersPanelId}
                    aria-current={centersCurrent ? "page" : undefined}
                    className={cn(
                        ORG_SIDEBAR_DISCLOSURE_BUTTON,
                        centersCurrent && "bg-primary/10 text-primary",
                    )}
                    onClick={() => model.setCentersGroupOpen((prev) => !prev)}
                >
                    <MapPin className="h-5 w-5 shrink-0" aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-left">{ORG_SIDEBAR_CENTERS_GROUP}</span>
                    <span className={ORG_SIDEBAR_DISCLOSURE_COUNT}>{model.visibleGymCount}</span>
                    <ChevronRight
                        className={cn(
                            ORG_SIDEBAR_DISCLOSURE_CHEVRON,
                            model.centersGroupOpen && ORG_SIDEBAR_DISCLOSURE_CHEVRON_OPEN,
                        )}
                        aria-hidden
                    />
                </button>
                {model.centersGroupOpen ? (
                    <ul id={centersPanelId} className={ORG_SIDEBAR_NAV_LIST}>
                        {renderGymRows(false)}
                    </ul>
                ) : null}
            </li>
        );
    };

    const renderFooterSettings = () =>
        model.settingsItem != null ? (
            <ul className="mt-auto flex flex-col gap-1 pt-4">
                <li>
                    <Link
                        to={model.settingsItem.path}
                        onClick={followLink}
                        aria-current={
                            model.pathname === model.settingsItem.path ||
                            model.pathname.startsWith(`${model.settingsItem.path}/`)
                                ? "page"
                                : undefined
                        }
                        title={railCollapsed ? model.settingsItem.label : undefined}
                        className={orgPortalNavLinkClass(
                            model.pathname === model.settingsItem.path ||
                                model.pathname.startsWith(`${model.settingsItem.path}/`),
                            railCollapsed,
                            surface,
                        )}
                    >
                        <model.settingsItem.icon className="h-5 w-5 shrink-0" aria-hidden />
                        {!railCollapsed ? <span className="truncate">{model.settingsItem.label}</span> : null}
                    </Link>
                </li>
            </ul>
        ) : null;

    const sectionSlotLabel =
        model.shellMode === "company" ? ORG_SIDEBAR_SECTION_EMPRESA : ORG_SIDEBAR_SECTION_CENTRO;

    const header =
        model.shellMode === "center" ? (
            <>
                {model.showBackToCompany ? (
                    <div className={ORG_SIDEBAR_BACK_SLOT}>
                        <Button
                            type="button"
                            variant="ghost-primary"
                            className={cn(ORG_SIDEBAR_BACK_BUTTON, "justify-start font-normal")}
                            onClick={() => {
                                enterCompany();
                                followLink();
                            }}
                        >
                            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
                            {!railCollapsed ? (
                                <span className="min-w-0 flex flex-col items-start text-left">
                                    <span>{ORG_SIDEBAR_BACK_LABEL}</span>
                                    <span className={ORG_SIDEBAR_BACK_ORG_NAME} title={model.orgName}>
                                        {model.orgName}
                                    </span>
                                </span>
                            ) : (
                                <span className="sr-only">{ORG_SIDEBAR_BACK_LABEL}</span>
                            )}
                        </Button>
                    </div>
                ) : null}
                {surface === "sidebar" ? (
                    <OrgCenterIdentity centerName={model.activeGymName} collapsed={railCollapsed} />
                ) : (
                    <OrgCenterIdentity
                        centerName={model.activeGymName}
                        collapsed={false}
                        className="mb-4 rounded-lg border border-border/40"
                    />
                )}
            </>
        ) : surface === "sidebar" ? (
            <OrgCompanyIdentity companyName={model.orgName} collapsed={railCollapsed} />
        ) : (
            <OrgCompanyIdentity companyName={model.orgName} collapsed={false} className="mb-4 rounded-lg border border-border/40" />
        );

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            {header}

            <nav className={cn("flex flex-1 flex-col gap-1 overflow-y-auto py-2", surface === "sidebar" ? "px-2" : "")}>
                {surface === "sidebar" ? (
                    <div className={ORG_SIDEBAR_SECTION_SLOT} aria-hidden={railCollapsed}>
                        {!railCollapsed ? (
                            <span className={ORG_SIDEBAR_SECTION_SLOT_LABEL}>{sectionSlotLabel}</span>
                        ) : null}
                    </div>
                ) : (
                    <p className={ORG_SIDEBAR_SECTION_LABEL}>{sectionSlotLabel}</p>
                )}

                <ul className={ORG_SIDEBAR_NAV_LIST}>
                    {renderSectionLinks(
                        model.shellMode,
                        model.activeGymId,
                    )}
                    {renderCentersGroup()}
                </ul>

                {model.ownWorkLinks.length > 0 ? (
                    <>
                        <p className={ORG_SIDEBAR_SECTION_LABEL}>{ORG_SIDEBAR_OWN_WORK}</p>
                        <ul className={ORG_SIDEBAR_NAV_LIST}>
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
                                            className={orgPortalNavLinkClass(active, railCollapsed, surface)}
                                        >
                                            <Icon className="h-5 w-5 shrink-0" aria-hidden />
                                            {!railCollapsed ? (
                                                <span className="truncate">{item.label}</span>
                                            ) : null}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                ) : null}

                {renderFooterSettings()}
            </nav>

            {centersFlyout != null ? createPortal(centersFlyout, document.body) : null}
        </div>
    );
};