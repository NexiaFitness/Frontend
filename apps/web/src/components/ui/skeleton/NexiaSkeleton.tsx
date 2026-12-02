/**
 * NexiaSkeleton.tsx — Esqueleto genérico: línea, bloque, fila y tarjeta.
 * Contexto: F1-UI0. P5b compone con estas piezas la carga de indicadores, cola y listados.
 * Notas de mantenimiento: cada pieza es aria-hidden. Quien carga la página anuncia el estado por su cuenta. No sustituye a AthletePageSkeleton.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { cn } from "@/lib/utils";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    NEXIA_SKELETON_BLOCK,
    NEXIA_SKELETON_CARD,
    NEXIA_SKELETON_LINE,
    NEXIA_SKELETON_ROW,
} from "./skeletonPresentation";

interface NexiaSkeletonPartProps {
    className?: string;
}

export const NexiaSkeletonLine: React.FC<NexiaSkeletonPartProps> = ({ className }) => (
    <div
        aria-hidden="true"
        data-nexia-skeleton="line"
        className={cn(NEXIA_SKELETON_LINE, className)}
    />
);

export const NexiaSkeletonBlock: React.FC<NexiaSkeletonPartProps> = ({ className }) => (
    <div
        aria-hidden="true"
        data-nexia-skeleton="block"
        className={cn(NEXIA_SKELETON_BLOCK, className)}
    />
);

export const NexiaSkeletonRow: React.FC<NexiaSkeletonPartProps> = ({ className }) => (
    <div
        aria-hidden="true"
        data-nexia-skeleton="row"
        className={cn(NEXIA_SKELETON_ROW, className)}
    />
);

export const NexiaSkeletonCard: React.FC<NexiaSkeletonPartProps> = ({ className }) => (
    <div
        aria-hidden="true"
        data-nexia-skeleton="card"
        className={cn(NEXIA_SKELETON_CARD, className)}
    >
        <NexiaGlassAccentRim />
        <NexiaSkeletonLine className="w-24" />
        <NexiaSkeletonLine className="h-7 w-16" />
        <NexiaSkeletonLine className="w-32" />
    </div>
);
