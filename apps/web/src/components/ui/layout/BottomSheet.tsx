/**
 * BottomSheet.tsx — Panel deslizante desde abajo (portal atleta móvil).
 * Contexto: UX-FE-01, patrón SidePanel (backdrop, ESC, a11y).
 * Notas de mantenimiento: se pinta en el body: un padre que desenfoca o se transforma la encerraría.
 * Contratos: DESIGN_MOBILE §3.5, §6.7, agent.md
 *
 * @author Frontend Team
 * @since 2026-10-06
 */

import React, { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { useDialogLayer } from "@/hooks/ui/useDialogLayer";
import { NEXIA_SCROLLBAR } from "@/components/ui/layout/scrollPresentation";
import {
    NEXIA_DIVIDER_GLOW,
    NEXIA_DIVIDER_GLOW_BAND,
} from "@/components/ui/surface/nexiaDividerPresentation";
import {
    NEXIA_LAYER_BACKDROP,
    NEXIA_LAYER_FOOTER,
    NEXIA_LAYER_HANDLE,
    NEXIA_LAYER_SHEET_RADIUS,
    NEXIA_LAYER_SHEET_SHADOW,
    NEXIA_LAYER_SURFACE,
} from "@/components/ui/surface/layerPresentation";

export interface BottomSheetProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    /** id del subtítulo (a11y: aria-describedby en CTAs del footer) */
    subtitleId?: string;
    children: React.ReactNode;
    /** Pie fijo con blur — CTA separado del scroll */
    footer?: React.ReactNode;
}

const SHEET_MOTION =
    "animate-in slide-in-from-bottom fade-in duration-300 motion-reduce:animate-none [animation-timing-function:cubic-bezier(0.32,0.72,0,1)]";

const BACKDROP_MOTION =
    "animate-in fade-in duration-300 motion-reduce:animate-none";

export const BottomSheet: React.FC<BottomSheetProps> = ({
    isOpen,
    onClose,
    title,
    subtitle,
    subtitleId: subtitleIdProp,
    children,
    footer,
}) => {
    const titleId = useId();
    const autoSubtitleId = useId();
    const subtitleId = subtitleIdProp ?? autoSubtitleId;
    const sheetRef = useRef<HTMLDivElement>(null);
    useDialogLayer(sheetRef, { isOpen, onClose });

    if (!isOpen) return null;

    return createPortal(
        <>
            <div
                className={cn("fixed inset-0 z-50", NEXIA_LAYER_BACKDROP, BACKDROP_MOTION)}
                onClick={onClose}
                aria-hidden="true"
            />
            <div
                ref={sheetRef}
                tabIndex={-1}
                className={cn(
                    "fixed inset-x-0 bottom-0 z-50 flex max-h-[88vh] flex-col",
                    "border-t",
                    NEXIA_LAYER_SHEET_RADIUS,
                    NEXIA_LAYER_SURFACE,
                    NEXIA_LAYER_SHEET_SHADOW,
                    SHEET_MOTION
                )}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={subtitle ? subtitleId : undefined}
            >
                <div className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden rounded-t-[1.35rem]">
                    <div className={NEXIA_DIVIDER_GLOW_BAND} aria-hidden />
                    <div className={cn("absolute inset-x-3 top-0", NEXIA_DIVIDER_GLOW)} aria-hidden />
                </div>

                <div className="flex shrink-0 flex-col items-center px-5 pb-3 pt-3">
                    <div className={cn(NEXIA_LAYER_HANDLE, "mb-3")} aria-hidden />
                    <div className="w-full space-y-1">
                        <h2
                            id={titleId}
                            className="text-base font-semibold tracking-tight text-foreground"
                        >
                            {title}
                        </h2>
                        {subtitle && (
                            <p id={subtitleId} className="text-sm text-muted-foreground">
                                {subtitle}
                            </p>
                        )}
                    </div>
                </div>

                <div
                    className={cn(
                        "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5",
                        NEXIA_SCROLLBAR,
                        footer ? "pb-3" : "pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
                    )}
                >
                    {children}
                </div>

                {footer && (
                    <div
                        className={cn(
                            NEXIA_LAYER_FOOTER,
                            "relative px-5 pt-4",
                            "pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
                        )}
                    >
                        <div
                            className="pointer-events-none absolute -top-6 inset-x-0 h-6 bg-gradient-to-t from-background/80 to-transparent"
                            aria-hidden
                        />
                        {footer}
                    </div>
                )}
            </div>
        </>,
        document.body,
    );
};
