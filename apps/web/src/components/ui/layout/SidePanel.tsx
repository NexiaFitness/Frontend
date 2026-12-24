/**
 * SidePanel.tsx — Panel lateral sobre la página; con cabecera propia, hoja inferior en móvil.
 * Contexto: detalle de algo sin salir de la lista. Con `header` pinta título, cerrar y pie fijo:
 * sube desde abajo en móvil y mide 420 px desde 768. Sin `header`, el contenido trae los suyos y
 * ocupa toda la pantalla hasta 1024.
 * Notas de mantenimiento: se pinta en el body: dentro de la barra superior, que desenfoca, quedaría
 * encerrado en ella. La superficie está en layerPresentation; teclado y foco, en
 * useDialogLayer. Un panel nuevo usa `header`.
 * @author Frontend Team
 * @since U4 paso 1.5
 */

import React, { useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDialogLayer } from "@/hooks/ui/useDialogLayer";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    NEXIA_LAYER_BACKDROP,
    NEXIA_LAYER_CLOSE,
    NEXIA_LAYER_FOOTER,
    NEXIA_LAYER_HANDLE,
    NEXIA_LAYER_SHEET_RADIUS,
    NEXIA_LAYER_SURFACE,
} from "@/components/ui/surface/layerPresentation";

export interface SidePanelHeader {
    title: string;
    subtitle?: React.ReactNode;
    /** Avatar o icono, a la izquierda del título. */
    leading?: React.ReactNode;
}

export interface SidePanelProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    /** Título para aria-label (accesibilidad) */
    ariaLabel: string;
    header?: SidePanelHeader;
    /** Acciones fijas. Solo con `header`. */
    footer?: React.ReactNode;
    /** Dónde entra el foco al abrir: el botón de la ventana que lo tapó, al volver de ella. */
    initialFocusRef?: React.RefObject<HTMLElement | null>;
}

const PANEL = cn("fixed z-50 flex flex-col overflow-hidden shadow-2xl focus:outline-none", NEXIA_LAYER_SURFACE);

const PANEL_BARE = "inset-y-0 right-0 w-full border-l lg:w-panel-drawer";

const PANEL_FRAMED = cn(
    "inset-x-0 bottom-0 max-h-[88dvh] border-t",
    NEXIA_LAYER_SHEET_RADIUS,
    "md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[26.25rem] md:rounded-l-[1.35rem] md:rounded-r-none md:border-l md:border-t-0",
    "animate-in fade-in duration-300 motion-reduce:animate-none max-md:slide-in-from-bottom md:slide-in-from-right",
);

export const SidePanel: React.FC<SidePanelProps> = ({
    isOpen,
    onClose,
    children,
    ariaLabel,
    header,
    footer,
    initialFocusRef,
}) => {
    const panelRef = useRef<HTMLDivElement>(null);
    useDialogLayer(panelRef, { isOpen, onClose, initialFocusRef });

    if (!isOpen) return null;

    return createPortal(
        <>
            <div className={cn("fixed inset-0 z-50", NEXIA_LAYER_BACKDROP)} onClick={onClose} aria-hidden="true" />
            <div
                ref={panelRef}
                tabIndex={-1}
                className={cn(PANEL, header ? PANEL_FRAMED : PANEL_BARE)}
                role="dialog"
                aria-modal="true"
                aria-label={ariaLabel}
            >
                {header ? (
                    <>
                        <NexiaGlassAccentRim className="rounded-t-[1.35rem] md:rounded-tr-none" />
                        <div className={cn(NEXIA_LAYER_HANDLE, "mt-3 md:hidden")} aria-hidden />
                        <header className="flex shrink-0 items-center justify-between gap-3 px-5 pb-4 pt-3 md:px-6 md:pt-6">
                            <div className="flex min-w-0 items-center gap-3">
                                {header.leading}
                                <div className="min-w-0">
                                    <h2 className="break-words text-lg font-semibold leading-tight tracking-tight text-foreground">
                                        {header.title}
                                    </h2>
                                    {header.subtitle ? (
                                        <div className="mt-0.5 text-sm text-muted-foreground">{header.subtitle}</div>
                                    ) : null}
                                </div>
                            </div>
                            <button type="button" onClick={onClose} aria-label="Cerrar" className={NEXIA_LAYER_CLOSE}>
                                <X className="size-4" aria-hidden />
                            </button>
                        </header>
                        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 scrollbar-primary md:px-6">
                            {children}
                        </div>
                        {footer ? (
                            <footer
                                className={cn(
                                    NEXIA_LAYER_FOOTER,
                                    "px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 md:px-6 md:pb-4",
                                )}
                            >
                                {footer}
                            </footer>
                        ) : null}
                    </>
                ) : (
                    children
                )}
            </div>
        </>,
        document.body,
    );
};
