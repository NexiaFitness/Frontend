/**
 * useOrgStopCoaching.ts — Abre dejar de entrenar y llama al acto único.
 * Contexto: F1-FICHA-CONTEXTO. El destino es el de la baja. El puesto sigue.
 * Notas de mantenimiento: el texto de error es el de la API.
 * @author Frontend Team
 * @since 2026-12-04
 */

import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
    COACHING_STOP_SELF,
    removalDestinationReason,
    selectUser,
    useGetOrgSupervisionTrainersQuery,
    useGetStopCoachingQuery,
    useStopOrgCoachingMutation,
    type SupervisionTrainer,
} from "@nexia/shared";
import type { RootState } from "@nexia/shared/store";
import { assignableTrainers } from "@/components/organization/orgSupervisionList";
import { ORG_COACHING_STOPPED, ORG_COACHING_STOP_FAILED } from "@/components/organization/organizationPortalPresentation";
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

export function useOrgStopCoaching() {
    const userId = useSelector((state: RootState) => selectUser(state)?.id ?? null);
    const { activeOrgId, org } = useOrgCompany();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const { showSuccess } = useToast();
    const [open, setOpen] = useState(false);
    const trainersQuery = useGetOrgSupervisionTrainersQuery(
        { orgId: activeOrgId ?? 0, includeWithoutClients: true },
        { skip: !companyReady || !open },
    );
    const preview = useGetStopCoachingQuery(activeOrgId ?? 0, { skip: !companyReady || !open });
    const [stop, stopState] = useStopOrgCoachingMutation();
    const soleGymId = org?.sole_active_gym_id ?? null;
    const ownTrainerId =
        (trainersQuery.data ?? []).find((trainer) => trainer.user_id === userId)?.trainer_id ?? 0;
    const destinations = useMemo(() => {
        const homeGymIds = preview.data?.homeGymIds ?? [];
        const unavailable = new Map<number, string>();
        const options = assignableTrainers(trainersQuery.data ?? []).map((trainer) => {
            const seat = seatOf(trainer);
            const reason = removalDestinationReason(
                seat,
                homeGymIds,
                soleGymId,
                ownTrainerId,
                COACHING_STOP_SELF,
            );
            if (reason != null) unavailable.set(seat.trainerId, reason);
            return { value: seat.trainerId, label: seat.label };
        });
        return { options, unavailable };
    }, [ownTrainerId, preview.data, soleGymId, trainersQuery.data]);

    const destination = useClientDestination(activeOrgId, preview.data?.clientIds, destinations.options);

    const close = () => {
        destination.reset();
        setOpen(false);
        stopState.reset();
    };

    const submit = async () => {
        if (activeOrgId == null || stopState.isLoading || !destination.ready) return;
        const chosen = destination.read();
        if (chosen == null) return;
        try {
            await stop({
                orgId: activeOrgId,
                ...chosen,
            }).unwrap();
            close();
            showSuccess(ORG_COACHING_STOPPED);
        } catch {
            // The modal shows the API text, and the list what has been taken meanwhile.
            destination.handover.refresh();
        }
    };

    const failed = preview.isError ? preview.error : stopState.isError ? stopState.error : null;

    return {
        open,
        destination,
        options: destinations.options,
        unavailable: destinations.unavailable,
        loading: open && (preview.isLoading || preview.isFetching),
        sending: stopState.isLoading,
        error: failed != null ? readOrgApiError(failed, ORG_COACHING_STOP_FAILED) : null,
        openStop: () => {
            stopState.reset();
            destination.reset();
            setOpen(true);
        },
        close,
        submit,
    };
}
