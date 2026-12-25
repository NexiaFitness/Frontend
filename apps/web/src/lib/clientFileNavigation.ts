/**
 * clientFileNavigation.ts — Entrar y moverse dentro de la ficha sin ensuciar el historial.
 * Contexto: Volver y el gesto atrás salen de la ficha; las pestañas no son pantallas.
 * Notas: `openClientFile` guarda el origen. Dentro de la misma ficha se reemplaza la URL
 * y se conserva `state`.
 */

import type { Location, NavigateFunction } from "react-router-dom";
import { returnToStateFromView } from "@/lib/sessionDetailNavigation";

const CLIENT_FILE_PATH = /^\/dashboard\/clients\/\d+(?:\/|$)/;

export function isTrainerClientFilePath(path: string): boolean {
    const pathname = path.split(/[?#]/)[0] ?? path;
    return CLIENT_FILE_PATH.test(pathname);
}

export function openClientFile(
    navigate: NavigateFunction,
    location: Location,
    to: string,
): void {
    navigate(to, { state: returnToStateFromView(location) });
}

export function replaceClientFileLocation(
    navigate: NavigateFunction,
    location: Location,
    to: string,
): void {
    navigate(to, { replace: true, state: location.state });
}

export function navigateClientFileHref(
    navigate: NavigateFunction,
    location: Location,
    href: string,
): void {
    if (isTrainerClientFilePath(href) && isTrainerClientFilePath(location.pathname)) {
        replaceClientFileLocation(navigate, location, href);
        return;
    }
    navigate(href, { state: returnToStateFromView(location) });
}
