/**
 * useOrgStatistics.ts — Rango, centro y entrenador en la URL.
 * Los filtros acotan KPIs y evolución; las tablas comparativas de equipo no se ocultan.
 */

import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
    useGetOrgSupervisionCompareQuery,
    useGetOrgSupervisionEvolutionQuery,
    useGetOrgSupervisionHomeQuery,
    useGetOrgSupervisionPortfolioQuery,
    useGetOrgSupervisionRosterQuery,
    type OrgEvolutionRange,
} from "@nexia/shared";
import { trainerOptions } from "@/components/organization/orgSupervisionList";
import { orgQueryStatus, useOrgCompany } from "./useOrgCompany";
import { useOrgCenterRoute } from "./useOrgCenterRoute";
import { orgSupervisionQuery } from "./orgSupervisionScope";

const RANGES = new Set<OrgEvolutionRange>(["28d", "3m", "6m", "1y", "all", "custom"]);

export function useOrgStatistics() {
    const [params, setParams] = useSearchParams();
    const { activeOrgId, org, gymsQuery, showSite } = useOrgCompany();
    const { gymId: routeGymId, gymName: routeGymName, isCenterScope } = useOrgCenterRoute();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const requested = params.get("rango") ?? "28d";
    const range: OrgEvolutionRange = RANGES.has(requested as OrgEvolutionRange)
        ? (requested as OrgEvolutionRange)
        : "28d";
    const start = params.get("desde") ?? "";
    const end = params.get("hasta") ?? "";
    const filterCenterId = params.get("centro") ?? "";
    const filterTrainerId = params.get("entrenador") ?? "";
    const scopeGymId = isCenterScope
        ? routeGymId
        : filterCenterId !== ""
          ? Number(filterCenterId)
          : undefined;
    const scopeTrainerId =
        filterTrainerId !== "" && Number.isFinite(Number(filterTrainerId))
            ? Number(filterTrainerId)
            : undefined;
    const datesReady = range !== "custom" || (start !== "" && end !== "" && start <= end);
    const rosterQuery = useGetOrgSupervisionRosterQuery(orgSupervisionQuery(activeOrgId ?? 0, routeGymId), {
        skip: !companyReady,
    });
    const rosterRows = useMemo(() => rosterQuery.data?.rows ?? [], [rosterQuery.data]);
    const trainers = useMemo(() => {
        const inService = rosterRows.filter((row) => row.service_status === "active");
        const scoped =
            scopeGymId != null && !isCenterScope
                ? inService.filter((row) => row.home_gym_id === scopeGymId)
                : inService;
        return trainerOptions(scoped);
    }, [isCenterScope, rosterRows, scopeGymId]);
    const gyms = useMemo(() => gymsQuery.data ?? [], [gymsQuery.data]);
    const metricQuery = {
        orgId: activeOrgId ?? 0,
        range,
        ...(scopeGymId != null ? { gymId: scopeGymId } : {}),
        ...(scopeTrainerId != null ? { trainerId: scopeTrainerId } : {}),
        ...(range === "custom" ? { start, end } : {}),
    };
    const evolution = useGetOrgSupervisionEvolutionQuery(metricQuery, { skip: !companyReady || !datesReady });
    const compareCentersQuery = {
        orgId: activeOrgId ?? 0,
        range,
        ...(range === "custom" ? { start, end } : {}),
        ...(isCenterScope ? {} : { compareSubject: "centers" as const }),
    };
    const compare = useGetOrgSupervisionCompareQuery(compareCentersQuery, {
        skip: !companyReady || !datesReady,
    });
    const compareTrainers = useGetOrgSupervisionCompareQuery(
        {
            orgId: activeOrgId ?? 0,
            range,
            compareSubject: "trainers",
            ...(routeGymId != null ? { gymId: routeGymId } : {}),
            ...(range === "custom" ? { start, end } : {}),
        },
        { skip: !companyReady || !datesReady || isCenterScope },
    );
    const portfolio = useGetOrgSupervisionPortfolioQuery(metricQuery, { skip: !companyReady || !datesReady });
    const home = useGetOrgSupervisionHomeQuery(
        { orgId: activeOrgId ?? 0, ...(scopeGymId != null ? { gymId: scopeGymId } : {}) },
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

    function setFilterCenter(value: string) {
        const query = new URLSearchParams(params);
        if (value === "") query.delete("centro");
        else query.set("centro", value);
        replace(query);
    }

    function setFilterTrainer(value: string) {
        const query = new URLSearchParams(params);
        if (value === "") query.delete("entrenador");
        else query.set("entrenador", value);
        replace(query);
    }

    function clearScopeFilters() {
        const query = new URLSearchParams(params);
        query.delete("centro");
        query.delete("entrenador");
        replace(query);
    }

    const trainerName =
        scopeTrainerId != null
            ? trainers.find((item) => item.value === String(scopeTrainerId))?.label
            : undefined;
    const centerName =
        scopeGymId != null && !isCenterScope
            ? gyms.find((gym) => gym.id === scopeGymId)?.name
            : undefined;

    return {
        row: datesReady ? evolution.data : undefined,
        status: !companyReady ? "loading" : datesReady ? orgQueryStatus(evolution) : "ready",
        datesReady,
        error: evolution.error,
        retry: () => {
            void evolution.refetch();
            void compare.refetch();
            void compareTrainers.refetch();
            void portfolio.refetch();
        },
        portfolio: datesReady ? portfolio.data : undefined,
        portfolioStatus: !companyReady ? "loading" : datesReady ? orgQueryStatus(portfolio) : "ready",
        portfolioError: portfolio.error,
        compare: datesReady ? compare.data : undefined,
        compareStatus: !companyReady ? "loading" : datesReady ? orgQueryStatus(compare) : "ready",
        compareError: compare.error,
        retryCompare: () => compare.refetch(),
        compareTrainers: datesReady ? compareTrainers.data : undefined,
        compareTrainersStatus: !companyReady
            ? "loading"
            : datesReady && !isCenterScope
              ? orgQueryStatus(compareTrainers)
              : "ready",
        compareTrainersError: compareTrainers.error,
        retryCompareTrainers: () => compareTrainers.refetch(),
        companyWide: !isCenterScope,
        gymId: scopeGymId ?? undefined,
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
        todayScope:
            scopeTrainerId == null
                ? undefined
                : centerName ?? (isCenterScope && routeGymName !== "" ? routeGymName : "Toda la empresa"),
        showCenterFilter: showSite && !isCenterScope,
        gyms,
        centerId: filterCenterId,
        trainerId: filterTrainerId,
        trainers,
        setFilterCenter,
        setFilterTrainer,
        clearScopeFilters,
        scopeTrainerName: trainerName,
        scopeCenterName: centerName,
    };
}