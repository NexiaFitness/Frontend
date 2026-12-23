/**
 * useLeaveNotice.ts — La baja se confirma con motivo y, ocho segundos, se puede deshacer.
 * El servidor acepta el deshacer dos minutos. La pantalla solo ofrece ocho.
 * Antes de confirmar se leen las citas que tiene por delante: la baja no las cancela.
 * Si el deshacer falla, el aviso se queda con el error hasta que se cierra.
 */

import { useEffect, useState } from "react";
import { getMutationErrorMessage, useLeaveClientMutation, useUndoLeaveMutation } from "@nexia/shared";
import type { LeaveReason } from "@nexia/shared";
import { useAppointmentsAhead } from "@/hooks/organization/useAppointmentsAhead";
import { LEAVE_UNDO_MS } from "@/components/clients/clientLeavePresentation";

export interface LeaveTarget {
    clientId: number;
    name: string;
    personal: boolean;
}

export interface LeaveUndo {
    clientId: number;
    eventId: number;
}

export function useLeaveNotice(orgId: number | null) {
    const [target, setTarget] = useState<LeaveTarget | null>(null);
    const [undo, setUndo] = useState<LeaveUndo | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [undoError, setUndoError] = useState<string | null>(null);
    const [leaveClient, leaveState] = useLeaveClientMutation();
    const [undoLeave, undoState] = useUndoLeaveMutation();

    const ahead = useAppointmentsAhead(orgId, target == null ? [] : [target.clientId]);

    useEffect(() => {
        if (undo == null || undoError != null) return;
        const timer = window.setTimeout(() => setUndo(null), LEAVE_UNDO_MS);
        return () => window.clearTimeout(timer);
    }, [undo, undoError]);

    function open(next: LeaveTarget) {
        setError(null);
        setTarget(next);
    }

    function close() {
        if (leaveState.isLoading) return;
        setTarget(null);
        setError(null);
    }

    async function confirm(reason: LeaveReason, note: string) {
        if (orgId == null || target == null) return;
        setError(null);
        setUndoError(null);
        try {
            const result = await leaveClient({
                orgId,
                clientId: target.clientId,
                requestId: crypto.randomUUID(),
                leftReason: reason,
                ...(reason === "other" && note.trim().length > 0
                    ? { leftReasonNote: note.trim() }
                    : {}),
            }).unwrap();
            setUndo({ clientId: target.clientId, eventId: result.event_id });
            setTarget(null);
        } catch (caught) {
            setError(getMutationErrorMessage(caught));
        }
    }

    async function undoNow() {
        if (orgId == null || undo == null) return;
        setUndoError(null);
        try {
            await undoLeave({
                orgId,
                clientId: undo.clientId,
                leftEventId: undo.eventId,
                requestId: crypto.randomUUID(),
            }).unwrap();
            setUndo(null);
        } catch (caught) {
            setUndoError(getMutationErrorMessage(caught));
        }
    }

    function dismissUndo() {
        setUndo(null);
        setUndoError(null);
    }

    return {
        target,
        ahead,
        open,
        close,
        confirm,
        leaving: leaveState.isLoading,
        error,
        undo,
        undoNow,
        undoError,
        dismissUndo,
        undoing: undoState.isLoading,
    };
}
