/**
 * OrgClientHistoryPage.tsx — Ficha cliente portal empresa (F5).
 * Contexto: único sitio de la empresa donde se pausa, se da de baja y se deja sin entrenador.
 * También se reasigna y se cambia de centro, con las mismas ventanas que el panel.
 * Notas de mantenimiento: el error de servicio se limpia al cambiar de cliente, no en cada render.
 * Varias acciones quitan su propio botón: el foco pasa al nombre del cliente (useFocusHome).
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { SupervisionRosterRow } from "@nexia/shared";
import { responsibleAction } from "@nexia/shared";
import { ClientLeaveHost } from "@/components/clients/ClientLeaveHost";
import { ReactivateClientFlow } from "@/components/clients/ReactivateClientFlow";
import { OrgClientHistoryView } from "@/components/organization/OrgClientHistoryView";
import { OrgClientTransferModal } from "@/components/organization/OrgClientTransferModal";
import { OrgReleaseClientModal } from "@/components/organization/OrgReleaseClientModal";
import { OrgResponsibleModal } from "@/components/organization/OrgResponsibleModal";
import { transferPersonOf } from "@/components/organization/orgSupervisionList";
import { useClientServiceChange, type ServiceAction } from "@/hooks/clients/useClientServiceChange";
import { useLeaveNotice } from "@/hooks/clients/useLeaveNotice";
import { useFocusHome } from "@/hooks/ui/useFocusHome";
import { useOrgClientHistory } from "@/hooks/organization/useOrgClientHistory";
import { useOrgClientAppointments } from "@/hooks/organization/useOrgClientAppointments";
import { useOrgClientRelease } from "@/hooks/organization/useOrgClientRelease";
import { useOrgClientResponsible } from "@/hooks/organization/useOrgClientResponsible";

function rosterFromHistory(
    history: NonNullable<ReturnType<typeof useOrgClientHistory>["history"]>,
): SupervisionRosterRow {
    return {
        client_id: history.client_id,
        nombre: history.nombre,
        apellidos: history.apellidos,
        is_active: history.is_active,
        service_status: history.service_status,
        trainer_id: history.trainer_id,
        trainer_nombre: history.trainer_nombre,
        trainer_apellidos: history.trainer_apellidos,
        home_gym_id: history.home_gym_id,
        home_gym_name: history.home_gym_name,
        last_completed_on: history.last_completed_on,
        next_session_on: history.next_session_on,
        adherence_status: history.adherence_status,
        adherence_ratio: history.adherence_ratio,
        adherence_completed: history.adherence_completed,
        adherence_due: history.adherence_due,
        satisfaction_rating: history.satisfaction_rating,
        satisfaction_on: history.satisfaction_on,
        inactive_14d: history.inactive_14d,
    };
}

export default function OrgClientHistoryPage() {
    const detail = useOrgClientHistory();
    const recordRef = useRef<HTMLDivElement>(null);
    useFocusHome(recordRef);
    const rosterClient = useMemo(
        () => (detail.history == null ? null : rosterFromHistory(detail.history)),
        [detail.history],
    );
    const responsible = useOrgClientResponsible(rosterClient);
    const notice = useLeaveNotice(detail.activeOrgId);
    const service = useClientServiceChange(detail.activeOrgId);
    const clientId = detail.clientId;
    const appointments = useOrgClientAppointments(detail.activeOrgId, detail.history?.client_id ?? null);
    const [returning, setReturning] = useState(false);
    const [moving, setMoving] = useState(false);
    const release = useOrgClientRelease(
        detail.activeOrgId,
        rosterClient == null ? null : { clientId: rosterClient.client_id, name: responsible.clientName },
    );
    const { clearError } = service;
    useEffect(() => {
        clearError();
    }, [clientId, clearError]);
    const runService = (action: ServiceAction) => {
        if (!detail.validId) return;
        void service.run(action, clientId);
    };
    return (
        <>
            <div ref={recordRef}>
                <ClientLeaveHost notice={notice} />
                <OrgClientHistoryView
                    history={detail.history}
                    status={detail.status}
                    backHref={detail.backHref}
                    showSite={detail.showSite}
                    onRetry={detail.onRetry}
                    assignLabel={responsibleAction(rosterClient?.trainer_id != null)}
                    onAssign={responsible.openModal}
                    onRelease={release.openModal}
                    onMove={detail.canMove ? () => setMoving(true) : undefined}
                    onLeave={() => {
                        if (detail.history == null) return;
                        notice.open({
                            clientId: detail.history.client_id,
                            name: `${detail.history.nombre} ${detail.history.apellidos}`.trim(),
                            personal: false,
                        });
                    }}
                    onReactivate={() => setReturning(true)}
                    onPause={() => runService("pause")}
                    onResume={() => runService("resume")}
                    servicePending={service.pending}
                    serviceError={service.error}
                    appointments={appointments}
                />
            </div>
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
            <OrgReleaseClientModal
                release={release}
                clientName={responsible.clientName}
                trainerName={responsible.currentTrainerName ?? ""}
            />
            {moving && rosterClient != null ? (
                <OrgClientTransferModal people={[transferPersonOf(rosterClient)]} onClose={() => setMoving(false)} />
            ) : null}
            {returning && detail.history != null && detail.activeOrgId != null ? (
                <ReactivateClientFlow
                    orgId={detail.activeOrgId}
                    client={{
                        id: detail.history.client_id,
                        name: `${detail.history.nombre} ${detail.history.apellidos}`.trim(),
                    }}
                    onClose={() => setReturning(false)}
                />
            ) : null}
        </>
    );
}