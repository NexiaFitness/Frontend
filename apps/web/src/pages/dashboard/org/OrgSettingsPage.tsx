/**
 * OrgSettingsPage.tsx — Página de ajustes del portal de empresa.
 * Contexto: F1-P5b. La guardia ya impide entrar si el rol no es el de dueño.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { OrgSettingsView } from "@/components/organization/OrgSettingsView";
import { useOrgSettings } from "@/hooks/organization/useOrgSettings";

export default function OrgSettingsPage() {
    const settings = useOrgSettings();
    return (
        <OrgSettingsView
            orgName={settings.orgName}
            gyms={settings.gyms}
            status={settings.status}
            error={settings.error}
            onRetry={settings.onRetry}
        />
    );
}
