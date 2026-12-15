/**
 * useOrgListParams.ts — Búsqueda, vista y cliente abierto, en la URL.
 * Contexto: F1-P5b. La barra es controlada. El panel de un cliente es el
 * parámetro cliente y no se borra al limpiar los filtros.
 * Notas de mantenimiento: el centro activo viene de la ruta, no de la URL.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { readClientView, type OrgClientView } from "@/components/organization/orgSupervisionList";
import type { OrgSort } from "@/components/organization/orgPortalRoster";

export function useOrgListParams() {
    const [params, setParams] = useSearchParams();
    const [page, setPage] = useState(1);
    const [sort, setSort] = useState<OrgSort | null>(null);
    const query = params.get("q") ?? "";
    const trainerId = params.get("entrenador") ?? "";
    const gymId = params.get("centro") ?? "";
    const role = params.get("puesto") ?? "";
    const clientId = params.get("cliente") ?? "";
    const view = readClientView(params.get("vista"));

    const write = (mutate: (next: URLSearchParams) => void) => {
        const next = new URLSearchParams(params);
        mutate(next);
        setPage(1);
        setParams(next, { replace: true });
    };

    return {
        query,
        trainerId,
        gymId,
        role,
        clientId,
        view,
        page,
        sort,
        setPage,
        setSort,
        setQuery: (value: string) =>
            write((next) => {
                if (value.length > 0) next.set("q", value);
                else next.delete("q");
            }),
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
            const next = new URLSearchParams(params);
            if (value.length > 0) next.set("cliente", value);
            else next.delete("cliente");
            setParams(next, { replace: true });
        },
        clear: () =>
            write((next) => {
                next.delete("q");
                next.delete("entrenador");
                next.delete("centro");
                next.delete("puesto");
                next.delete("vista");
            }),
    };
}
