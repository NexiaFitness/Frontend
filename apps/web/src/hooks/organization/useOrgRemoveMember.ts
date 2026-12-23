/**
 * useOrgRemoveMember.ts — Abre la baja y llama al acto único.
 * Contexto: F1-P4. El dueño y el responsable de centro pueden quitar.
 * Notas de mantenimiento: el texto de error es el de la API.
 * @author Frontend Team
 * @since 2026-12-04
 */

import { useCallback, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
    memberCanBeRemoved,
    removalDestinationReason,
    selectUser,
    useGetMemberRemovalQuery,
    useGetOrgSupervisionTrainersQuery,
    useRemoveOrgMemberMutation,
    type SupervisionTrainer,
} from "@nexia/shared";
import { assignableTrainers } from "@/components/organization/orgSupervisionList";
import { ORG_REMOVE_FAILED, orgRemovedLabel } from "@/components/organization/organizationPortalPresentation";
import { personLabel } from "@/components/organization/orgSupervisionCopy";
import { useToast } from "@/components/ui/feedback";
import { readOrgApiError } from "./useOrgGymForm";
import { useClientDestination } from "./useClientDestination";
import { useOrgCompany } from "./useOrgCompany";

function seatOf(trainer: SupervisionTrainer & { trainer_id: number }) {
    return {
        trainerId: trainer.trainer_id,
        label: personLabel(trainer.nombre, trainer.apellidos),
        accessAllGyms: trainer.access_all_gyms,
        gymIds: trainer.gym_ids,
    };
}

export function useOrgRemoveMember() {
    const { activeOrgId, org, orgRole, gymsQuery } = useOrgCompany();
    const actorUserId = useSelector(selectUser)?.id ?? null;
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const { showSuccess } = useToast();
    const [person, setPerson] = useState<SupervisionTrainer | null>(null);
    const trainersQuery = useGetOrgSupervisionTrainersQuery(
        { orgId: activeOrgId ?? 0, includeWithoutClients: true },
        { skip: !companyReady || person == null },
    );
    const preview = useGetMemberRemovalQuery(
        { orgId: activeOrgId ?? 0, userId: person?.user_id ?? 0 },
        { skip: !companyReady || person?.user_id == null },
    );
    const [remove, removeState] = useRemoveOrgMemberMutation();
    const soleGymId = org?.sole_active_gym_id ?? null;
    const removedTrainerId = person?.trainer_id ?? 0;
    const destinations = useMemo(() => {
        const homeGymIds = preview.data?.homeGymIds ?? [];
        const unavailable = new Map<number, string>();
        const options = assignableTrainers(trainersQuery.data ?? []).map((trainer) => {
            const seat = seatOf(trainer);
            const reason = removalDestinationReason(seat, homeGymIds, soleGymId, removedTrainerId);
            if (reason != null) unavailable.set(seat.trainerId, reason);
            return { value: seat.trainerId, label: seat.label };
        });
        return { options, unavailable };
    }, [preview.data, removedTrainerId, soleGymId, trainersQuery.data]);

    const destination = useClientDestination(activeOrgId, preview.data?.clientIds, destinations.options);

    const close = () => {
        destination.reset();
        setPerson(null);
        removeState.reset();
    };

    const submit = async () => {
        if (activeOrgId == null || person?.user_id == null || removeState.isLoading || !destination.ready) return;
        const chosen = destination.read();
        if (chosen == null) return;
        try {
            await remove({
                orgId: activeOrgId,
                userId: person.user_id,
                ...chosen,
            }).unwrap();
            close();
            showSuccess(orgRemovedLabel(personLabel(person.nombre, person.apellidos)));
        } catch {
            // The modal shows the API text, and the list what has been taken meanwhile.
            destination.handover.refresh();
        }
    };

    const failed = preview.isError ? preview.error : removeState.isError ? removeState.error : null;
    const canRemoveRow = useCallback(
        (trainer: SupervisionTrainer) =>
            memberCanBeRemoved(
                {
                    userId: actorUserId,
                    role: orgRole,
                    accessAllGyms: org?.access_all_gyms === true,
                    gymIds: (gymsQuery.data ?? []).map((gym) => gym.id),
                },
                {
                    userId: trainer.user_id,
                    role: trainer.role,
                    accessAllGyms: trainer.access_all_gyms,
                    gymIds: trainer.gym_ids,
                },
                org?.sole_active_gym_id ?? null,
            ),
        [actorUserId, gymsQuery.data, org, orgRole],
    );

    return {
        canRemove: orgRole === "org_owner" || orgRole === "org_manager",
        canRemoveRow,
        open: person != null,
        personName: person == null ? "" : personLabel(person.nombre, person.apellidos),
        destination,
        gymNames: preview.data?.gymsWithoutCenterLead ?? [],
        options: destinations.options,
        unavailable: destinations.unavailable,
        loading: person != null && (preview.isLoading || preview.isFetching),
        sending: removeState.isLoading,
        error: failed != null ? readOrgApiError(failed, ORG_REMOVE_FAILED) : null,
        openRemove: (trainer: SupervisionTrainer) => {
            if (trainer.user_id == null) return;
            removeState.reset();
            destination.reset();
            setPerson(trainer);
        },
        close,
        submit,
    };
}
