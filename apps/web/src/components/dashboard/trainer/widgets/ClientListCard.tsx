/**
 * ClientListCard.tsx — Una fila de Mis clientes: plan, adherencia y satisfacción.
 * Contexto: Inicio del entrenador.
 * Notas de mantenimiento: sin adherencia calculada se dice «Sin datos». Un 0 % se leería como
 * que el cliente no cumple.
 * @author Frontend Team
 * @since v6.2.0
 */

import React from "react";
import type { ClientListItem } from "@nexia/shared/types/client";
import {
    getClientAdherenceTooltip,
    getClientSatisfactionDisplay,
    getClientSatisfactionTrendDisplay,
} from "@nexia/shared";
import { ClientAvatar } from "@/components/ui/avatar";
import { HintTooltip } from "@/components/ui/feedback";
import { AdherenceBar, SatisfactionIcon, TrendIcon } from "@/components/ui/indicators";
import { cn } from "@/lib/utils";
import {
    TRAINER_HOME_ADHERENCE,
    TRAINER_HOME_ADHERENCE_NONE,
    TRAINER_HOME_ADHERENCE_VALUE,
    TRAINER_HOME_COPY,
    TRAINER_HOME_ROW,
    TRAINER_HOME_ROW_BODY,
    TRAINER_HOME_ROW_META,
    TRAINER_HOME_ROW_NAME,
} from "@/components/dashboard/trainer/trainerHomePresentation";

export interface ClientListCardProps {
    client: ClientListItem;
    onClick: () => void;
    hasRecentActivity?: boolean;
}

const Adherence: React.FC<{ percentage: number | null }> = ({ percentage }) => {
    if (percentage == null) {
        return <span className={TRAINER_HOME_ADHERENCE_NONE}>{TRAINER_HOME_COPY.noAdherence}</span>;
    }
    const value = Math.round(Math.min(100, Math.max(0, percentage)));
    return (
        <span className={TRAINER_HOME_ADHERENCE}>
            <span className={TRAINER_HOME_ADHERENCE_VALUE}>{`${value}\u00A0%`}</span>
            <AdherenceBar value={value} className="w-full" />
        </span>
    );
};

export const ClientListCard: React.FC<ClientListCardProps> = ({
    client,
    onClick,
    hasRecentActivity = false,
}) => {
    const satisfaction = getClientSatisfactionDisplay(client);
    const trend = getClientSatisfactionTrendDisplay(client);
    const fullName = [client.nombre, client.apellidos].filter(Boolean).join(" ") || "—";

    return (
        <button
            type="button"
            className={TRAINER_HOME_ROW}
            onClick={onClick}
            aria-label={`Ir al detalle de ${fullName}`}
        >
            <span className="relative shrink-0">
                <ClientAvatar
                    clientId={client.id}
                    nombre={client.nombre}
                    apellidos={client.apellidos}
                    size="sm"
                />
                {hasRecentActivity ? (
                    <span
                        className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-primary shadow-[0_0_8px] shadow-primary/50 ring-2 ring-card"
                        title="Actividad reciente"
                    />
                ) : null}
            </span>

            <span className={TRAINER_HOME_ROW_BODY}>
                <span className={cn("block", TRAINER_HOME_ROW_NAME)}>{fullName}</span>
                <span className={cn("block break-words", TRAINER_HOME_ROW_META)}>
                    {client.active_plan_name ?? TRAINER_HOME_COPY.noPlan}
                </span>
            </span>

            <HintTooltip label={getClientAdherenceTooltip(client.adherence_percentage)} align="end">
                <Adherence percentage={client.adherence_percentage} />
            </HintTooltip>

            <span className="flex shrink-0 items-center gap-2">
                {trend.trend != null && trend.tooltip != null ? (
                    <HintTooltip label={trend.tooltip} side="top" align="end">
                        <TrendIcon trend={trend.trend} />
                    </HintTooltip>
                ) : null}
                <HintTooltip label={satisfaction.tooltip} side="top" align="end">
                    <SatisfactionIcon
                        level={satisfaction.level ?? undefined}
                        unrated={satisfaction.unrated}
                        className="size-5"
                    />
                </HintTooltip>
            </span>
        </button>
    );
};
