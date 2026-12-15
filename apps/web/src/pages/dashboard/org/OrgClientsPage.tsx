/**
 * OrgClientsPage.tsx — Página de clientes del portal de empresa.
 * Contexto: F1-P5b. El filtro, la página y la ficha viven en el hook.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useEffect } from "react";
import { useReactivateClientMutation } from "@nexia/shared";
import { ClientLeaveHost } from "@/components/clients/ClientLeaveHost";
import { OrgClientsView } from "@/components/organization/OrgClientsView";
import { OrgInviteAthleteModal } from "@/components/organization/OrgInviteAthleteModal";
import { OrgResponsibleModal } from "@/components/organization/OrgResponsibleModal";
import { useLeaveNotice } from "@/hooks/clients/useLeaveNotice";
import { useOrgAthleteInvite } from "@/hooks/organization/useOrgAthleteInvite";
import { useOrgClientResponsible } from "@/hooks/organization/useOrgClientResponsible";
import { useOrgClients } from "@/hooks/organization/useOrgClients";

export default function OrgClientsPage() {
    const clients = useOrgClients();
    const { closeClient, openClient } = clients;
    const invite = useOrgAthleteInvite();
    const responsible = useOrgClientResponsible(openClient);
    const notice = useLeaveNotice(clients.activeOrgId);
    const [reactivate] = useReactivateClientMutation();
    useEffect(() => {
        if (notice.undo == null || openClient == null) return;
        closeClient();
    }, [notice.undo, openClient, closeClient]);
    const open = openClient;
    return (
        <>
        <ClientLeaveHost notice={notice} />
        <OrgClientsView
            leftClients={clients.leftClients}
            orgId={clients.activeOrgId}
            onLeave={() => {
                if (open == null) return;
                notice.open({
                    clientId: open.client_id,
                    name: `${open.nombre} ${open.apellidos}`.trim(),
                    personal: false,
                });
            }}
            onReactivate={() => {
                if (open == null || clients.activeOrgId == null) return;
                void reactivate({
                    orgId: clients.activeOrgId,
                    clientId: open.client_id,
                    requestId: crypto.randomUUID(),
                });
            }}
            clients={clients.clients}
            unreadableClients={clients.unreadableClients}
            totalClients={clients.totalClients}
            filteredCount={clients.filteredCount}
            attention={clients.attention}
            gyms={clients.gyms}
            trainers={clients.trainers}
            showSite={clients.showSite}
            query={clients.query}
            trainerId={clients.trainerId}
            centerId={clients.centerId}
            onCenterChange={clients.setCenterId}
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
            onTrainerChange={clients.setTrainerId}
            onViewChange={clients.setView}
            onSortChange={(columnId, direction) => clients.setSort({ columnId, direction })}
            onPageChange={clients.setPage}
            onClear={clients.clear}
            onCloseClient={clients.closeClient}
            onAssignResponsible={responsible.openModal}
            onRetry={clients.onRetry}
            onInvite={invite.openInvite}
            clientHref={clients.clientHref}
        />
        <OrgResponsibleModal
            open={responsible.open}
            mode={responsible.mode}
            clientName={responsible.clientName}
            options={responsible.options}
            unavailable={responsible.unavailable}
            sending={responsible.sending}
            error={responsible.error}
            onClose={responsible.close}
            onSubmit={(trainerId) => void responsible.submit(trainerId)}
        />
        <OrgInviteAthleteModal
            open={invite.open}
            sending={invite.sending}
            error={invite.error}
            link={invite.link}
            onClose={invite.close}
            onSubmit={(values) => void invite.submit(values)}
        />
        </>
    );
}
