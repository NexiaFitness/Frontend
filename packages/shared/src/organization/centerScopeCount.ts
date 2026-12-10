/**
 * centerScopeCount.ts — Pure helpers for center scope fractions in the org portal.
 */

export function formatCenterScopeFraction(centerActive: number, scopeActive: number): string {
    const center = Number.isFinite(centerActive) ? Math.max(0, Math.trunc(centerActive)) : 0;
    const scope = Number.isFinite(scopeActive) ? Math.max(0, Math.trunc(scopeActive)) : 0;
    return `${center} de ${scope}`;
}