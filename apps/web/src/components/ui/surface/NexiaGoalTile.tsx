/**
 * NexiaGoalTile.tsx — Celda de objetivo: se rellena al avanzar, verde al cumplirse, ámbar si se pasa.
 *
 * Contexto: única receta de «hecho» de la plataforma (fondo verde semitransparente, borde vivo,
 * sin brillo). Con `check` enseña un círculo vacío si falta y un tick verde si está.
 * Notas de mantenimiento: es informativa. Sin clic, sin hover y sin cursor de mano; si algún día
 * hace falta pulsarla, que sea otro componente. El estado va también en texto oculto, no solo en
 * color. Se pinta como `li`: va dentro de una lista.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import React from "react";
import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    NEXIA_GOAL_TILE_BODY,
    NEXIA_GOAL_TILE_CHECK,
    NEXIA_GOAL_TILE_FILL,
    NEXIA_GOAL_TILE_LABEL,
    NEXIA_GOAL_TILE_ROW,
    NEXIA_GOAL_TILE_VALUE,
    nexiaGoalTileClass,
    nexiaGoalTileNoteClass,
    nexiaGoalTileToneClass,
    type NexiaGoalTileState,
} from "./nexiaGoalTilePresentation";

export interface NexiaGoalTileProps {
    label: string;
    state: NexiaGoalTileState;
    /** Lo que oye un lector de pantalla: «hecho», «falta», «2 de 3 series». */
    statusText: string;
    check?: boolean;
    /** Cifra a la derecha, p. ej. «2/3». */
    value?: string;
    /** 0–100. Solo se ve mientras está pendiente. */
    fillPct?: number;
    /** Aviso corto bajo el nombre. */
    note?: string | null;
}

export const NexiaGoalTile: React.FC<NexiaGoalTileProps> = ({
    label,
    state,
    statusText,
    check = false,
    value,
    fillPct = 0,
    note,
}) => (
    <li className={nexiaGoalTileClass(state)}>
        {state === "pending" && fillPct > 0 ? (
            <span className={NEXIA_GOAL_TILE_FILL} style={{ width: `${fillPct}%` }} aria-hidden />
        ) : null}
        {check ? (
            <span className={cn(NEXIA_GOAL_TILE_CHECK, nexiaGoalTileToneClass(state))} aria-hidden>
                {state === "pending" ? <Circle className="size-3.5" /> : <Check className="size-4" />}
            </span>
        ) : null}
        <span className={NEXIA_GOAL_TILE_BODY}>
            <span className={NEXIA_GOAL_TILE_ROW}>
                <span className={NEXIA_GOAL_TILE_LABEL}>{label}</span>
                {value ? (
                    <span className={cn(NEXIA_GOAL_TILE_VALUE, nexiaGoalTileToneClass(state))} aria-hidden>
                        {value}
                    </span>
                ) : null}
                <span className="sr-only">{`: ${statusText}`}</span>
            </span>
            {note ? <span className={nexiaGoalTileNoteClass(state)}>{note}</span> : null}
        </span>
    </li>
);
