/**
 * useOrgStatistics.ts — El rango vive en la URL. Hoy no cambia con él.
 */

import { useSearchParams } from "react-router-dom";
import {
    useGetOrgSupervisionCompareQuery,
    useGetOrgSupervisionEvolutionQuery,
    useGetOrgSupervisionHomeQuery,
    useGetOrgSupervisionPortfolioQuery,
    type OrgEvolutionRange,
} from "@nexia/shared";
import { orgQueryStatus, useOrgCompany } from "./useOrgCompany";
import { useOrgCenterRoute } from "./useOrgCenterRoute";

const RANGES = new Set<OrgEvolutionRange>(["28d", "3m", "6m", "1y", "all", "custom"]);

export function useOrgStatistics() {
    const [params, setParams] = useSearchParams();
    const { activeOrgId, org } = useOrgCompany();
    const { gymId, isCenterScope } = useOrgCenterRoute();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const requested = params.get("rango") ?? "28d";
    const range: OrgEvolutionRange = RANGES.has(requested as OrgEvolutionRange)
        ? (requested as OrgEvolutionRange)
        : "28d";
    const start = params.get("desde") ?? "";
    const end = params.get("hasta") ?? "";
    const datesReady = range !== "custom" || (start !== "" && end !== "" && start <= end);
    const evolution = useGetOrgSupervisionEvolutionQuery(
        {
            orgId: activeOrgId ?? 0,
            range,
            ...(gymId != null ? { gymId } : {}),
            ...(range === "custom" ? { start, end } : {}),
        },
        { skip: !companyReady || !datesReady },
    );
    const compare = useGetOrgSupervisionCompareQuery(
        {
            orgId: activeOrgId ?? 0,
            range,
            ...(gymId != null ? { gymId } : {}),
            ...(range === "custom" ? { start, end } : {}),
        },
        { skip: !companyReady || !datesReady },
    );
    const portfolio = useGetOrgSupervisionPortfolioQuery(
        {
            orgId: activeOrgId ?? 0,
            range,
            ...(gymId != null ? { gymId } : {}),
            ...(range === "custom" ? { start, end } : {}),
        },
        { skip: !companyReady || !datesReady },
    );
    const home = useGetOrgSupervisionHomeQuery(
        { orgId: activeOrgId ?? 0, ...(gymId != null ? { gymId } : {}) },
        { skip: !companyReady },
    );

    function replace(next: URLSearchParams) {
        setParams(next, { replace: true });
    }

    function selectRange(next: OrgEvolutionRange) {
        const query = new URLSearchParams(params);
        if (next === "28d") query.delete("rango");
        else query.set("rango", next);
        if (next !== "custom") {
            query.delete("desde");
            query.delete("hasta");
        }
        replace(query);
    }

    function selectDate(key: "desde" | "hasta", value: string) {
        const query = new URLSearchParams(params);
        query.set("rango", "custom");
        if (value === "") query.delete(key);
        else query.set(key, value);
        replace(query);
    }

    return {
        row: datesReady ? evolution.data : undefined,
        status: !companyReady ? "loading" : datesReady ? orgQueryStatus(evolution) : "ready",
        datesReady,
        error: evolution.error,
        retry: () => {
            void evolution.refetch();
            void compare.refetch();
            void portfolio.refetch();
        },
        portfolio: datesReady ? portfolio.data : undefined,
        portfolioStatus: !companyReady ? "loading" : datesReady ? orgQueryStatus(portfolio) : "ready",
        portfolioError: portfolio.error,
        compare: datesReady ? compare.data : undefined,
        compareStatus: !companyReady ? "loading" : datesReady ? orgQueryStatus(compare) : "ready",
        compareError: compare.error,
        retryCompare: () => compare.refetch(),
        companyWide: !isCenterScope,
        gymId: gymId ?? undefined,
        range,
        start,
        end,
        selectRange,
        selectStart: (value: string) => selectDate("desde", value),
        selectEnd: (value: string) => selectDate("hasta", value),
        today:
            home.data == null
                ? null
                : { attention: home.data.attention_count, active: home.data.active_clients },
    };
}
