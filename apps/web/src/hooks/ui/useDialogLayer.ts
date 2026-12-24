/**
 * useDialogLayer.ts — Teclado, foco y scroll de lo que se abre encima de la página.
 * Contexto: lo usan NexiaPremiumModal, SidePanel y BottomSheet. Al abrir, el foco entra; con el
 * tabulador no sale; al cerrar, vuelve a donde estaba.
 * Notas de mantenimiento: si hay varias capas, solo responde la de encima: Escape en la ventana
 * no cierra también el panel de debajo. Una lista abierta dentro marca su Escape como usado. Si al
 * cerrar ya no existe el botón que la abrió, del foco se ocupa useFocusHome.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useEffect, useRef, type RefObject } from "react";
import { closeLayer, hasOpenLayer, isTopLayer, openLayer } from "./screenLayers";

const FOCUSABLE =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface DialogLayerOptions {
    isOpen: boolean;
    onClose: () => void;
    /** Falso mientras se guarda, o si solo se puede salir con un botón. */
    closeOnEsc?: boolean;
    /** Dónde entra el foco. Sin él, en el marco. */
    initialFocusRef?: RefObject<HTMLElement | null>;
}

function keepTabInside(event: KeyboardEvent, layer: HTMLElement) {
    const active = document.activeElement;
    // Una lista o un calendario abierto fuera del marco lleva su propio foco.
    if (active != null && active !== document.body && !layer.contains(active)) return;
    const items = Array.from(layer.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((item) => item.tabIndex !== -1);
    if (items.length === 0) {
        event.preventDefault();
        layer.focus();
        return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const outside = active === layer || active === document.body;
    if (event.shiftKey && (active === first || outside)) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && (active === last || active === document.body)) {
        event.preventDefault();
        first.focus();
    }
}

export function useDialogLayer(
    layerRef: RefObject<HTMLElement | null>,
    { isOpen, onClose, closeOnEsc = true, initialFocusRef }: DialogLayerOptions,
): void {
    // Los últimos valores sin repetir el efecto: si no, cada render del padre volvería a enfocar
    // el marco y le quitaría el foco al campo que se está escribiendo.
    const latest = useRef({ onClose, closeOnEsc, initialFocusRef });
    latest.current = { onClose, closeOnEsc, initialFocusRef };

    useEffect(() => {
        if (!isOpen) return undefined;
        const id = Symbol("layer");
        const layer = layerRef.current;
        const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        openLayer(id);
        document.body.style.overflow = "hidden";
        if (layer && !layer.contains(document.activeElement)) {
            (latest.current.initialFocusRef?.current ?? layer).focus();
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (!isTopLayer(id) || event.defaultPrevented) return;
            if (event.key === "Escape" && latest.current.closeOnEsc) {
                event.preventDefault();
                latest.current.onClose();
            } else if (event.key === "Tab" && layer) {
                keepTabInside(event, layer);
            }
        };
        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            const active = document.activeElement;
            const lost = active == null || active === document.body || layer?.contains(active) === true;
            if (lost && before?.isConnected) before.focus();
            closeLayer(id);
            if (!hasOpenLayer()) document.body.style.overflow = "unset";
        };
    }, [isOpen, layerRef]);
}
