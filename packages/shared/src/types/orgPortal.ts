/**
 * orgPortal.ts — Lecturas del portal de empresa que el backend ya devuelve.
 * Contexto: OrgDashboardMetrics, TrainerActivityOut, OrgClientOut y el
 * listado de centros (id, name, address). P5b no pide la cola ni el reassign.
 * Notas de mantenimiento: si un campo no es del tipo que serializa el schema,
 * el parser devuelve null y la pantalla muestra el error de consulta.
 * @author Frontend
 * @since 2026-12-02
 */

export interface OrgDashboardMetrics {
    org_id: number;
    total_trainers: number;
    total_clients: number;
    total_training_plans: number;
    total_standalone_sessions: number;
    total_training_sessions: number;
}

export interface OrgTrainerActivityOut {
    trainer_id: number;
    user_id: number;
    nombre: string;
    apellidos: string;
    client_count: number;
    training_plan_count: number;
    standalone_session_count: number;
}

export interface OrgClientOut {
    id: number;
    nombre: string;
    apellidos: string;
    mail: string;
    home_gym_id: number | null;
}

export interface OrgGymSummary {
    id: number;
    name: string;
    address: string | null;
    /** Clientes activos con esta sede. Si el payload aún no lo trae, es 0. */
    client_count: number;
    /** Sede por defecto de la empresa; no se archiva desde el portal. */
    is_default: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function readId(value: unknown): number | null {
    if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) return null;
    return value;
}

function readCount(value: unknown): number | null {
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return null;
    return value;
}

/** null o ausente es texto vacío. Un tipo distinto invalida la fila. */
function readText(value: unknown): string | null {
    if (value == null) return "";
    if (typeof value !== "string") return null;
    return value;
}

function readNullableId(value: unknown): number | null | undefined {
    if (value == null) return null;
    return readId(value) ?? undefined;
}

function parseList<T>(data: unknown, parseItem: (item: unknown) => T | null): T[] | null {
    if (!Array.isArray(data)) return null;
    const rows: T[] = [];
    for (const item of data) {
        const row = parseItem(item);
        if (row == null) return null;
        rows.push(row);
    }
    return rows;
}

export function parseOrgDashboardMetrics(data: unknown): OrgDashboardMetrics | null {
    if (!isRecord(data)) return null;
    const orgId = readId(data.org_id);
    const totalTrainers = readCount(data.total_trainers);
    const totalClients = readCount(data.total_clients);
    const totalPlans = readCount(data.total_training_plans);
    const totalStandalone = readCount(data.total_standalone_sessions);
    const totalSessions = readCount(data.total_training_sessions);
    if (
        orgId == null ||
        totalTrainers == null ||
        totalClients == null ||
        totalPlans == null ||
        totalStandalone == null ||
        totalSessions == null
    ) {
        return null;
    }
    return {
        org_id: orgId,
        total_trainers: totalTrainers,
        total_clients: totalClients,
        total_training_plans: totalPlans,
        total_standalone_sessions: totalStandalone,
        total_training_sessions: totalSessions,
    };
}

export function parseOrgTrainerActivity(data: unknown): OrgTrainerActivityOut[] | null {
    return parseList(data, (item) => {
        if (!isRecord(item)) return null;
        const trainerId = readId(item.trainer_id);
        const userId = readId(item.user_id);
        const nombre = readText(item.nombre);
        const apellidos = readText(item.apellidos);
        const clients = readCount(item.client_count);
        const plans = readCount(item.training_plan_count);
        const sessions = readCount(item.standalone_session_count);
        if (
            trainerId == null ||
            userId == null ||
            nombre == null ||
            apellidos == null ||
            clients == null ||
            plans == null ||
            sessions == null
        ) {
            return null;
        }
        return {
            trainer_id: trainerId,
            user_id: userId,
            nombre,
            apellidos,
            client_count: clients,
            training_plan_count: plans,
            standalone_session_count: sessions,
        };
    });
}

export function parseOrgClients(data: unknown): OrgClientOut[] | null {
    return parseList(data, (item) => {
        if (!isRecord(item)) return null;
        const id = readId(item.id);
        const nombre = readText(item.nombre);
        const apellidos = readText(item.apellidos);
        const mail = readText(item.mail);
        const homeGymId = readNullableId(item.home_gym_id);
        if (id == null || nombre == null || apellidos == null || mail == null || homeGymId === undefined) {
            return null;
        }
        return { id, nombre, apellidos, mail, home_gym_id: homeGymId };
    });
}

export interface OrgGymWrite {
    name: string;
    address: string | null;
}

export function parseOrgGym(item: unknown): OrgGymSummary | null {
    if (!isRecord(item)) return null;
    const id = readId(item.id);
    if (id == null || typeof item.name !== "string") return null;
    if (item.address != null && typeof item.address !== "string") return null;
    const clientCount = item.client_count == null ? 0 : readCount(item.client_count);
    if (clientCount == null) return null;
    return {
        id,
        name: item.name,
        address: typeof item.address === "string" ? item.address : null,
        client_count: clientCount,
        is_default: item.is_default === true,
    };
}

export function parseOrgGyms(data: unknown): OrgGymSummary[] | null {
    return parseList(data, parseOrgGym);
}
