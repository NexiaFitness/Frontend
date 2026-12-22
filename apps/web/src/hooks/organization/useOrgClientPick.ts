/**
 * useOrgClientPick.ts — Elegir clientes de la lista para cambiarlos de centro.
 * Contexto: lo elegido se conserva al buscar, filtrar o pasar de página.
 * Notas de mantenimiento: quien deja de estar en la lista (baja o cambio de centro) deja de contar.
 * @author Frontend Team
 * @since 9.1.0
 */

import { useCallback, useMemo, useState } from "react";
import type { SupervisionRosterRow, TransferPerson } from "@nexia/shared";
import { transferPersonOf } from "@/components/organization/orgSupervisionList";

export interface OrgClientPick {
    picking: boolean;
    picked: ReadonlySet<number>;
    people: TransferPerson[];
    /** Cuántos hay con los filtros puestos. */
    total: number;
    /** Todos los de los filtros ya están elegidos. */
    complete: boolean;
    start: () => void;
    cancel: () => void;
    toggle: (clientId: number) => void;
    pickAll: () => void;
}

export function useOrgClientPick(
    inService: readonly SupervisionRosterRow[],
    filtered: readonly SupervisionRosterRow[],
): OrgClientPick {
    const [picking, setPicking] = useState(false);
    const [ids, setIds] = useState<ReadonlySet<number>>(new Set());
    const people = useMemo(
        () => inService.filter((row) => ids.has(row.client_id)).map(transferPersonOf),
        [ids, inService],
    );
    const picked = useMemo(() => new Set(people.map((person) => person.clientId)), [people]);

    const start = useCallback(() => {
        setIds(new Set());
        setPicking(true);
    }, []);
    const cancel = useCallback(() => {
        setIds(new Set());
        setPicking(false);
    }, []);
    const toggle = useCallback((clientId: number) => {
        setIds((current) => {
            const next = new Set(current);
            if (!next.delete(clientId)) next.add(clientId);
            return next;
        });
    }, []);
    const pickAll = useCallback(() => {
        setIds((current) => new Set([...current, ...filtered.map((row) => row.client_id)]));
    }, [filtered]);

    return {
        picking,
        picked,
        people,
        total: filtered.length,
        complete: filtered.every((row) => picked.has(row.client_id)),
        start,
        cancel,
        toggle,
        pickAll,
    };
}
