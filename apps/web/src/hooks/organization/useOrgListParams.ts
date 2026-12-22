/**
 * useOrgListParams.ts — Búsqueda, vista y cliente abierto, en la URL.
 * Contexto: F1-P5b. La barra es controlada. El panel de un cliente es el
 * parámetro cliente y no se borra al limpiar los filtros.
 * Notas de mantenimiento: el centro activo viene de la ruta, no de la URL.
 * El campo de búsqueda manda sobre un commit de la URL que llega tarde.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { readClientView, type OrgClientView } from "@/components/organization/orgSupervisionList";
import type { OrgSort } from "@/components/organization/orgPortalRoster";

/**
 * Un valor de la URL que es solo un prefijo de lo último escrito llega tarde.
 * La cadena vacía es un limpiado o un atrás, no un prefijo a medias.
 */
export function shouldKeepSearchDraft(urlQuery: string, pending: string | null): boolean {
    if (pending == null || urlQuery === pending) return false;
    return urlQuery.length > 0 && pending.startsWith(urlQuery);
}

export function useOrgListParams() {
    const [params, setParams] = useSearchParams();
    const [page, setPage] = useState(1);
    const [sort, setSort] = useState<OrgSort | null>(null);
    const urlQuery = params.get("q") ?? "";
    const [draftQuery, setDraftQuery] = useState(urlQuery);
    const pendingQuery = useRef<string | null>(null);
    const trainerId = params.get("entrenador") ?? "";
    const gymId = params.get("centro") ?? "";
    const role = params.get("puesto") ?? "";
    const clientId = params.get("cliente") ?? "";
    const view = readClientView(params.get("vista"));

    useEffect(() => {
        if (shouldKeepSearchDraft(urlQuery, pendingQuery.current)) return;
        pendingQuery.current = null;
        setDraftQuery(urlQuery);
    }, [urlQuery]);

    const write = (mutate: (next: URLSearchParams) => void) => {
        setPage(1);
        setParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                mutate(next);
                return next;
            },
            { replace: true },
        );
    };

    return {
        params,
        query: draftQuery,
        trainerId,
        gymId,
        role,
        clientId,
        view,
        page,
        sort,
        setPage,
        setSort,
        setQuery: (value: string) => {
            pendingQuery.current = value;
            setDraftQuery(value);
            write((next) => {
                if (value.length > 0) next.set("q", value);
                else next.delete("q");
            });
        },
        setTrainerId: (value: string) =>
            write((next) => {
                if (value.length > 0) next.set("entrenador", value);
                else next.delete("entrenador");
            }),
        setGymId: (value: string) =>
            write((next) => {
                if (value.length > 0) next.set("centro", value);
                else next.delete("centro");
            }),
        setRole: (value: string) =>
            write((next) => {
                if (value.length > 0) next.set("puesto", value);
                else next.delete("puesto");
            }),
        setView: (value: OrgClientView) =>
            write((next) => {
                if (value === "todos") next.delete("vista");
                else next.set("vista", value);
            }),
        setClientId: (value: string) => {
            setParams(
                (prev) => {
                    const next = new URLSearchParams(prev);
                    if (value.length > 0) next.set("cliente", value);
                    else next.delete("cliente");
                    return next;
                },
                { replace: true },
            );
        },
        clear: () => {
            pendingQuery.current = "";
            setDraftQuery("");
            write((next) => {
                next.delete("q");
                next.delete("entrenador");
                next.delete("centro");
                next.delete("puesto");
                next.delete("vista");
            });
        },
    };
}
