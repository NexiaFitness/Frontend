/**
 * nexiaTone.ts — Tono semántico compartido por los componentes genéricos del portal.
 * Contexto: F1-UI0. Lo consumen el indicador, la tabla y, en P5b, los badges de estado.
 * Notas de mantenimiento: cinco tonos, los de DISENO_PORTAL_EMPRESA §12.1. `info` no entra: en la plataforma es el mismo cyan que `primary`.
 * @author Frontend Team
 * @since 2026-12-02
 */

export type NexiaTone = "neutral" | "primary" | "success" | "warning" | "destructive";
