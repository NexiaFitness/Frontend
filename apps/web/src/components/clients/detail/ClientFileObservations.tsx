/**
 * ClientFileObservations.tsx — Observaciones y nota rápida de la ficha.
 * Contexto: cabecera en lg; Resumen bajo lg. Si hay notas, se ven. Si no, «Sin observaciones».
 * La nota rápida avisa al padre cuando el borrador tiene texto, para no salir sin preguntar.
 *
 * @author Frontend Team
 * @since 2026-12-25
 */

import React from "react";
import type { Client } from "@nexia/shared/types/client";
import { Button } from "@/components/ui/buttons";
import { Textarea } from "@/components/ui/forms";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { cn } from "@/lib/utils";
import {
    CLIENT_HEADER_NOTE_BODY,
    CLIENT_HEADER_OBS_DESKTOP_HEADER,
    CLIENT_HEADER_OBS_EMPTY,
    CLIENT_HEADER_OBS_HEADER,
    CLIENT_HEADER_OBS_NOTE_ITEM,
    CLIENT_HEADER_OBS_NOTE_LABEL,
    CLIENT_HEADER_OBS_NOTE_LIST,
    CLIENT_HEADER_OBS_QUICK_NOTE,
    CLIENT_HEADER_OBS_SHELL,
    CLIENT_HEADER_OBS_TITLE,
    CLIENT_HEADER_QUICK_NOTE_TRIGGER,
    CLIENT_OVERVIEW_OBS_SHELL,
    CLIENT_OVERVIEW_QUICK_NOTE_TRIGGER,
} from "./clientHeaderPresentation";

interface ClientFileObservationsProps {
    client: Client;
    compact: boolean;
    onSaveQuickNote?: (text: string) => Promise<boolean>;
    isSavingQuickNote?: boolean;
    quickNoteOpen: boolean;
    quickNoteDraft: string;
    onQuickNoteDraftChange: (text: string) => void;
    onToggleQuickNote: () => void;
    onCloseQuickNote: () => void;
}

function clientHasNotes(client: Client): boolean {
    return Boolean(
        (client.notes_1 ?? "").trim() ||
            (client.notes_2 ?? "").trim() ||
            (client.notes_3 ?? "").trim() ||
            (client.observaciones ?? "").trim(),
    );
}

export const ClientFileObservations: React.FC<ClientFileObservationsProps> = ({
    client,
    compact,
    onSaveQuickNote,
    isSavingQuickNote = false,
    quickNoteOpen,
    quickNoteDraft,
    onQuickNoteDraftChange,
    onToggleQuickNote,
    onCloseQuickNote,
}) => {
    const hasAnyNote = clientHasNotes(client);

    const handleSaveQuickNote = async () => {
        if (!onSaveQuickNote || !quickNoteDraft.trim()) return;
        const ok = await onSaveQuickNote(quickNoteDraft);
        if (ok) onCloseQuickNote();
    };

    const addNoteButton = onSaveQuickNote ? (
        <button
            type="button"
            onClick={onToggleQuickNote}
            className={compact ? CLIENT_OVERVIEW_QUICK_NOTE_TRIGGER : CLIENT_HEADER_QUICK_NOTE_TRIGGER}
        >
            {quickNoteOpen ? "Cerrar" : "+ Añadir nota"}
        </button>
    ) : null;

    const composer =
        onSaveQuickNote && quickNoteOpen ? (
            <div className={CLIENT_HEADER_OBS_QUICK_NOTE}>
                <Textarea
                    value={quickNoteDraft}
                    onChange={(event) => onQuickNoteDraftChange(event.target.value)}
                    placeholder="Escribe la nota…"
                    rows={3}
                    className="text-foreground"
                    disabled={isSavingQuickNote}
                />
                <div className="flex flex-wrap gap-2">
                    <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        onClick={handleSaveQuickNote}
                        disabled={isSavingQuickNote || !quickNoteDraft.trim()}
                        isLoading={isSavingQuickNote}
                    >
                        Guardar
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={onCloseQuickNote}
                        disabled={isSavingQuickNote}
                    >
                        Cancelar
                    </Button>
                </div>
            </div>
        ) : null;

    const notes = (
        <div className={CLIENT_HEADER_OBS_NOTE_LIST}>
            {!hasAnyNote && <p className={CLIENT_HEADER_OBS_EMPTY}>Sin observaciones.</p>}
            {client.notes_1?.trim() && (
                <div className={CLIENT_HEADER_OBS_NOTE_ITEM}>
                    <span className={CLIENT_HEADER_OBS_NOTE_LABEL}>Nota 1</span>
                    <p className={CLIENT_HEADER_NOTE_BODY}>{client.notes_1}</p>
                </div>
            )}
            {client.notes_2?.trim() && (
                <div className={CLIENT_HEADER_OBS_NOTE_ITEM}>
                    <span className={CLIENT_HEADER_OBS_NOTE_LABEL}>Nota 2</span>
                    <p className={CLIENT_HEADER_NOTE_BODY}>{client.notes_2}</p>
                </div>
            )}
            {client.notes_3?.trim() && (
                <div className={CLIENT_HEADER_OBS_NOTE_ITEM}>
                    <span className={CLIENT_HEADER_OBS_NOTE_LABEL}>Nota 3</span>
                    <p className={CLIENT_HEADER_NOTE_BODY}>{client.notes_3}</p>
                </div>
            )}
            {client.observaciones?.trim() && (
                <div className={CLIENT_HEADER_OBS_NOTE_ITEM}>
                    <span className={CLIENT_HEADER_OBS_NOTE_LABEL}>Nota libre</span>
                    <p className={CLIENT_HEADER_NOTE_BODY}>{client.observaciones}</p>
                </div>
            )}
        </div>
    );

    if (compact) {
        return (
            <section className={CLIENT_OVERVIEW_OBS_SHELL}>
                <div className={CLIENT_HEADER_OBS_HEADER}>
                    <h2 className={CLIENT_HEADER_OBS_TITLE}>Observaciones</h2>
                    {addNoteButton}
                </div>
                {composer}
                {notes}
            </section>
        );
    }

    return (
        <div className={CLIENT_HEADER_OBS_SHELL}>
            <NexiaGlassAccentRim />
            <div className={cn(CLIENT_HEADER_OBS_HEADER, CLIENT_HEADER_OBS_DESKTOP_HEADER)}>
                <h2 className={CLIENT_HEADER_OBS_TITLE}>Observaciones</h2>
                {addNoteButton}
            </div>
            {composer}
            {notes}
        </div>
    );
};
