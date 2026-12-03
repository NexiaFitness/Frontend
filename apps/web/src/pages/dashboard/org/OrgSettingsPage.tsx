/**
 * OrgSettingsPage.tsx — Página de ajustes del portal de empresa.
 * Contexto: F1-P5b. La guardia ya impide entrar si el rol no es el de dueño.
 * Notas de mantenimiento: archivar un centro no se monta aquí.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { OrgSettingsView } from "@/components/organization/OrgSettingsView";
import { useOrgGymForm } from "@/hooks/organization/useOrgGymForm";
import { useOrgSettings } from "@/hooks/organization/useOrgSettings";

export default function OrgSettingsPage() {
    const settings = useOrgSettings();
    const gym = useOrgGymForm();
    return (
        <OrgSettingsView
            orgName={settings.orgName}
            gyms={settings.gyms}
            status={settings.status}
            error={settings.error}
            onRetry={settings.onRetry}
            onAdd={gym.openCreate}
            onEdit={gym.openEdit}
            gymOpen={gym.open}
            gymMode={gym.mode}
            gymKey={gym.formKey}
            gymName={gym.initialName}
            gymAddress={gym.initialAddress}
            gymSending={gym.sending}
            gymError={gym.error}
            onGymClose={gym.close}
            onGymSubmit={(values) => {
                void gym.submit(values);
            }}
        />
    );
}
