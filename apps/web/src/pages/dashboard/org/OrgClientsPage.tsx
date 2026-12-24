/**
 * OrgClientsPage.tsx — Página de clientes del portal de empresa.
 * Contexto: F1-P5b. El filtro, la página y la ficha viven en el hook.
 * Pausar y dar de baja están en la ficha completa. Volver de una baja, en ReactivateClientFlow.
 * Cambiar de centro abre el mismo modal desde el panel y desde la selección.
 * Notas de mantenimiento: una capa cada vez. Mientras hay una ventana abierta el panel se aparta,
 * y vuelve al cerrarla (agent.md 9.1). Una ventana nueva entra en windowOpen.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useState } from "react";
import type { TransferPerson } from "@nexia/shared";
import { ReactivateClientFlow } from "@/components/clients/ReactivateClientFlow";
import { OrgClientTransferModal } from "@/components/organization/OrgClientTransferModal";
import { OrgClientsView } from "@/components/organization/OrgClientsView";
import { OrgInviteAthleteModal } from "@/components/organization/OrgInviteAthleteModal";
import { OrgResponsibleModal } from "@/components/organization/OrgResponsibleModal";
import { transferPersonOf } from "@/components/organization/orgSupervisionList";
import { useOrgAthleteInvite } from "@/hooks/organization/useOrgAthleteInvite";
import { useOrgClientResponsible } from "@/hooks/organization/useOrgClientResponsible";
import { useOrgClients } from "@/hooks/organization/useOrgClients";

export default function OrgClientsPage() {
    const clients = useOrgClients();
    const { openClient: open, pick } = clients;
    const [moving, setMoving] = useState<TransferPerson[] | null>(null);
    const [returning, setReturning] = useState<{ id: number; name: string } | null>(null);
    const invite = useOrgAthleteInvite();
    const responsible = useOrgClientResponsible(open);
    const windowOpen = responsible.open || moving != null || returning != null;
    return (
        <>
        <OrgClientsView
            leftClients={clients.leftClients}
            orgId={clients.activeOrgId}
            onReactivate={() => {
                if (open == null) return;
                setReturning({ id: open.client_id, name: `${open.nombre} ${open.apellidos}`.trim() });
            }}
            pick={pick}
            onMovePicked={() => setMoving(pick?.people ?? null)}
            onMoveOpen={() => setMoving(open == null ? null : [transferPersonOf(open)])}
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
            panelHidden={windowOpen}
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
            currentTrainerName={responsible.currentTrainerName}
            options={responsible.options}
            unavailable={responsible.unavailable}
            reading={responsible.reading}
            sending={responsible.sending}
            error={responsible.error}
            trainerId={responsible.trainerId}
            trainerName={responsible.trainerName}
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
                    if (clients.isCenterScope) clients.closeClient();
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
