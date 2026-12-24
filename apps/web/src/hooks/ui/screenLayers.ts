/**
 * screenLayers.ts — Qué hay abierto encima de la página: ventanas, paneles y avisos de abajo.
 * Contexto: useDialogLayer apunta aquí cada ventana. Un aviso no sale encima de una ventana, y dos
 * avisos no salen a la vez: el primero se queda y el otro espera.
 * Notas de mantenimiento: es estado de la pantalla, no de la aplicación; por eso no va en Redux.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useEffect, useSyncExternalStore } from "react";

const layers: symbol[] = [];
const notices = new Set<symbol>();
const listeners = new Set<() => void>();

const announce = () => listeners.forEach((listener) => listener());

/** Avisa cuando se abre o se cierra algo. Devuelve cómo dejar de escuchar. */
export function subscribeToLayers(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export const hasOpenLayer = (): boolean => layers.length > 0;
const hasNotice = (): boolean => notices.size > 0;

export function isTopLayer(id: symbol): boolean {
    return layers[layers.length - 1] === id;
}

export function openLayer(id: symbol): void {
    layers.push(id);
    announce();
}

export function closeLayer(id: symbol): void {
    const index = layers.indexOf(id);
    if (index === -1) return;
    layers.splice(index, 1);
    announce();
}

export function useHasOpenLayer(): boolean {
    return useSyncExternalStore(subscribeToLayers, hasOpenLayer);
}

/** Lo llama el aviso que está en pantalla. */
export function useShownNotice(isShown: boolean): void {
    useEffect(() => {
        if (!isShown) return undefined;
        const id = Symbol("notice");
        notices.add(id);
        announce();
        return () => {
            notices.delete(id);
            announce();
        };
    }, [isShown]);
}

/** Lo mira el que tiene que esperar. */
export function useHasShownNotice(): boolean {
    return useSyncExternalStore(subscribeToLayers, hasNotice);
}
