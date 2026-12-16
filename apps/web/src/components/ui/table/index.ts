/**
 * index.ts — Barril de la tabla genérica de F1-UI0.
 * Contexto: P5b importa NexiaDataTable y los tipos de columna desde aquí.
 * Notas de mantenimiento: la prioridad y las clases viven en dataTablePresentation.
 * @author Frontend Team
 * @since 2026-12-02
 */

export { NexiaDataTable } from "./NexiaDataTable";
export type {
    NexiaDataTableColumn,
    NexiaDataTableProps,
    NexiaDataTableSort,
    NexiaDataTableStatus,
    NexiaSortDirection,
} from "./nexiaDataTableTypes";
export type { NexiaColumnPriority } from "./dataTablePresentation";
