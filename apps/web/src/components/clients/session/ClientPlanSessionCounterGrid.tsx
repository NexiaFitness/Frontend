/**
 * ClientPlanSessionCounterGrid.tsx — Cifras de sesiones del plan activo.
 * Contexto: panel de resumen en Sesiones. El total va arriba y debajo los cuatro estados
 * de los filtros, en su mismo orden. Los poco frecuentes aparecen si hay alguna sesión.
 * Notas de mantenimiento: el recuento vive en clientPlanSessionCounters.ts y los colores
 * son los de la etiqueta de estado.
 * El nombre no coincide en mayúsculas con ese archivo: Windows no distingue casing.
 * @author Frontend Team
 * @since 2026-12-25
 */

import React from "react";
import {
    Activity,
    Archive,
    CheckCircle2,
    Clock,
    PencilLine,
    PlayCircle,
    SkipForward,
    XCircle,
    type LucideIcon,
} from "lucide-react";
import type { TrainingSessionDisplayStatus } from "@nexia/shared";
import { cn } from "@/lib/utils";
import type { PlanSessionCounters } from "./clientPlanSessionCounters";

export interface ClientPlanSessionCounterGridProps {
    counters: PlanSessionCounters;
}

interface CounterBoxProps {
    icon: LucideIcon;
    label: string;
    value: number;
    surface: string;
    iconClass: string;
    className?: string;
}

interface StatusBox extends Omit<CounterBoxProps, "value" | "className"> {
    status: TrainingSessionDisplayStatus;
    /** Solo se enseña si hay alguna. */
    optional?: boolean;
}

const QUIET = { surface: "bg-muted/40", iconClass: "text-muted-foreground" };
const PRIMARY = { surface: "bg-primary/5", iconClass: "text-primary" };

const STATUS_BOXES: readonly StatusBox[] = [
    { status: "planned", label: "Planificadas", icon: Clock, ...PRIMARY },
    {
        status: "started",
        label: "Empezadas",
        icon: PlayCircle,
        surface: "bg-warning/5",
        iconClass: "text-warning",
    },
    {
        status: "completed",
        label: "Completadas",
        icon: CheckCircle2,
        surface: "bg-success/5",
        iconClass: "text-success",
    },
    {
        status: "cancelled",
        label: "Canceladas",
        icon: XCircle,
        surface: "bg-destructive/5",
        iconClass: "text-destructive",
    },
    { status: "skipped", label: "Saltadas", icon: SkipForward, optional: true, ...QUIET },
    { status: "modified", label: "Modificadas", icon: PencilLine, optional: true, ...PRIMARY },
    { status: "archived", label: "Archivadas", icon: Archive, optional: true, ...QUIET },
];

const CounterBox: React.FC<CounterBoxProps> = ({
    icon: Icon,
    label,
    value,
    surface,
    iconClass,
    className,
}) => (
    <div className={cn("flex items-center gap-2 rounded-md px-3 py-2", surface, className)}>
        <Icon className={cn("h-4 w-4 shrink-0", iconClass)} aria-hidden />
        <div>
            <p className="text-lg font-bold leading-none tabular-nums text-foreground">{value}</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">{label}</p>
        </div>
    </div>
);

export const ClientPlanSessionCounterGrid: React.FC<ClientPlanSessionCounterGridProps> = ({
    counters,
}) => (
    <div className="space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Sesiones del plan
        </p>
        <div className="grid grid-cols-2 gap-2">
            <CounterBox
                icon={Activity}
                label="Total"
                value={counters.total}
                className="col-span-2"
                {...QUIET}
            />
            {STATUS_BOXES.filter((box) => !box.optional || counters[box.status] > 0).map(
                ({ status, label, icon, surface, iconClass }) => (
                    <CounterBox
                        key={status}
                        icon={icon}
                        label={label}
                        value={counters[status]}
                        surface={surface}
                        iconClass={iconClass}
                    />
                ),
            )}
        </div>
    </div>
);
