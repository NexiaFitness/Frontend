/**
 * OrgClientsPage.tsx — Página de clientes del portal de empresa.
 * Contexto: F1-P5b. El filtro y la página viven en el hook.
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
            gyms={clients.gyms}
            showSite={clients.showSite}
            query={clients.query}
            siteId={clients.siteId}
            sort={clients.sort}
            page={clients.page}
            totalPages={clients.totalPages}
            status={clients.status}
            error={clients.error}
            onQueryChange={clients.setQuery}
            onSiteChange={clients.setSiteId}
            onSortChange={(columnId, direction) => clients.setSort({ columnId, direction })}
            onPageChange={clients.setPage}
            onClear={clients.clear}
            onRetry={clients.onRetry}
        />
    );
}
