/**
 * useOrgListParams.ts — Búsqueda y sede de los listados, en la URL.
 * Contexto: F1-P5b. La barra es controlada; la página es quien sincroniza.
 * Notas de mantenimiento: la sede se ignora en la vista cuando hay un solo centro.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { OrgSort } from "@/components/organization/orgPortalRoster";

export function useOrgListParams() {
    const [params, setParams] = useSearchParams();
    const [page, setPage] = useState(1);
    const [sort, setSort] = useState<OrgSort | null>(null);
    const query = params.get("q") ?? "";
    const siteId = params.get("sede") ?? "";

    const write = (mutate: (next: URLSearchParams) => void) => {
        const next = new URLSearchParams(params);
        mutate(next);
        setPage(1);
        setParams(next, { replace: true });
    };

    return {
        query,
        siteId,
        page,
        sort,
        setPage,
        setSort,
        setQuery: (value: string) =>
            write((next) => {
                if (value.length > 0) next.set("q", value);
                else next.delete("q");
            }),
        setSiteId: (value: string) =>
            write((next) => {
                if (value.length > 0) next.set("sede", value);
                else next.delete("sede");
            }),
        clear: () =>
            write((next) => {
                next.delete("q");
                next.delete("sede");
            }),
    };
}
