/**
 * TrainerHomeCard.tsx — Tarjeta del Inicio: título a la izquierda, salidas a la derecha.
 * Contexto: Atención, Hoy, Mis clientes, Actividad y Facturación comparten cabecera y cristal.
 * Notas de mantenimiento: no fija altura. Quien necesite otra cosa la pasa en `className`.
 * @author Frontend Team
 * @since 2026-12-26
 */

import React, { useId } from "react";
import { Link } from "react-router-dom";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { cn } from "@/lib/utils";
import {
    TRAINER_HOME_CARD,
    TRAINER_HOME_CARD_ACTIONS,
    TRAINER_HOME_CARD_HEADER,
    TRAINER_HOME_CARD_HEADING,
    TRAINER_HOME_CARD_TITLE,
    TRAINER_HOME_COPY,
    TRAINER_HOME_COUNT,
    TRAINER_HOME_COUNT_BASE,
    TRAINER_HOME_LINK,
    TRAINER_HOME_NOTE_ROW,
} from "@/components/dashboard/trainer/trainerHomePresentation";

interface TrainerHomeCardProps {
    title: string;
    icon?: React.ReactNode;
    count?: number;
    countTone?: keyof typeof TRAINER_HOME_COUNT;
    actions?: React.ReactNode;
    className?: string;
    children: React.ReactNode;
}

export const TrainerHomeCard: React.FC<TrainerHomeCardProps> = ({
    title,
    icon,
    count,
    countTone = "primary",
    actions,
    className,
    children,
}) => {
    const titleId = useId();

    return (
        <section className={cn(TRAINER_HOME_CARD, className)} aria-labelledby={titleId}>
            <NexiaGlassAccentRim />
            <div className={TRAINER_HOME_CARD_HEADER}>
                <div className={TRAINER_HOME_CARD_HEADING}>
                    {icon}
                    <h2 id={titleId} className={TRAINER_HOME_CARD_TITLE}>
                        {title}
                    </h2>
                    {count != null ? (
                        <span className={cn(TRAINER_HOME_COUNT_BASE, TRAINER_HOME_COUNT[countTone])}>{count}</span>
                    ) : null}
                </div>
                {actions ? <div className={TRAINER_HOME_CARD_ACTIONS}>{actions}</div> : null}
            </div>
            {children}
        </section>
    );
};

export const TrainerHomeLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
    <Link to={to} className={TRAINER_HOME_LINK}>
        {children}
    </Link>
);

/** Un fallo se dice y se puede reintentar: nunca se lee como «no hay nada». */
export const TrainerHomeError: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
    <div role="alert" className={TRAINER_HOME_NOTE_ROW}>
        <p>{message}</p>
        <button type="button" className={TRAINER_HOME_LINK} onClick={onRetry}>
            {TRAINER_HOME_COPY.retry}
        </button>
    </div>
);
