/**
 * Training Sessions Types
 * Sesiones de entrenamiento con link directo a Training Plans
 * Sin dependencia obligatoria de Macrocycles/Mesocycles/Microcycles
 *
 * Coherencia: el backend incluye opcionalmente coherence en POST/PUT (Fase 3 plan UX).
 *
 * @author Frontend Team - NEXIA
 * @since v6.0.0
 */

import type { CoherenceReport } from "./coherenceReport";

/** Aviso de coherencia (backend: coherence.coherence_warnings[].message) */
export interface SessionCoherenceWarning {
    type?: string;
    message: string;
    deviation_percentage?: number;
    planned_value?: number;
    actual_value?: number;
}

/** Respuesta de validación de coherencia (GET .../coherence o en POST/PUT session) */
export interface SessionCoherence {
    session_id: number;
    has_planned_values?: boolean;
    session_has_values?: boolean;
    planned_volume?: number;
    planned_intensity?: number;
    session_volume?: number;
    session_intensity?: number;
    volume_deviation?: number;
    intensity_deviation?: number;
    coherence_percentage?: number;
    coherence_warnings: SessionCoherenceWarning[];
    /** F4.3 beta — ASP contract with criterion traces */
    coherence_report?: CoherenceReport;
}

/** GET /training-sessions/exercise-selection/analyze/{session_id} */
export interface SessionExerciseAnalysis {
    session_id?: number | null;
    total_exercises: number;
    multi_joint_count: number;
    single_joint_count: number;
    other_count: number;
    actual_multi_joint_percentage: number;
    actual_single_joint_percentage: number;
    type_breakdown?: Record<string, number> | null;
}

/**
 * Training Session - Sesión individual de entrenamiento
 * Vinculada directamente a un Training Plan (puede tener o no microcycle_id)
 * 
 * NOTA: Este tipo refleja la estructura real del backend después de la migración flexible.
 * - training_plan_id: Opcional, para sesiones vinculadas directamente al plan
 * - microcycle_id: Opcional, para compatibilidad con planes legacy
 */
export interface TrainingSession {
    id: number;
    training_plan_id: number | null;  // Link directo al plan
    period_block_id: number | null;   // Link al bloque de periodización (mesociclo)
    microcycle_id: number | null;     // Link a microcycle (legacy, opcional)
    client_id: number;
    trainer_id: number;
    session_date: string | null;      // ISO date: "2026-01-23", nullable for generic plans
    performed_on?: string | null;     // Día real si se hizo antes; session_date sigue siendo el previsto
    /** Hora local de la sesión (backend: Time → JSON "HH:MM:SS" o null). */
    session_time?: string | null;
    session_name: string;
    session_type: string;
    // Generic plan support
    training_day_number?: number | null; // ge=1, for generic plans
    is_generic_session: boolean;         // default=False
    planned_duration: number | null;     // in minutes
    actual_duration: number | null;       // in minutes
    planned_intensity: number | null;   // 0-100% or 1-10 scale
    planned_volume: number | null;       // 0-100% or 1-10 scale
    actual_intensity: number | null;
    actual_volume: number | null;
    status: string;                      // planned, completed, skipped, modified
    notes: string | null;
    created_at: string;                 // ISO datetime
    updated_at: string;                  // ISO datetime
    is_active: boolean;
    /** Incluido en POST/PUT por backend (Fase 3); evita GET adicional. */
    coherence?: SessionCoherence | null;
    /** % cumplimiento (series reales vs planificadas) cuando status=completed. F2-BE-05 */
    completion_percentage?: number | null;
    /** Solo lectura — derivado en listado para agenda atleta (BE). */
    agenda_quality_label?: string | null;
    agenda_muscle_groups?: string[] | null;
    agenda_movement_patterns?: string[] | null;
    /** Sigue abierta y el atleta ya registró algo. Solo viene en los listados. */
    has_started?: boolean | null;
}

/**
 * Payload para crear Training Session
 * Requiere training_plan_id (nuevo modelo) o microcycle_id (legacy)
 */
export interface TrainingSessionCreate {
    training_plan_id?: number | null;   // Link directo al plan
    period_block_id?: number | null;    // Link al bloque de periodización
    microcycle_id?: number | null;       // Legacy: link a microcycle (opcional)
    client_id: number;
    trainer_id: number;
    session_date: string;                // ISO date: "2026-01-23"
    session_time?: string | null;
    session_name: string;
    session_type: string;
    training_day_number?: number | null;
    is_generic_session?: boolean;        // default=False
    planned_duration?: number | null;     // in minutes
    actual_duration?: number | null;     // in minutes
    planned_intensity?: number | null;   // 0-100% or 1-10 scale
    planned_volume?: number | null;      // 0-100% or 1-10 scale
    actual_intensity?: number | null;
    actual_volume?: number | null;
    status?: string;                     // Default: "planned"
    notes?: string | null;
}

