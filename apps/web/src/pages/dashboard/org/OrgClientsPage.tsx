/**
 * OrgClientsPage.tsx — Página de clientes del portal de empresa.
 * Contexto: F1-P5b. El filtro, la página y la ficha viven en el hook.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { OrgClientsView } from "@/components/organization/OrgClientsView";
import { useOrgClients } from "@/hooks/organization/useOrgClients";

export default function OrgClientsPage() {
    const clients = useOrgClients();
    return (
        <OrgClientsView
            clients={clients.clients}
            totalClients={clients.totalClients}
            filteredCount={clients.filteredCount}
            attention={clients.attention}
            gyms={clients.gyms}
            trainers={clients.trainers}
            showSite={clients.showSite}
            query={clients.query}
            siteId={clients.siteId}
            trainerId={clients.trainerId}
            view={clients.view}
            sort={clients.sort}
            page={clients.page}
            totalPages={clients.totalPages}
            openClient={clients.openClient}
            openMissing={clients.openMissing}
            openReason={clients.openReason}
            status={clients.status}
            error={clients.error}
            onQueryChange={clients.setQuery}
            onSiteChange={clients.setSiteId}
            onTrainerChange={clients.setTrainerId}
            onViewChange={clients.setView}
            onSortChange={(columnId, direction) => clients.setSort({ columnId, direction })}
            onPageChange={clients.setPage}
            onClear={clients.clear}
            onCloseClient={clients.closeClient}
            onRetry={clients.onRetry}
            clientHref={clients.clientHref}
        />
    );
}
