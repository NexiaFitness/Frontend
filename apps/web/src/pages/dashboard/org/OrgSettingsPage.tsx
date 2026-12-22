/**
 * OrgSettingsPage.tsx — Página de ajustes del portal de empresa.
 * Contexto: F1-P5b. La guardia ya impide entrar si el rol no es el de dueño.
 * Notas de mantenimiento: archivar un centro en la pestaña Centros (C4). Si tiene clientes, se
 * pasan antes a otro centro y se vuelve a la confirmación.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { OrgClientTransferModal } from "@/components/organization/OrgClientTransferModal";
import { OrgSettingsView } from "@/components/organization/OrgSettingsView";
import { useOrgCompanyForm } from "@/hooks/organization/useOrgCompanyForm";
import { orgGymArchiveModalMode } from "@/components/organization/orgGymArchivePresentation";
import { useOrgGymArchive } from "@/hooks/organization/useOrgGymArchive";
import { useOrgGymForm } from "@/hooks/organization/useOrgGymForm";
import { useOrgSettings } from "@/hooks/organization/useOrgSettings";

export default function OrgSettingsPage() {
    const settings = useOrgSettings();
    const company = useOrgCompanyForm();
    const gym = useOrgGymForm();
    const archive = useOrgGymArchive();
    return (
        <>
        <OrgSettingsView
            orgId={settings.orgId}
            orgName={settings.orgName}
            description={settings.description}
            billingEmail={settings.billingEmail}
            section={settings.section}
            onSection={settings.setSection}
            gyms={settings.gyms}
            status={settings.status}
            error={settings.error}
            onRetry={settings.onRetry}
            onAdd={gym.openCreate}
            onEdit={gym.openEdit}
            companySending={company.sending}
            companyError={company.error}
            onCompanySubmit={(values) => {
                void company.submit(values);
            }}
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
            archiveOpen={archive.open && archive.people == null}
            archiveMode={
                archive.target != null ? orgGymArchiveModalMode(archive.target) : "confirm"
            }
            archiveGymName={archive.target?.name ?? ""}
            archiveClientCount={archive.target?.client_count ?? 0}
            archiveSending={archive.sending}
            archiveError={archive.error}
            onArchiveOpen={archive.openArchive}
            onArchiveClose={archive.close}
            onArchiveConfirm={() => {
                void archive.confirm();
            }}
            archiveReadingClients={archive.readingClients}
            onArchiveMoveClients={archive.moveClients}
        />
        {archive.people != null ? (
            <OrgClientTransferModal
                people={archive.people}
                onClose={archive.cancelMove}
                onDone={archive.moved}
            />
        ) : null}
        </>
    );
}
