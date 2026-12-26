/**
 * TrainerAgendaSkeleton.tsx — Carga de la agenda sin decir aún si hay citas.
 * Contexto: SchedulingPage mientras llegan la ficha, el mes o la próxima cita.
 * @author Frontend Team
 * @since 9.3.0
 */

import React from "react";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import {
    TRAINER_AGENDA_COPY,
    TRAINER_AGENDA_SKELETON,
    TRAINER_AGENDA_SKELETON_DAY,
    TRAINER_AGENDA_SKELETON_MONTH,
    TRAINER_AGENDA_SKELETON_SIDE,
} from "./trainerAgendaPresentation";

export const TrainerAgendaSkeleton: React.FC = () => (
    <div role="status" aria-label={TRAINER_AGENDA_COPY.loading} className={TRAINER_AGENDA_SKELETON}>
        <NexiaSkeletonCard className={TRAINER_AGENDA_SKELETON_DAY} />
        <NexiaSkeletonCard className={TRAINER_AGENDA_SKELETON_MONTH} />
        <NexiaSkeletonCard className={TRAINER_AGENDA_SKELETON_SIDE} />
    </div>
);
