/**
 * TrainerDashboardWidgetFooter.tsx — Pie de card del Inicio entrenador.
 *
 * Filas de salida a ancho completo: texto y chevron. Navegación interna o
 * desplegable de la misma card. Tokens en trainerDashboardPresentation.ts.
 *
 * @author Frontend Team
 * @since v1.0.0
 */

import React from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    TRAINER_DASHBOARD_WIDGET_FOOTER,
    TRAINER_DASHBOARD_WIDGET_FOOTER_ICON,
    TRAINER_DASHBOARD_WIDGET_FOOTER_ROW,
    TRAINER_DASHBOARD_WIDGET_FOOTER_ROW_SPLIT,
} from "@/components/dashboard/trainer/trainerDashboardPresentation";

export type TrainerDashboardWidgetFooterKind = "navigate" | "expand";

export interface TrainerDashboardWidgetFooterItem {
    id: string;
    label: string;
    onClick: () => void;
    kind?: TrainerDashboardWidgetFooterKind;
}

interface TrainerDashboardWidgetFooterProps {
    items: TrainerDashboardWidgetFooterItem[];
}

export const TrainerDashboardWidgetFooter: React.FC<TrainerDashboardWidgetFooterProps> = ({
    items,
}) => {
    if (items.length === 0) {
        return null;
    }

    return (
        <div className={TRAINER_DASHBOARD_WIDGET_FOOTER}>
            {items.map((item, index) => {
                const isExpand = item.kind === "expand";
                const Icon = isExpand ? ChevronDown : ChevronRight;
                return (
                    <button
                        key={item.id}
                        type="button"
                        className={cn(
                            TRAINER_DASHBOARD_WIDGET_FOOTER_ROW,
                            index < items.length - 1 && TRAINER_DASHBOARD_WIDGET_FOOTER_ROW_SPLIT,
                        )}
                        onClick={item.onClick}
                        aria-expanded={isExpand ? false : undefined}
                    >
                        <span>{item.label}</span>
                        <Icon className={TRAINER_DASHBOARD_WIDGET_FOOTER_ICON} aria-hidden />
                    </button>
                );
            })}
        </div>
    );
};
