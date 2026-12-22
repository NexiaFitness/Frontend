/**
 * useOrgCompareSelection.ts — Qué centros o entrenadores se comparan, de 2 a 4.
 * Contexto: se eligen en la propia tabla. Lo comparado vive en la URL («centros=1-2»),
 * así el enlace se puede compartir; lo que se está marcando, no, hasta confirmarlo.
 * Notas de mantenimiento: cada tabla tiene su parámetro, para no mezclar centros con personas.
 * @author Frontend Team
 * @since 2026-12-22
 */

import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
    canCompareSelection,
    parseCompareSelection,
    serializeCompareSelection,
    toggleCompareSelection,
    type OrgCompare,
    type OrgCompareRow,
    type OrgCompareSubject,
} from "@nexia/shared";

const PARAM: Record<OrgCompareSubject, string> = { centers: "centros", trainers: "entrenadores" };

export function useOrgCompareSelection(table: OrgCompare) {
    const [params, setParams] = useSearchParams();
    const [draft, setDraft] = useState<number[] | null>(null);
    const key = PARAM[table.subject];
    const raw = params.get(key);
    const available = useMemo(
        () => table.rows.flatMap((row) => (row.id == null ? [] : [row.id])),
        [table.rows],
    );
    const chosen = useMemo(() => parseCompareSelection(raw, available), [raw, available]);
    const rows: OrgCompareRow[] = useMemo(
        () => table.rows.filter((row) => row.id != null && chosen.includes(row.id)),
        [chosen, table.rows],
    );

    function write(ids: number[]) {
        setParams(
            (previous) => {
                const next = new URLSearchParams(previous);
                if (canCompareSelection(ids)) next.set(key, serializeCompareSelection(ids));
                else next.delete(key);
                return next;
            },
            { replace: true },
        );
    }

    return {
        canStart: canCompareSelection(available.slice(0, 2)),
        picking: draft != null,
        draft: draft ?? [],
        ready: draft != null && canCompareSelection(draft),
        comparing: draft == null && canCompareSelection(chosen),
        rows,
        start: () => setDraft(chosen),
        toggle: (id: number) => setDraft((ids) => toggleCompareSelection(ids ?? [], id)),
        cancel: () => setDraft(null),
        confirm: () => {
            if (draft != null) write(draft);
            setDraft(null);
        },
        /** Con menos de dos no hay comparación: vuelve la tabla. */
        remove: (id: number) => write(chosen.filter((item) => item !== id)),
        close: () => write([]),
    };
}

export type OrgCompareSelection = ReturnType<typeof useOrgCompareSelection>;
