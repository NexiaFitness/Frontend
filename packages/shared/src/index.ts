/**
 * index.ts — Punto de entrada de @nexia/shared.
 * Contexto: reexporta barriles por dominio (sin lógica).
 * Notas de mantenimiento: añadir dominio nuevo en barrels/ e importarlo aquí.
 * @author Frontend Team
 * @since 8.0.0
 */

export * from "./barrels/analytics";
export * from "./barrels/api";
export * from "./barrels/store";
export * from "./barrels/types";
export * from "./barrels/config";
export * from "./barrels/hooks";
export * from "./barrels/utils";
export * from "./barrels/session-programming";
export * from "./barrels/platform";
export {
    ORG_COMPLIANCE_WEEKS_EMPTY,
    ORG_COMPLIANCE_WEEKS_FLOOR,
    ORG_COMPLIANCE_WEEKS_SINGLE,
    complianceLineGap,
    complianceWeeksToDraw,
    hasComplianceLine,
} from "./organization/orgCompareChartCopy";