/**
 * Payload para actualizar Training Session
 */
export interface TrainingSessionUpdate {
    period_block_id?: number | null;
    session_date?: string;
    session_time?: string | null;
    session_name?: string;
    session_type?: string;
    training_day_number?: number | null;
    is_generic_session?: boolean;
    planned_duration?: number | null;
    actual_duration?: number | null;
    planned_intensity?: number | null;
    planned_volume?: number | null;
    actual_intensity?: number | null;
    actual_volume?: number | null;
    status?: string;
    notes?: string | null;
}

/**
 * Tipos de sesión de entrenamiento
 */
export type TrainingSessionType = 
    | 'strength'      // Fuerza
    | 'cardio'        // Cardio
    | 'flexibility'   // Flexibilidad
    | 'mixed'         // Mixta
    | 'recovery'      // Recuperación
    | 'training';     // Genérico (compatibilidad)

/**
 * Niveles de intensidad
 */
export type IntensityLevel = 
    | 'low'           // Baja (RPE 1-3)
    | 'moderate'      // Moderada (RPE 4-6)
    | 'high'          // Alta (RPE 7-8)
    | 'very_high';    // Muy Alta (RPE 9-10)

/**
 * Constantes para UI
 */
export const SESSION_TYPE_LABELS: Record<TrainingSessionType, string> = {
    strength: 'Fuerza',
    cardio: 'Cardio',
    flexibility: 'Flexibilidad',
    mixed: 'Mixta',
    recovery: 'Recuperación',
    training: 'Entrenamiento',
};

export const INTENSITY_LABELS: Record<IntensityLevel, string> = {
    low: 'Baja',
    moderate: 'Moderada',
    high: 'Alta',
    very_high: 'Muy Alta',
};

/**
 * Status de sesión de entrenamiento
 * (Renombrado para evitar conflicto con SessionStatus de scheduling)
 */
export type TrainingSessionStatus = 
    | 'planned'   // Planificada
    | 'completed' // Completada
    | 'skipped'   // Saltada
    | 'modified'; // Modificada

/**
 * Input minimo para evaluar si una sesion es eliminable.
 * Compatible con TrainingSession, StandaloneSessionOut y SessionListItem.
 */
export interface SessionDeletableInput {
    status: string;
    actual_duration?: number | null;
    actual_volume?: number | null;
    actual_intensity?: number | null;
}

/**
 * Determina si una sesion puede ser eliminada fisicamente.
 *
 * Reglas de negocio:
 * - Status debe ser 'planned' (no completada, archivada, cancelada, etc.)
 * - No debe tener datos reales registrados (actual_duration, actual_volume, actual_intensity)
 *
 * @param session - Sesion de entrenamiento
 * @returns true si la sesion puede ser eliminada
 */
export function isSessionDeletable(session: SessionDeletableInput): boolean {
    const nonDeletableStatuses: TrainingSessionStatus[] = ['completed', 'skipped', 'modified'];

    if (nonDeletableStatuses.includes(session.status as TrainingSessionStatus)) {
        return false;
    }

    if (session.actual_duration !== null && session.actual_duration !== undefined) {
        return false;
    }

    if (session.actual_volume !== null && session.actual_volume !== undefined) {
        return false;
    }

    if (session.actual_intensity !== null && session.actual_intensity !== undefined) {
        return false;
    }

    return true;
}

/**
 * Session Exercise - Ejercicio asociado directamente a una Training Session
 * Vinculado directamente a la sesión (sin pasar por SessionBlocks)
 * 
 * @author Frontend Team - NEXIA
 * @since v6.1.0
 */
export interface SessionExercise {
    id: number;
    training_session_id: number;
    exercise_id: number;
    order_in_session: number;
    planned_sets: number | null;
    planned_reps: number | null;  // Backend usa int, no string
    planned_weight: number | null;
    planned_assistance_kg?: number | null;
    planned_duration: number | null;
    planned_distance: number | null;
    planned_rest: number | null;
    actual_sets: number | null;
    actual_reps: number | null;
    actual_weight: number | null;
    actual_duration: number | null;
    actual_distance: number | null;
    actual_rest: number | null;
    notes: string | null;
    created_at: string;  // ISO datetime
    updated_at: string;  // ISO datetime
    is_active: boolean;
    // Relaciones opcionales (pueden venir del backend)
    alternatives?: Array<Record<string, unknown>>;  // Equipment-based alternatives
    injury_alert?: unknown;  // Injury conflict alert
    exercise?: {
        id: number;
        nombre: string;
        // Otros campos de Exercise si se necesitan
    };
}

