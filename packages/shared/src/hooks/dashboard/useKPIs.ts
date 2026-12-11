/**
 * useKPIs.ts — Hooks para KPIs del Trainer Dashboard
 *
 * Contexto:
 * - Hooks para métricas clave del dashboard (improvement, satisfaction, adherence)
 * - Usa RTK Query para consumir endpoints reales del backend
 * - Transforma datos del backend (snake_case) a formato frontend (camelCase)
 * - Mantiene misma interfaz que mocks para compatibilidad
 *
 * @author Frontend Team
 * @since v5.3.0
 */

import { useSelector } from "react-redux";
import {
    useGetClientImprovementAvgQuery,
    useGetClientSatisfactionAvgQuery,
} from "../../api/clientsApi";
import { useGetPlanAdherenceStatsQuery } from "../../api/trainingPlansApi";
import type { RootState } from "../../store";
import type {
    ClientImprovementResponse,
    ClientSatisfactionResponse,
    PlanAdherenceResponse,
} from "../../types/dashboard";

// ========================================
// CLIENT IMPROVEMENT
// ========================================

interface UseClientImprovementReturn {
    value: string;
    trend: string;
    label: string;
    description: string;
    isLoading: boolean;
    isError: boolean;
}

/**
 * Hook — card "Progreso Activo" (S3)
 * Endpoint: GET /api/v1/clients/improvement-avg
 * Display: improving / with_data (90d). Empty → "--".
 */
export const useClientImprovement = (): UseClientImprovementReturn => {
    const { isAuthenticated } = useSelector((state: RootState) => state.auth);

    const { data, isLoading, isError } = useGetClientImprovementAvgQuery(undefined, {
        skip: !isAuthenticated,
        refetchOnMountOrArgChange: isAuthenticated,
        refetchOnFocus: false,
        refetchOnReconnect: isAuthenticated,
    });

    const withData = data?.clients_with_data ?? 0;
    const improving = data?.clients_improving ?? 0;
    const hasSignal = withData > 0;

    return {
        value: hasSignal ? `${improving}/${withData}` : "--",
        trend: hasSignal ? (data?.trend ?? "") : "",
        label: "Progreso Activo",
        description: "tests y PRs · 90 días",
        isLoading,
        isError,
    };
};

// ========================================
// CLIENT SATISFACTION
// ========================================

interface UseClientSatisfactionReturn {
    rating: number;
    periodReady: boolean;
    trend: string;
    label: string;
    description: string;
    isLoading: boolean;
    isError: boolean;
}

/**
 * Hook para obtener promedio de satisfacción de clientes
 * Endpoint: GET /api/v1/clients/satisfaction-avg
 */
export const useClientSatisfaction = (): UseClientSatisfactionReturn => {
    const { isAuthenticated } = useSelector((state: RootState) => state.auth);
    
    const { data, isLoading, isError } = useGetClientSatisfactionAvgQuery(undefined, {
        skip: !isAuthenticated,
        // ✅ FASE 1.2: Solo refetch si está autenticado
        refetchOnMountOrArgChange: isAuthenticated,
        refetchOnFocus: false,
        refetchOnReconnect: isAuthenticated,
    });

    return {
        rating: data?.rating ?? 0,
        periodReady: data?.period_ready ?? false,
        trend: data?.trend ?? "",
        label: "Satisfacción del Cliente",
        description: "28 días",
        isLoading,
        isError,
    };
};

// ========================================
// PLAN ADHERENCE
// ========================================

interface UsePlanAdherenceReturn {
    value: number;
    status: "value" | "insufficient";
    trend: string;
    label: string;
    description: string;
    isLoading: boolean;
    isError: boolean;
}

/**
 * Hook para obtener estadísticas de adherencia de planes
 * Endpoint: GET /api/v1/training-plans/adherence-stats
 */
export const usePlanAdherence = (): UsePlanAdherenceReturn => {
    const { isAuthenticated } = useSelector((state: RootState) => state.auth);
    
    const { data, isLoading, isError } = useGetPlanAdherenceStatsQuery(undefined, {
        skip: !isAuthenticated,
        // ✅ FASE 1.2: Solo refetch si está autenticado
        refetchOnMountOrArgChange: isAuthenticated,
        refetchOnFocus: false,
        refetchOnReconnect: isAuthenticated,
    });

    const status = data?.compliance_status === "insufficient" ? "insufficient" : "value";

    return {
        value: data?.adherence_percentage ?? 0,
        status,
        trend: data?.trend ?? "",
        label: "Adherencia al Plan",
        description: "28 días",
        isLoading,
        isError,
    };
};


