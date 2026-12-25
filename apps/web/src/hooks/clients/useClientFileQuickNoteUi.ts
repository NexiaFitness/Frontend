/**
 * useClientFileQuickNoteUi.ts — Borrador de la nota rápida de la ficha.
 * Contexto: la nota vive en cabecera (lg) o en Resumen (bajo lg). El estado
 * queda en la página para que cambiar de pestaña no borre un texto a medias.
 *
 * @author Frontend Team
 * @since 2026-12-25
 */

import { useState } from "react";

export function useClientFileQuickNoteUi() {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState("");
    const dirty = open && draft.trim().length > 0;

    const toggle = () => {
        setOpen((value) => !value);
        if (open) setDraft("");
    };

    const close = () => {
        setOpen(false);
        setDraft("");
    };

    return { open, draft, dirty, setDraft, toggle, close };
}
