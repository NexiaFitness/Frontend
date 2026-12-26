/**
 * ClientPlanSessionCounterGrid.tsx — Cifras de sesiones del plan activo.
 * Contexto: panel de resumen en Sesiones. Saltadas y modificadas aparecen si hay alguna.
 * Notas de mantenimiento: el recuento vive en clientPlanSessionCounters.ts.
 * El nombre no coincide en mayúsculas con ese archivo: Windows no distingue casing.
 * @author Frontend Team
 * @since 2026-12-25
 */

import React from "react";
import { Activity, CheckCircle2, Clock, XCircle } from "lucide-react";
import type { PlanSessionCounters } from "./clientPlanSessionCounters";

export interface ClientPlanSessionCounterGridProps {
    counters: PlanSessionCounters;
}

export const ClientPlanSessionCounterGrid: React.FC<ClientPlanSessionCounterGridProps> = ({
    counters,
}) => (
    <div className="space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Sesiones del plan
        </p>
        <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 rounded-md bg-primary/5 px-3 py-2">
                <Activity className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                <div>
                    <p className="text-lg font-bold leading-none text-foreground">{counters.total}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">Total</p>
                </div>
            </div>
            <div className="flex items-center gap-2 rounded-md bg-success/5 px-3 py-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden />
                <div>
                    <p className="text-lg font-bold leading-none text-foreground">
                        {counters.completed}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">Completadas</p>
                </div>
            </div>
            <div className="flex items-center gap-2 rounded-md bg-warning/5 px-3 py-2">
                <Clock className="h-4 w-4 shrink-0 text-warning" aria-hidden />
                <div>
                    <p className="text-lg font-bold leading-none text-foreground">{counters.planned}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">Planificadas</p>
                </div>
            </div>
            <div className="flex items-center gap-2 rounded-md bg-destructive/5 px-3 py-2">
                <XCircle className="h-4 w-4 shrink-0 text-destructive" aria-hidden />
                <div>
                    <p className="text-lg font-bold leading-none text-foreground">
                        {counters.cancelled}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">Canceladas</p>
                </div>
            </div>
            {counters.skipped > 0 ? (
                <div className="flex items-center gap-2 rounded-md bg-muted/40 px-3 py-2">
                    <div>
                        <p className="text-lg font-bold leading-none text-foreground">
                            {counters.skipped}
                        </p>
                        <p className="mt-0.5 text-[10px] text-muted-foreground">Saltadas</p>
                    </div>
                </div>
            ) : null}
            {counters.modified > 0 ? (
                <div className="flex items-center gap-2 rounded-md bg-primary/5 px-3 py-2">
                    <div>
                        <p className="text-lg font-bold leading-none text-foreground">
                            {counters.modified}
                        </p>
                        <p className="mt-0.5 text-[10px] text-muted-foreground">Modificadas</p>
                    </div>
                </div>
            ) : null}
        </div>
    </div>
);