/**
 * Request para replicar una sesion a otras semanas del bloque
 */
export interface TrainingSessionReplicateRequest {
    target_week_ordinals?: number[] | null;
    force?: boolean;
}

/**
 * Item de sesion creada en la replicacion
 */
export interface ReplicatedSessionItem {
    id: number;
    session_date: string | null;
    session_name: string;
    week_ordinal: number;
    period_block_id: number;
}

/**
 * Motivo por el que una semana no se replico (D-REP-1..3, D11 past_target_date).
 * Solo `session_already_exists` es sustituible con force=true.
 */
export type ReplicateSkipReason =
    | "session_already_exists"
    | "protected_session"
    | "outside_block_range"
    | "past_target_date";

/**
 * Item de conflicto omitido en la replicacion
 */
export interface SkippedConflictItem {
    week_ordinal: number;
    period_block_id: number;
    session_date: string | null;
    /** Valores conocidos en ReplicateSkipReason; el BE puede añadir otros. */
    reason: ReplicateSkipReason | string;
    existing_session_name?: string | null;
}

/**
 * Response de replicar sesion
 */
export interface TrainingSessionReplicateResponse {
    created_sessions: ReplicatedSessionItem[];
    conflicts_skipped: SkippedConflictItem[];
    count: number;
}

/**
 * Payload para crear Session Exercise
 * training_session_id es opcional porque se usa del URL param
 *
 * @author Frontend Team - NEXIA
 * @since v6.1.0
 */
export interface SessionExerciseCreate {
    exercise_id: number;
    training_session_id?: number;  // Opcional (usa URL param)
    order_in_session: number;
    planned_sets?: number | null;
    planned_reps?: number | null;  // Backend espera int, convertir de string
    planned_weight?: number | null;
    planned_assistance_kg?: number | null;
    planned_duration?: number | null;
    planned_distance?: number | null;
    planned_rest?: number | null;
    notes?: string | null;
}

/** PUT /training-sessions/exercises/{id} — atleta actual_* o trainer prescripción */
export interface SessionExerciseUpdate {
    order_in_session?: number | null;
    planned_sets?: number | null;
    planned_reps?: number | null;
    planned_weight?: number | null;
    planned_assistance_kg?: number | null;
    planned_duration?: number | null;
    planned_distance?: number | null;
    planned_rest?: number | null;
    actual_sets?: number | null;
    actual_reps?: string | null;
    actual_weight?: number | null;
    actual_duration?: number | null;
    actual_distance?: number | null;
    actual_rest?: number | null;
    notes?: string | null;
}

/** F2: pre-session wellbeing check-in (1=Bajo, 2=Normal, 3=Alto) */
export interface WellbeingCheckInCreate {
    pre_fatigue_level: 1 | 2 | 3;
}

export interface WellbeingCheckIn {
    id: number;
    client_id: number;
    session_id: number;
    pre_fatigue_level: number;
    risk_level: string | null;
    recommendations: string | null;
    analysis_date: string;
    created_at: string;
    updated_at: string;
}

/** F2: post-completion summary for athlete celebration screen */
export interface PostSessionExerciseReport {
    block_exercise_id: number;
    exercise_id: number;
    exercise_name: string;
    planned_sets: number;
    actual_sets: number;
    completion_pct: number;
}

/** B-26: resultado de bloque timed (AMRAP / EMOM / For Time) — sin % series. */
export type PostSessionTimedMode = "amrap" | "emom" | "for_time";

export interface PostSessionTimedBlockReport {
    session_block_id: number;
    timed_mode: PostSessionTimedMode;
    mode_label: string;
    result_label: string;
    objective_label: string | null;
    exercise_names: string[];
}

/** Post-session hero counter label (GET post-session-report). */
export type PostSessionCompletionUnitsLabel = "sets" | "blocks" | "units";

export interface PostSessionReport {
    session_id: number;
    session_name: string;
    status: string;
    session_date: string | null;
    planned_duration: number | null;
    actual_duration: number | null;
    total_planned_sets: number;
    total_actual_sets: number;
    completion_units_label?: PostSessionCompletionUnitsLabel;
    completion_percentage: number;
    planned_volume: number | null;
    actual_volume: number | null;
    planned_intensity: number | null;
    actual_intensity: number | null;
    exercises: PostSessionExerciseReport[];
    /** Ausente en clientes viejos: tratar como []. */
    timed_blocks?: PostSessionTimedBlockReport[];
    has_feedback: boolean;
    highlights: string[];
}

