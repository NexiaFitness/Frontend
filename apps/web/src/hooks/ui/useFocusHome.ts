/**
 * useFocusHome.ts — El foco no se pierde cuando desaparece el botón que lo tenía.
 * Contexto: en una ficha, «Dar de baja» o «Dejar sin entrenador» quitan su propio botón. Sin esto el
 * navegador deja el foco en ninguna parte y quien usa teclado o lector vuelve al principio.
 * Notas de mantenimiento: la zona marca su título con `data-focus-home` y `tabIndex={-1}`. Un botón
 * que solo se apaga mientras guarda recupera el foco al encenderse. Con una ventana abierta no se
 * hace nada: el foco es suyo. Si alguien ya ha llevado el foco a otro sitio, no se le quita.
 * Safari no da el foco a un botón al pulsarlo: por eso cuenta también el botón pulsado.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useEffect, type RefObject } from "react";
import { hasOpenLayer, subscribeToLayers } from "./screenLayers";

const HOME = "[data-focus-home]";

export function useFocusHome(zoneRef: RefObject<HTMLElement | null>): void {
    useEffect(() => {
        const zone = zoneRef.current;
        if (!zone) return undefined;
        /** El último control de la zona que ha tenido el foco o se ha pulsado. */
        let held: HTMLElement | null = null;

        const onFocusIn = ({ target }: FocusEvent) => {
            if (!(target instanceof HTMLElement) || target.closest('[role="dialog"]')) return;
            held = zone.contains(target) ? target : null;
        };
        const onPointerDown = ({ target }: PointerEvent) => {
            if (hasOpenLayer()) return;
            const pressed = target instanceof Element ? target.closest<HTMLElement>("button") : null;
            held = pressed != null && zone.contains(pressed) ? pressed : null;
        };
        const recover = () => {
            const active = document.activeElement;
            const isLost = active == null || active === document.body;
            if (held == null || !isLost || hasOpenLayer()) return;
            if (!held.isConnected) {
                held = null;
                zone.querySelector<HTMLElement>(HOME)?.focus();
            } else if (!held.matches(":disabled")) {
                // Quien ha seguido bajando por la página mientras se guardaba no vuelve atrás.
                held.focus({ preventScroll: true });
            }
        };

        const changes = new MutationObserver(recover);
        changes.observe(zone, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled"] });
        document.addEventListener("focusin", onFocusIn);
        document.addEventListener("pointerdown", onPointerDown);
        const stopListening = subscribeToLayers(recover);
        return () => {
            changes.disconnect();
            document.removeEventListener("focusin", onFocusIn);
            document.removeEventListener("pointerdown", onPointerDown);
            stopListening();
        };
    }, [zoneRef]);
}
