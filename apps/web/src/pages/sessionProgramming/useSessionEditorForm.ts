/**
 * useSessionEditorForm.ts — Datos de la sesión, aviso de cambios sin guardar y carga planificada.
 *
 * Contexto: lo comparten CreateSession y EditSession.
 * Notas de mantenimiento: `fillForm` es para lo que rellena la aplicación (nombre automático,
 * duración del perfil, carga del bloque) y no marca cambios; `editForm` es para lo que toca el
 * entrenador y activa la pregunta al salir.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import { useCallback, useState } from "react";
import type { SessionEditorForm } from "@/components/sessionProgramming/editor/sessionEditorTypes";
import { useUnsavedLeaveGuard } from "@/hooks/useUnsavedLeaveGuard";

/** Escala 1–10 de los medidores; el API a veces devuelve decimales o valores fuera de rango. */
export function toLoadLevel(value: unknown, fallback = 5): number {
    if (value == null || value === "") return fallback;
    const level = Math.round(Number(value));
    return Number.isNaN(level) ? fallback : Math.min(10, Math.max(1, level));
}

export function useSessionEditorForm(initial: SessionEditorForm) {
    const [form, setForm] = useState<SessionEditorForm>(initial);
    const [hasUserEdits, setHasUserEdits] = useState(false);
    /** El entrenador ha movido volumen o intensidad: la carga del bloque ya no los pisa. */
    const [isLoadTouched, setIsLoadTouched] = useState(false);
    const leaveGuard = useUnsavedLeaveGuard(hasUserEdits);

    const markEdited = useCallback(() => setHasUserEdits(true), []);
    const fillForm = useCallback((patch: Partial<SessionEditorForm>) => {
        setForm((prev) => ({ ...prev, ...patch }));
    }, []);
    const editForm = useCallback(
        (patch: Partial<SessionEditorForm>) => {
            markEdited();
            fillForm(patch);
        },
        [markEdited, fillForm],
    );
    const editLoad = useCallback(
        (patch: Pick<Partial<SessionEditorForm>, "plannedVolume" | "plannedIntensity">) => {
            setIsLoadTouched(true);
            editForm(patch);
        },
        [editForm],
    );

    /** Vuelve a la carga del bloque: al cambiar de fecha se aplicará la del nuevo día. */
    const applyBlockLoad = useCallback(
        (volume: number, intensity: number) => {
            editForm({ plannedVolume: String(volume), plannedIntensity: String(intensity) });
            setIsLoadTouched(false);
        },
        [editForm],
    );

    return { form, fillForm, editForm, editLoad, applyBlockLoad, isLoadTouched, setIsLoadTouched, markEdited, leaveGuard };
}
