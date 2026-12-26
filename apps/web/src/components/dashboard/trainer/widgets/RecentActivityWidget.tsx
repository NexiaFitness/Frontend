/**
 * RecentActivityWidget.tsx — Actividad reciente: la tarjeta elástica del Inicio.
 * Contexto: desde md llena el alto que dejan Hoy y Mis clientes, y desplaza el resto dentro.
 * Bajo md enseña tres y «Ver más».
 * Notas de mantenimiento: con pocas filas mide lo que su contenido; no se infla para cuadrar.
 * El tiempo relativo avanza con useCurrentTime, el mismo reloj de Hoy.
 * @author Frontend Team
 * @since v6.2.0
 */

import React, { useState } from "react";
import { useCurrentTime } from "@nexia/shared";
import type { RecentActivityItem } from "@nexia/shared/types/client";
import { useOpenClientFile } from "@/hooks/useClientFileNavigate";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useTrainerRecentActivity } from "@/hooks/trainer/useTrainerRecentActivity";
import { getTrainerActivityIcon } from "@/lib/trainerActivityIcons";
import { cn } from "@/lib/utils";
import { TRAINER_DASHBOARD_COPY } from "@/components/dashboard/trainer/trainerDashboardPresentation";
import {
    TRAINER_HOME_ACTIVITY_ACTOR,
    TRAINER_HOME_ACTIVITY_EXPANDED,
    TRAINER_HOME_ACTIVITY_MORE,
    TRAINER_HOME_ACTIVITY_PREVIEW,
    TRAINER_HOME_ACTIVITY_TEXT,
    TRAINER_HOME_ACTIVITY_TIME,
    TRAINER_HOME_CARD_ELASTIC,
    TRAINER_HOME_COPY,
    TRAINER_HOME_ELASTIC_MIN_ROWS,
    TRAINER_HOME_LIST,
    TRAINER_HOME_LIST_ENTRY,
    TRAINER_HOME_LIST_SCROLL,
    TRAINER_HOME_NOTE,
    TRAINER_HOME_ROW,
    TRAINER_HOME_SKELETON_ROW,
    trainerHomeActivityTone,
} from "@/components/dashboard/trainer/trainerHomePresentation";
import { TrainerHomeCard, TrainerHomeError } from "./TrainerHomeCard";

function elapsed(timestamp: string, now: Date): string {
    const minutes = Math.floor((now.getTime() - new Date(timestamp).getTime()) / 60_000);
    if (minutes < 1) return "Ahora";
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} h`;
    return `${Math.floor(hours / 24)} d`;
}

function activityHref(item: RecentActivityItem): string | null {
    if (!item.client_id) return null;
    return item.session_id
        ? `/dashboard/clients/${item.client_id}?tab=sessions&sessionId=${item.session_id}`
        : `/dashboard/clients/${item.client_id}`;
}

const ActivityRow: React.FC<{
    item: RecentActivityItem;
    now: Date;
    onOpen: (href: string) => void;
}> = ({ item, now, onOpen }) => {
    const href = activityHref(item);
    const content = (
        <>
            <span className={trainerHomeActivityTone(item.type)}>{getTrainerActivityIcon(item.type)}</span>
            <span className={TRAINER_HOME_ACTIVITY_TEXT}>
                <span className={TRAINER_HOME_ACTIVITY_ACTOR}>{item.actor_name}</span> {item.description}
            </span>
            <span className={TRAINER_HOME_ACTIVITY_TIME}>{elapsed(item.timestamp, now)}</span>
        </>
    );

    if (!href) return <div className={TRAINER_HOME_ROW}>{content}</div>;
    return (
        <button type="button" className={TRAINER_HOME_ROW} onClick={() => onOpen(href)}>
            {content}
        </button>
    );
};

export const RecentActivityWidget: React.FC = () => {
    const openClientFile = useOpenClientFile();
    const isMd = useMediaQuery("(min-width: 768px)");
    const [expanded, setExpanded] = useState(false);
    const { items, isLoading, isError, refetch } = useTrainerRecentActivity();
    const now = useCurrentTime();

    const limit = expanded ? TRAINER_HOME_ACTIVITY_EXPANDED : TRAINER_HOME_ACTIVITY_PREVIEW;
    const visible = isMd ? items : items.slice(0, limit);
    const canExpand = !isMd && !expanded && items.length > TRAINER_HOME_ACTIVITY_PREVIEW;
    const isElastic = isMd && items.length >= TRAINER_HOME_ELASTIC_MIN_ROWS;

    const renderActivity = () => {
        if (isError) return <TrainerHomeError message={TRAINER_HOME_COPY.activityError} onRetry={refetch} />;
        if (isLoading) {
            return (
                <div aria-hidden>
                    <div className={TRAINER_HOME_SKELETON_ROW} />
                    <div className={TRAINER_HOME_SKELETON_ROW} />
                    <div className={TRAINER_HOME_SKELETON_ROW} />
                </div>
            );
        }
        if (items.length === 0) return <p className={TRAINER_HOME_NOTE}>{TRAINER_DASHBOARD_COPY.noActivity}</p>;
        return (
            <>
                <ul className={cn(TRAINER_HOME_LIST, isElastic && TRAINER_HOME_LIST_SCROLL)}>
                    {visible.map((item) => (
                        <li key={item.id} className={cn("shrink-0", TRAINER_HOME_LIST_ENTRY)}>
                            <ActivityRow item={item} now={now} onOpen={openClientFile} />
                        </li>
                    ))}
                </ul>
                {canExpand ? (
                    <button type="button" className={TRAINER_HOME_ACTIVITY_MORE} onClick={() => setExpanded(true)}>
                        {TRAINER_DASHBOARD_COPY.viewMoreActivity}
                    </button>
                ) : null}
            </>
        );
    };

    return (
        <TrainerHomeCard
            title={TRAINER_DASHBOARD_COPY.activityTitle}
            className={cn(isElastic && TRAINER_HOME_CARD_ELASTIC)}
        >
            {renderActivity()}
        </TrainerHomeCard>
    );
};
