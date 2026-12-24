/**
 * useOrgClientTransfer.ts — Elegir centro y, si hace falta, entrenador. Mover o reactivar.
 * Contexto: la misma decisión sirve para cambiar de centro y para volver de una baja.
 * Notas de mantenimiento: el entrenador elegido solo es para quien no conserva al suyo. Cada
 * elección lleva su X-Request-ID, así que repetir el envío no mueve dos veces.
 * @author Frontend Team
 * @since 9.1.0
 */

import { useMemo, useState } from "react";
import {
    planTransfer,
    useReactivateClientMutation,
    useTransferClientsMutation,
    type TransferPerson,
} from "@nexia/shared";
import {
    ORG_REACTIVATE_FAILED,
    ORG_TRANSFER_FAILED,
    ORG_TRANSFER_SEATS_FAILED,
    movedLabel,
    reactivatedLabel,
} from "@/components/organization/orgClientTransferCopy";
import { useToast } from "@/components/ui/feedback";
import { useAppointmentHandover } from "./useAppointmentHandover";
import { readInvitationError } from "./useOrgAthleteInvite";
import { useOrgCompany } from "./useOrgCompany";
import { useOrgTrainerSeats } from "./useOrgTrainerSeats";

export type OrgTransferKind = "transfer" | "reactivate";

interface TransferArg {
    kind: OrgTransferKind;
    people: TransferPerson[];
    onDone: () => void;
}

/** El centro del que salen todos, si es el mismo. */
function commonOrigin(people: readonly TransferPerson[]): number | null {
    const origins = new Set(people.map((person) => person.gymId));
    return origins.size === 1 ? (people[0]?.gymId ?? null) : null;
}

export function useOrgClientTransfer({ kind, people, onDone }: TransferArg) {
    const { gymsQuery } = useOrgCompany();
    const { activeOrgId, seats, soleGymId, ...seatsRead } = useOrgTrainerSeats();
    const { showSuccess } = useToast();
    const [pickedGym, setPickedGym] = useState<number | null>(null);
    const [pickedTrainer, setPickedTrainer] = useState<number | null>(null);
    const [requestId, setRequestId] = useState(() => crypto.randomUUID());
    const [error, setError] = useState<string | null>(null);
    const [transfer, transferState] = useTransferClientsMutation();
    const [reactivate, reactivateState] = useReactivateClientMutation();
    const sending = transferState.isLoading || reactivateState.isLoading;
    const comesBack = kind === "reactivate";
    const origin = commonOrigin(people);

    const allGyms = useMemo(() => gymsQuery.data ?? [], [gymsQuery.data]);
    const gyms = comesBack ? allGyms : allGyms.filter((gym) => gym.id !== origin);
    const home = allGyms.find((gym) => gym.id === origin) ?? null;
    const suggested = comesBack ? (home ?? gyms.find((gym) => gym.is_default) ?? null) : null;
    const gymId = pickedGym ?? suggested?.id ?? (gyms.length === 1 ? gyms[0].id : null);
    const gymName = gyms.find((gym) => gym.id === gymId)?.name ?? "";

    const named = useMemo(
        () =>
            people.map((person) => ({
                ...person,
                trainerName:
                    person.trainerName ?? seats.find((seat) => seat.trainerId === person.trainerId)?.label ?? null,
            })),
        [people, seats],
    );
    const plan = useMemo(
        () =>
            gymId == null || !seatsRead.isSuccess
                ? null
                : planTransfer(named, seats, gymId, soleGymId, comesBack),
        [comesBack, gymId, named, seats, seatsRead.isSuccess, soleGymId],
    );
    const needsTrainer = (plan?.needTrainer.length ?? 0) > 0;
    const trainers = plan?.trainers ?? [];
    const trainerId = needsTrainer
        ? (pickedTrainer ?? (trainers.length === 1 ? trainers[0].trainerId : null))
        : null;
    const moving = plan == null ? 0 : people.length - plan.already.length;
    const placed = moving > 0 && (!needsTrainer || trainerId != null);

    /** Al volver de una baja, también las citas de quien vuelve con su entrenador de antes. */
    const changing = comesBack ? people : (plan?.needTrainer ?? []);
    const handover = useAppointmentHandover({
        orgId: activeOrgId,
        clientIds: changing.map((person) => person.clientId),
        gymId,
        trainerId,
        active: placed,
    });
    const handoverName =
        trainers.find((seat) => seat.trainerId === trainerId)?.label ?? plan?.keep[0]?.trainerName ?? null;
    const ready = placed && handover.ready;

    const choose = (gym: number | null, trainer: number | null) => {
        setPickedGym(gym);
        setPickedTrainer(trainer);
        setRequestId(crypto.randomUUID());
        setError(null);
    };

    const submit = async () => {
        if (!ready || sending || activeOrgId == null || gymId == null) return;
        const sent = { orgId: activeOrgId, gymId, trainerId, requestId, appointments: handover.decisions };
        setError(null);
        try {
            if (comesBack) {
                await reactivate({ ...sent, clientId: people[0].clientId }).unwrap();
                showSuccess(reactivatedLabel(people[0].name));
            } else {
                const result = await transfer({
                    ...sent,
                    clientIds: people.map((person) => person.clientId),
                }).unwrap();
                showSuccess(movedLabel(result.moved, gymName, people.length === 1 ? people[0].name : null));
            }
            onDone();
        } catch (caught) {
            setError(readInvitationError(caught, comesBack ? ORG_REACTIVATE_FAILED : ORG_TRANSFER_FAILED));
            handover.refresh();
        }
    };

    return {
        gyms: gyms.map((gym) => ({ value: String(gym.id), label: gym.name })),
        gymId,
        gymName,
        originName: home?.name ?? null,
        plan,
        reading: gymId != null && !seatsRead.isSuccess && !seatsRead.isError,
        trainers: trainers.map((seat) => ({ value: String(seat.trainerId), label: seat.label })),
        trainerId,
        handover,
        handoverName,
        ready,
        sending,
        error: error ?? (seatsRead.isError ? ORG_TRANSFER_SEATS_FAILED : null),
        chooseGym: (value: string) => choose(Number(value), null),
        chooseTrainer: (value: string) => choose(gymId, Number(value)),
        submit,
    };
}
