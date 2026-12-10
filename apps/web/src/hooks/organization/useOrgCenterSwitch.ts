/**
 * useOrgCenterSwitch.ts — Navegación entre ámbito empresa y centro en la ruta.
 */

import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    orgCenterHomePath,
    orgCompanyHomePath,
    orgPortalPathForSection,
    parseOrgCenterGymId,
} from "@/components/organization/orgPortalPaths";

function currentSection(pathname: string): "home" | "clients" | "team" {
    if (pathname.includes("/clients")) return "clients";
    if (pathname.includes("/team")) return "team";
    return "home";
}

export function useOrgCenterSwitch() {
    const navigate = useNavigate();
    const location = useLocation();
    const activeGymId = parseOrgCenterGymId(location.pathname);
    const section = currentSection(location.pathname);

    const enterCenter = useCallback(
        (gymId: number) => {
            navigate(orgPortalPathForSection(section, gymId));
        },
        [navigate, section],
    );

    const enterCompany = useCallback(() => {
        navigate(orgPortalPathForSection(section, null));
    }, [navigate, section]);

    const homePathForGym = useCallback((gymId: number) => orgCenterHomePath(gymId), []);

    return {
        activeGymId,
        enterCenter,
        enterCompany,
        homePathForGym,
        companyHomePath: orgCompanyHomePath(),
    };
}