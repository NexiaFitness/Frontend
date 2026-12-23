/**
 * OrgClientsPage.tsx — Página de clientes del portal de empresa.
 * Contexto: F1-P5b. El filtro, la página y la ficha viven en el hook.
 * Pausar y reanudar pasan por useClientServiceChange. Volver de una baja, por ReactivateClientFlow.
 * Cambiar de centro abre el mismo modal desde la ficha y desde la selección.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useEffect, useState } from "react";
import type { TransferPerson } from "@nexia/shared";
import { ClientLeaveHost } from "@/components/clients/ClientLeaveHost";
import { ReactivateClientFlow } from "@/components/clients/ReactivateClientFlow";
import { OrgClientTransferModal } from "@/components/organization/OrgClientTransferModal";
import { OrgClientsView } from "@/components/organization/OrgClientsView";
import { OrgInviteAthleteModal } from "@/components/organization/OrgInviteAthleteModal";
import { OrgResponsibleModal } from "@/components/organization/OrgResponsibleModal";
import { transferPersonOf } from "@/components/organization/orgSupervisionList";
import { useClientServiceChange, type ServiceAction } from "@/hooks/clients/useClientServiceChange";
import { useLeaveNotice } from "@/hooks/clients/useLeaveNotice";
import { useOrgAthleteInvite } from "@/hooks/organization/useOrgAthleteInvite";
import { useOrgClientResponsible } from "@/hooks/organization/useOrgClientResponsible";
import { useOrgClients } from "@/hooks/organization/useOrgClients";

export default function OrgClientsPage() {
    const clients = useOrgClients();
    const { closeClient, openClient, pick } = clients;
    const [moving, setMoving] = useState<TransferPerson[] | null>(null);
    const [returning, setReturning] = useState<{ id: number; name: string } | null>(null);
    const invite = useOrgAthleteInvite();
    const responsible = useOrgClientResponsible(openClient);
    const notice = useLeaveNotice(clients.activeOrgId);
    const service = useClientServiceChange(clients.activeOrgId);
    const { clearError } = service;
    const openId = openClient?.client_id ?? null;
    useEffect(() => {
        if (notice.undo == null || openClient == null) return;
        closeClient();
    }, [notice.undo, openClient, closeClient]);
    useEffect(() => {
        clearError();
    }, [openId, clearError]);
    const open = openClient;
    const runService = (action: ServiceAction) => {
        if (open == null) return;
        void service.run(action, open.client_id);
    };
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
                if (open == null) return;
                setReturning({ id: open.client_id, name: `${open.nombre} ${open.apellidos}`.trim() });
            }}
            pick={pick}
            onMovePicked={() => setMoving(pick?.people ?? null)}
            onMoveOpen={() => setMoving(open == null ? null : [transferPersonOf(open)])}
            onPause={() => runService("pause")}
            onResume={() => runService("resume")}
            servicePending={service.pending}
            serviceError={service.error}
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
            clientDetailHref={clients.clientDetailHref}
        />
        <OrgResponsibleModal
            open={responsible.open}
            mode={responsible.mode}
            clientName={responsible.clientName}
            options={responsible.options}
            unavailable={responsible.unavailable}
            sending={responsible.sending}
            error={responsible.error}
            trainerName={responsible.trainerName}
                missing={responsible.missing}
                handover={responsible.handover}
                onChoose={responsible.chooseTrainer}
            onClose={responsible.close}
            onSubmit={() => void responsible.submit()}
        />
        {moving != null ? (
            <OrgClientTransferModal
                people={moving}
                onClose={() => setMoving(null)}
                onDone={() => {
                    setMoving(null);
                    pick?.cancel();
                }}
            />
        ) : null}
        {returning != null && clients.activeOrgId != null ? (
            <ReactivateClientFlow
                orgId={clients.activeOrgId}
                client={returning}
                onClose={() => setReturning(null)}
            />
        ) : null}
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
