/**
 * NexiaEmptyState.tsx — Vacío genérico sobre cristal y rim.
 * Contexto: F1-UI0. P5b lo usa cuando una lista o una cola no tienen filas. La acción es un nodo: el botón y su jerarquía los decide la pantalla.
 * Notas de mantenimiento: no lleva ilustración ni presets del atleta. `compact` reduce el aire para un bloque dentro de la página.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { cn } from "@/lib/utils";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    NEXIA_EMPTY_STATE,
    NEXIA_EMPTY_STATE_ACTION,
    NEXIA_EMPTY_STATE_COMPACT,
    NEXIA_EMPTY_STATE_DESCRIPTION,
    NEXIA_EMPTY_STATE_TITLE,
} from "./nexiaEmptyStatePresentation";

export interface NexiaEmptyStateProps {
    title: string;
    description?: string;
    action?: React.ReactNode;
    density?: "default" | "compact";
    className?: string;
}

export const NexiaEmptyState: React.FC<NexiaEmptyStateProps> = ({
    title,
    description,
    action,
    density = "default",
    className,
}) => (
    <div className={cn(density === "compact" ? NEXIA_EMPTY_STATE_COMPACT : NEXIA_EMPTY_STATE, className)}>
        <NexiaGlassAccentRim />
        <h3 className={NEXIA_EMPTY_STATE_TITLE}>{title}</h3>
        {description ? <p className={NEXIA_EMPTY_STATE_DESCRIPTION}>{description}</p> : null}
        {action ? <div className={NEXIA_EMPTY_STATE_ACTION}>{action}</div> : null}
    </div>
);
