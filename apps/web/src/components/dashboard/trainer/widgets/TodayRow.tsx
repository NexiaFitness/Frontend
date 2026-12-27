/**
 * TodayRow.tsx — Una fila de Hoy: hora, cliente, qué es y en qué estado está.
 * Contexto: sirve igual para una sesión de entrenamiento y para una cita.
 * Notas de mantenimiento: bajo lg el estado va en la línea de datos para que el nombre no se
 * parta. El check-in existe en toda TrainingSession, también sin plan.
 * @author Frontend Team
 * @since 2026-12-26
 */

import React from "react";
import { resolveTrainingSessionStatus, trainingSessionStatusLabel } from "@nexia/shared";
import type { TrainerTodayItem } from "@nexia/shared/utils/trainerTodayItems";
import { formatMinutesUntil, type TrainerTodayPhase } from "@nexia/shared/utils/trainerTodayTimeline";
import { appointmentClientLabel, scheduledSessionTypeLabel } from "@nexia/shared/types/scheduling";
import { ClientAvatar } from "@/components/ui/avatar";
import {
    scheduledSessionHour,
    scheduledSessionStatus,
} from "@/components/scheduling/scheduledSessionPresentation";
import { cn } from "@/lib/utils";
import type { TrainerClientName } from "@/hooks/trainer/useTrainerClientDirectory";
import {
    TRAINER_HOME_COPY,
    TRAINER_HOME_NEXT_WHILE_BUSY,
    TRAINER_HOME_PHASE,
    TRAINER_HOME_ROW_BODY,
    TRAINER_HOME_ROW_META,
    TRAINER_HOME_ROW_NAME,
    TRAINER_HOME_STATUS_TAG,
    TRAINER_HOME_STATUS_TAG_BASE,
    TRAINER_HOME_STATUS_TEXT,
    TRAINER_HOME_TIME,
    TRAINER_HOME_TIME_NONE,
    trainerHomeSessionKindLabel,
    trainerHomeStatusTone,
} from "@/components/dashboard/trainer/trainerHomePresentation";

interface TodayRowProps {
    item: TrainerTodayItem;
    phase: TrainerTodayPhase | "done";
    minutesUntil?: number | null;
    /** Hay otra en curso: esta no se destaca aunque sea la siguiente. */
    isBusy?: boolean;
    client: TrainerClientName | undefined;
    onOpen: () => void;
    children?: React.ReactNode;
}

interface RowText {
    clientId: number;
    name: string;
    time: string | null;
    details: string[];
    status: string;
    statusLabel: string;
}

function rowText(item: TrainerTodayItem, client: TrainerClientName | undefined): RowText {
    if (item.kind === "appointment") {
        const { appointment } = item;
        return {
            clientId: appointment.client_id,
            name: appointmentClientLabel(appointment),
            time: scheduledSessionHour(appointment),
            details: [scheduledSessionTypeLabel(appointment.session_type)],
            status: appointment.status,
            statusLabel: scheduledSessionStatus(appointment.status).label,
        };
    }

    const { session } = item;
    const directoryName = client ? `${client.nombre} ${client.apellidos}`.trim() : `Cliente #${session.client_id}`;
    return {
        clientId: session.client_id,
        name: session.client_name?.trim() || directoryName,
        time: session.session_time?.slice(0, 5) ?? null,
        details: [
            trainerHomeSessionKindLabel(session),
            ...(session.planned_duration == null ? [] : [`${session.planned_duration} min`]),
        ],
        status: resolveTrainingSessionStatus(session),
        statusLabel: trainingSessionStatusLabel(session),
    };
}

function phaseLabel(phase: TodayRowProps["phase"], minutesUntil: number | null | undefined): string[] {
    if (phase === "current") return [TRAINER_HOME_COPY.current];
    if (phase === "overdue") return [TRAINER_HOME_COPY.overdue];
    if (phase === "next" && minutesUntil != null) return [formatMinutesUntil(minutesUntil)];
    return [];
}

export const TodayRow: React.FC<TodayRowProps> = ({
    item,
    phase,
    minutesUntil,
    isBusy = false,
    client,
    onOpen,
    children,
}) => {
    const text = rowText(item, client);
    const look = phase === "next" && isBusy ? TRAINER_HOME_NEXT_WHILE_BUSY : TRAINER_HOME_PHASE[phase];
    const tone = trainerHomeStatusTone(text.status);

    return (
        <li className={look.entry}>
            <button type="button" className={look.row} onClick={onOpen}>
                <span className={cn(TRAINER_HOME_TIME, look.time, text.time == null && TRAINER_HOME_TIME_NONE)}>
                    {text.time ?? TRAINER_HOME_COPY.noTime}
                </span>
                <ClientAvatar
                    clientId={text.clientId}
                    nombre={client?.nombre ?? text.name}
                    apellidos={client?.apellidos}
                    size="sm"
                />
                <span className={TRAINER_HOME_ROW_BODY}>
                    <span className={cn("block", TRAINER_HOME_ROW_NAME)}>{text.name}</span>
                    <span className={cn("block", TRAINER_HOME_ROW_META)}>
                        {[...phaseLabel(phase, minutesUntil), ...text.details].join(" · ")}
                        <span className={TRAINER_HOME_STATUS_TEXT[tone]}>{` · ${text.statusLabel}`}</span>
                    </span>
                    {children}
                </span>
                <span className={cn(TRAINER_HOME_STATUS_TAG_BASE, TRAINER_HOME_STATUS_TAG[tone])}>
                    {text.statusLabel}
                </span>
            </button>
        </li>
    );
};
