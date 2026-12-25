/**
 * index.ts — Barril de la barra de filtros de F1-UI0.
 * Contexto: P5b importa NexiaFilterBar desde aquí.
 * Notas de mantenimiento: el hook que escribe la URL vive en la pantalla, no en este barril.
 * @author Frontend Team
 * @since 2026-12-02
 */

export { NexiaFilterBar } from "./NexiaFilterBar";
export { MobileFilterSheet } from "./MobileFilterSheet";
export type {
    NexiaFilterBarProps,
    NexiaFilterSearch,
    NexiaFilterSegments,
    NexiaFilterSelect,
} from "./NexiaFilterBar";
