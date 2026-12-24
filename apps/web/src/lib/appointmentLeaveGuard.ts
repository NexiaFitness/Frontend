/**
 * appointmentLeaveGuard.ts — Citas con cambios: cerrar sesión o cambiar de empresa.
 */

type LeaveListener = () => void;

let dirty = false;
let pending: ((allow: boolean) => void) | null = null;
const listeners = new Set<LeaveListener>();

export function setAppointmentFormDirty(value: boolean): void {
    dirty = value;
}

export function isAppointmentFormDirty(): boolean {
    return dirty;
}

export function subscribeAppointmentLeavePrompt(listener: LeaveListener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

function notifyPrompt(): void {
    listeners.forEach((fn) => fn());
}

export function requestLeaveAppointmentForm(): Promise<boolean> {
    if (!dirty) return Promise.resolve(true);
    return new Promise((resolve) => {
        pending = resolve;
        notifyPrompt();
    });
}

export function resolveAppointmentLeavePrompt(allow: boolean): void {
    const resolve = pending;
    pending = null;
    if (resolve == null) return;
    if (allow) setAppointmentFormDirty(false);
    resolve(allow);
}