/**
 * orgPortalRoutes.tsx — Rutas del portal de empresa bajo /dashboard.
 * Contexto: F1-P5b. App.tsx no crece con las páginas: el shell ya envuelve
 * todo /dashboard y esta función solo añade el tramo org.
 * Notas de mantenimiento: Ajustes usa la misma guardia; ella mira la ruta.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { Route } from "react-router-dom";
import { OrgPortalGuard } from "@/components/organization/OrgPortalGuard";
import { OrgCenterPortalGuard } from "@/components/organization/OrgCenterPortalGuard";
import { lazyWithRetry } from "@/lib/lazyWithRetry";

const OrgHomePage = lazyWithRetry(() => import("@/pages/dashboard/org/OrgHomePage"));
const OrgClientsPage = lazyWithRetry(() => import("@/pages/dashboard/org/OrgClientsPage"));
const OrgTeamPage = lazyWithRetry(() => import("@/pages/dashboard/org/OrgTeamPage"));
const OrgStatisticsPage = lazyWithRetry(() => import("@/pages/dashboard/org/OrgStatisticsPage"));
const OrgSettingsPage = lazyWithRetry(() => import("@/pages/dashboard/org/OrgSettingsPage"));
const OrgCentersPage = lazyWithRetry(() => import("@/pages/dashboard/org/OrgCentersPage"));
const OrgClientHistoryPage = lazyWithRetry(() => import("@/pages/dashboard/org/OrgClientHistoryPage"));

export function orgPortalRoutes(): React.ReactElement {
    return (
        <Route path="org" element={<OrgPortalGuard />}>
            <Route index element={<OrgHomePage />} />
            <Route path="clients" element={<OrgClientsPage />} />
            <Route path="clients/:clientId" element={<OrgClientHistoryPage />} />
            <Route path="team" element={<OrgTeamPage />} />
            <Route path="estadisticas" element={<OrgStatisticsPage />} />
            <Route path="centros" element={<OrgCentersPage />} />
            <Route path="settings" element={<OrgSettingsPage />} />
            <Route path="centros/:gymId" element={<OrgCenterPortalGuard />}>
                <Route index element={<OrgHomePage />} />
                <Route path="clients" element={<OrgClientsPage />} />
                <Route path="clients/:clientId" element={<OrgClientHistoryPage />} />
                <Route path="team" element={<OrgTeamPage />} />
                <Route path="estadisticas" element={<OrgStatisticsPage />} />
            </Route>
        </Route>
    );
}
