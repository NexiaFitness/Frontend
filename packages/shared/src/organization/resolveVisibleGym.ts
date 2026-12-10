/**
 * resolveVisibleGym.ts — Whether a gym id is in the caller's visible center list.
 */

export interface VisibleGymRef {
    id: number;
}

export type VisibleGymResolve =
    | { kind: "ok"; gym: VisibleGymRef }
    | { kind: "not_found" }
    | { kind: "forbidden" };

export function resolveVisibleGym(
    gyms: readonly VisibleGymRef[],
    gymId: number,
): VisibleGymResolve {
    if (!Number.isInteger(gymId) || gymId <= 0) return { kind: "not_found" };
    const gym = gyms.find((item) => item.id === gymId);
    if (gym == null) return { kind: "forbidden" };
    return { kind: "ok", gym };
}